import { once } from 'node:events';
import { mkdtempSync } from 'node:fs';
import { connect } from 'node:net';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readConfig } from '../../src/platform/config.ts';
import { chooseLocalToken, saveLocalToken } from '../../src/platform/localToken.ts';
import { buildApp } from '../../src/server/buildApp.ts';

const apiToken = 'test-token-'.padEnd(32, 'x');
const payload = { fareType: 'full', fare: 1000, tax: 200, currency: 'TRY', departureLocal: '2027-03-10T10:00', departureTimeZone: 'Europe/Istanbul' };
const send = (app: ReturnType<typeof buildApp>, headers: Record<string, string> = {}) =>
  app.inject({ method: 'POST', url: '/v1/refund-preview', headers, payload });
const valid = { authorization: `Bearer ${apiToken}` };

const invalidHeaders: [name: string, headers: Record<string, string>][] = [
  ['başlık yok', {}],
  ['yanlış anahtar', { authorization: `Bearer ${'y'.repeat(32)}` }],
  ['anahtarın başı doğru', { authorization: `Bearer ${apiToken.slice(0, -1)}` }],
];
for (const [name, headers] of invalidHeaders) {
  test(`kimlik doğrulama 401 verir: ${name}`, async () => {
    const response = await send(buildApp({ apiToken }), headers);
    assert.equal(response.statusCode, 401);
    assert.equal(response.headers['www-authenticate'], 'Bearer');
    assert.equal(response.json().error.code, 'AUTH_INVALID_TOKEN');
    assert.equal(response.json().data, null);
  });
}

test('doğru anahtar kabul edilir; "bearer" küçük harfle de yazılabilir', async () => {
  assert.equal((await send(buildApp({ apiToken }), { authorization: `bearer ${apiToken}` })).statusCode, 200);
  assert.equal((await send(buildApp({ apiToken }), valid)).statusCode, 200);
});

test('kimlik, girdiden önce kontrol edilir: yetkisiz istek şema hakkında bilgi almaz', async () => {
  const response = await buildApp({ apiToken }).inject({ method: 'POST', url: '/v1/refund-preview', payload: { fare: 'x' } });
  assert.equal(response.statusCode, 401);
});

test('istek sınırı aşılınca 429 ve bekleme süresi döner; sahte IP başlığı sınırı aşamaz', async () => {
  const app = buildApp({ apiToken, rateLimitPerMinute: 2 });
  const statuses = [];
  for (const ip of ['1.1.1.1', '2.2.2.2']) statuses.push((await send(app, { ...valid, 'x-forwarded-for': ip })).statusCode);
  const blocked = await send(app, { ...valid, 'x-forwarded-for': '3.3.3.3' });
  assert.deepEqual([...statuses, blocked.statusCode], [200, 200, 429]);
  assert.equal(blocked.json().error.code, 'RATE_LIMITED');
  assert.ok(Number(blocked.headers['retry-after']) > 0);
});

test('yanlış anahtar denemeleri de sınıra sayılır', async () => {
  const app = buildApp({ apiToken, rateLimitPerMinute: 2 });
  const statuses = [];
  for (let i = 0; i < 3; i++) statuses.push((await send(app)).statusCode);
  assert.deepEqual(statuses, [401, 401, 429]);
});

test('/health anahtarsız ve sınırsız çalışır', async () => {
  const app = buildApp({ apiToken, rateLimitPerMinute: 1 });
  for (let i = 0; i < 3; i++) assert.equal((await app.inject({ url: '/health' })).statusCode, 200);
});

test('ayarlar: anahtar yoksa veya kısaysa servis başlamaz, değer mesaja yazılmaz', () => {
  assert.throws(() => readConfig({}), /API_TOKEN/);
  assert.throws(() => readConfig({ API_TOKEN: 'x'.repeat(31) }), /API_TOKEN/);
  assert.throws(() => readConfig({ API_TOKEN: 'kisa-gizli' }), (error: Error) => !error.message.includes('kisa-gizli'));
  assert.throws(() => readConfig({ API_TOKEN: apiToken, RATE_LIMIT_PER_MINUTE: '0' }), /RATE_LIMIT_PER_MINUTE/);
  assert.equal(readConfig({ API_TOKEN: apiToken }).rateLimitPerMinute, 60);
});

test('ayarlar: HOST boş veya tanımsızsa yalnız bu makine dinlenir', () => {
  for (const env of [{}, { HOST: '' }]) assert.equal(readConfig({ API_TOKEN: apiToken, ...env }).host, '127.0.0.1');
});

test('gövdesini göndermeyen istek süre dolunca 408 ile kapatılır', async () => {
  const app = buildApp({ apiToken, requestTimeoutMs: 200 });
  await app.listen({ port: 0, host: '127.0.0.1' });
  const socket = connect((app.server.address() as AddressInfo).port, '127.0.0.1');
  try {
    socket.write(`POST /v1/refund-preview HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer ${apiToken}\r\nContent-Type: application/json\r\nContent-Length: 100\r\n\r\n{`);
    const [reply] = await once(socket, 'data', { signal: AbortSignal.timeout(5000) });
    assert.match(String(reply), /^HTTP\/1\.1 408 /);
  } finally {
    // Test kalırsa açık bağlantı kapanmayı bekletmesin.
    socket.destroy();
    await app.close();
  }
});

test('yerel anahtar: elle verilen, sonra kayıtlı olan kullanılır; yoksa geçerli bir anahtar üretilir', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'token-')), 'token');
  const created = chooseLocalToken({}, file);
  assert.equal(readConfig({ API_TOKEN: created }).apiToken, created);
  saveLocalToken(created, file);
  assert.equal(chooseLocalToken({}, file), created);
  assert.equal(chooseLocalToken({ API_TOKEN: apiToken }, file), apiToken);
});
