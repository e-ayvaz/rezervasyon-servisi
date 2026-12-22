import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { RefundOptions } from '../../../../src/features/refund/refund.contract.ts';
import { buildApp } from '../../../../src/server/buildApp.ts';

const apiToken = 'test-token-'.padEnd(32, 'x');
const authorization = `Bearer ${apiToken}`;
const app = buildApp({ apiToken, now: () => new Date('2027-03-05T07:00:00Z'), generateId: () => 'request-1' });
const request = {
  fareType: 'promotional', fare: 1000, tax: 200, currency: 'TRY',
  departureLocal: '2027-03-10T10:00', departureTimeZone: 'Europe/Istanbul',
};
const sendRequest = (payload: object | string) =>
  app.inject({ method: 'POST', url: '/v1/refund-preview', headers: { 'content-type': 'application/json', authorization }, payload });

test('kampanyalı bilet, 5 gün kala: kırılım ve son geçerli an', async () => {
  const response = await sendRequest(request);
  assert.equal(response.statusCode, 200);
  const { data } = response.json();
  // Elle: 1000 × %50 + 200 = 700. Kalkış 07:00 UTC; 72 saat öncesi 7 Mart 07:00 UTC.
  assert.deepEqual([data.fareRefund, data.taxRefund, data.total, data.remainingHours], [500, 200, 700, 120]);
  assert.equal(data.validUntil, '2027-03-07T07:00:00.000Z');
});

test('son geçerli an kademeye dahildir, 1 ms sonrası değildir', async () => {
  const instant = new Date('2027-03-07T07:00:00Z').getTime();
  for (const [ms, expected] of [[instant, 700], [instant + 1, 200]] as const) {
    const response = await buildApp({ apiToken, now: () => new Date(ms) }).inject({ method: 'POST', url: '/v1/refund-preview', headers: { authorization }, payload: request });
    assert.equal(response.json().data.total, expected);
  }
});

test('tutar yuvarlanmadan döner', async () => {
  const response = await sendRequest({ ...request, fare: 999.99, tax: 0.1, currency: 'EUR', departureLocal: '2027-04-10T10:00' });
  assert.equal(response.json().data.total, 800.092);
});

test('tam ücretli bilet: tamamı, süreye bağlı alanlar boş', async () => {
  const { data } = (await sendRequest({ ...request, fareType: 'full' })).json();
  assert.deepEqual([data.total, data.remainingHours, data.validUntil, data.tiers], [1200, null, null, []]);
});

test('yanıt ortak zarfla ve sözleşmedeki alanlarla döner', async () => {
  const meta = { requestId: 'request-1', timestamp: '2027-03-05T07:00:00.000Z' };
  assert.deepEqual((await sendRequest(request)).json(), {
    success: true,
    data: {
      currency: 'TRY', farePercent: 50, fareRefund: 500, taxRefund: 200, total: 700, remainingHours: 120,
      calculatedAt: '2027-03-05T07:00:00.000Z', validUntil: '2027-03-07T07:00:00.000Z',
      tiers: [{ minRemainingHours: 168, farePercent: 80 }, { minRemainingHours: 72, farePercent: 50 }],
    },
    error: null,
    meta,
  });
  assert.deepEqual((await sendRequest({ ...request, currency: 'XYZ' })).json(), {
    success: false, data: null, error: { code: 'INPUT_INVALID', message: 'Bilinmeyen para birimi: "XYZ"', field: 'currency' }, meta,
  });
});

const rejectedRequests: [name: string, body: object, status: number, field: string][] = [
  ['istemci saati gönderemez', { ...request, now: '2020-01-01T00:00:00Z' }, 400, 'now'],
  ['istemci toplam gönderemez', { ...request, total: 5000 }, 400, 'total'],
  ['metin tutar sayıya çevrilmez', { ...request, fare: '1000' }, 400, 'fare'],
  ['negatif tutar', { ...request, tax: -1 }, 400, 'tax'],
  ['bilinmeyen bilet türü', { ...request, fareType: 'student' }, 400, 'fareType'],
  ['sabit UTC farkı saat dilimi değildir', { ...request, departureTimeZone: '+05:00' }, 422, 'departureTimeZone'],
  ['vergi zorunlu', { ...request, tax: undefined }, 400, 'tax'],
  ['para birimi zorunlu', { ...request, currency: undefined }, 400, 'currency'],
  ['üst sınırı aşan ücret', { ...request, fare: 1e12 + 1 }, 400, 'fare'],
  ['saat dilimi zorunlu', { ...request, departureTimeZone: undefined }, 400, 'departureTimeZone'],
  ['geçersiz saat dilimi', { ...request, departureTimeZone: 'Mars/Olympus' }, 422, 'departureTimeZone'],
  ['bilinmeyen para birimi', { ...request, currency: 'XYZ' }, 422, 'currency'],
  ['ödenemeyecek kadar büyük ücret', { ...request, fare: 1e308 }, 400, 'fare'],
  ['ödenemeyecek kadar büyük vergi', { ...request, tax: 1e308 }, 400, 'tax'],
  ['tam ücretli bilette bozuk kalkış saati', { ...request, fareType: 'full', departureLocal: 'abc' }, 422, 'departureLocal'],
  ['tam ücretli bilette geçersiz saat dilimi', { ...request, fareType: 'full', departureTimeZone: 'Mars/Olympus' }, 422, 'departureTimeZone'],
  ['olmayan tarih', { ...request, departureLocal: '2027-02-30T10:00' }, 422, 'departureLocal'],
];
for (const [name, body, status, field] of rejectedRequests) {
  test(`reddedilir: ${name}`, async () => {
    const response = await sendRequest(body);
    assert.equal(response.statusCode, status);
    assert.equal(response.json().success, false);
    assert.equal(response.json().error.field, field);
  });
}

test('bozuk JSON, bozuk adres, büyük gövde ve olmayan uç ortak hata zarfıyla döner', async () => {
  const malformed = await sendRequest('{');
  const oversized = await sendRequest({ ...request, fareType: 'x'.repeat(5000) });
  const missing = await app.inject({ url: '/v1/yok' });
  const badUrl = await app.inject({ url: '/v1/%zz' });
  assert.deepEqual([badUrl.statusCode, badUrl.json().error.code], [400, 'REQUEST_INVALID']);
  assert.deepEqual([malformed.statusCode, oversized.statusCode, missing.statusCode], [400, 413, 404]);
  for (const y of [malformed, badUrl, oversized, missing]) assert.equal(y.json().success, false);
});

test('beklenmeyen hatanın ayrıntısı istemciye sızmaz, loga yazılır', async () => {
  let callCount = 0;
  let logged = '';
  const failingApp = buildApp({ apiToken, now: () => { if (callCount++ === 0) throw new Error('gizli ayrıntı'); return new Date(0); }, log: { stream: { write: (line: string) => void (logged += line) } } });
  const response = await failingApp.inject({ method: 'POST', url: '/v1/refund-preview', headers: { authorization }, payload: request });
  assert.equal(response.statusCode, 500);
  assert.ok(!response.body.includes('gizli'));
  assert.ok(logged.includes('gizli ayrıntı'));
});

test('iade yanıtı cache\'lenmez, tarayıcı türünü tahmin etmez', async () => {
  const { headers } = await sendRequest(request);
  assert.deepEqual([headers['cache-control'], headers['x-content-type-options']], ['no-store', 'nosniff']);
});

const fetchOptions = async () => (await app.inject({ url: '/v1/refund-options', headers: { authorization } })).json().data as RefundOptions;

test('form seçenekleri: başlangıç değerleri listelerde var, KDV yalnız yurt içinde önerilir', async () => {
  const { fareTypes, currencies, departureLocations, defaults } = await fetchOptions();
  assert.ok(fareTypes.includes(defaults.fareType) && currencies.includes(defaults.currency));
  assert.ok(departureLocations.some(({ id }) => id === defaults.departureLocation));
  assert.deepEqual(currencies.slice(0, 4), ['TRY', 'EUR', 'USD', 'GBP']);
  for (const { region, defaultTaxPercent } of departureLocations) assert.equal(defaultTaxPercent, region === 'domestic' ? 20 : null);
});

test('sunulan her kalkış yerini, saat dilimini ve bilet türünü hesaplama ucu da kabul eder', async () => {
  const { fareTypes, departureLocations, timeZones } = await fetchOptions();
  const unlimited = buildApp({ apiToken, rateLimitPerMinute: 10_000 });
  const bodies = [
    ...[...departureLocations.map(({ timeZone }) => timeZone), ...timeZones].map((departureTimeZone) => ({ ...request, departureTimeZone })),
    ...fareTypes.map((fareType) => ({ ...request, fareType })),
  ];
  for (const payload of bodies) {
    const response = await unlimited.inject({ method: 'POST', url: '/v1/refund-preview', headers: { authorization }, payload });
    assert.equal(response.statusCode, 200, JSON.stringify(payload));
  }
});

test('form seçenekleri anahtarsız verilmez', async () => {
  assert.equal((await app.inject({ url: '/v1/refund-options' })).statusCode, 401);
});
