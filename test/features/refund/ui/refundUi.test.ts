import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatAmount, roundUp } from '../../../../src/shared/extensions/amount.ts';
import { formatDuration } from '../../../../src/shared/extensions/duration.ts';
import { REFUND_OPTIONS } from '../../../../src/features/refund/api/refundOptions.ts';
import { isExpired } from '../../../../src/features/refund/logic/isExpired.ts';
import { timelinePosition } from '../../../../src/features/refund/logic/timelinePosition.ts';
import { changeField as changeFieldIn, defaultTax, initialValues } from '../../../../src/features/refund/logic/formDefaults.ts';
import { departureTimeHint } from '../../../../src/features/refund/ui/fieldHints.ts';
import { parseForm, parseAmount, taxAmount } from '../../../../src/features/refund/logic/parseForm.ts';
import type { FormValues } from '../../../../src/features/refund/logic/parseForm.ts';
import { calculateTotal, includedTax, subtract } from '../../../../src/shared/core/amount.ts';

/** Formda bugün yalnız Türkiye var; Londra, verinin başka saat dilimi ve vergisiz öneriyle de çalıştığını gösterir. */
const locations = [...REFUND_OPTIONS.departureLocations, { id: 'London', timeZone: 'Europe/London', names: { en: 'London', tr: 'Londra' }, defaultTaxPercent: null }];

const parseCases: [text: string, expected: number | null][] = [
  ['1000', 1000], ['1.000', 1000], ['1.250,50', 1250.5], ['999,99', 999.99], ['1.234.567,125', 1234567.125], [' 0 ', 0],
  ['999.99', null], ['1,000.50', null], ['-5', null], ['', null], ['1e3', null], ['10.00', null],
  ['0.500', null], ['0,5', 0.5],
];
for (const [text, expected] of parseCases) {
  test(`tutar okunur: "${text}" → ${expected}`, () => assert.equal(parseAmount(text, 'tr'), expected));
}

// Beklenen tutarlar elle yazıldı.
const roundUpCases: [amount: number, currency: string, expected: string][] = [
  [930.682, 'TRY', '₺930,69'], [930.681, 'TRY', '₺930,69'], [930.69, 'TRY', '₺930,69'], [930.6900001, 'TRY', '₺930,70'],
  [1.1, 'TRY', '₺1,10'], [999.999, 'TRY', '₺1.000,00'], [0.0000001, 'TRY', '₺0,01'], [0, 'TRY', '₺0,00'], [700, 'TRY', '₺700,00'],
  [100.2, 'JPY', '¥101'],
];
for (const [amount, currency, expected] of roundUpCases) {
  test(`tutar ekranda yukarı yuvarlanır: ${amount} ${currency} → ${expected}`, () => assert.equal(formatAmount(amount, currency, 'tr'), expected));
}

test('iki basamaklı hiçbir tutar yuvarlamayla değişmez', () => {
  for (let kurus = 0; kurus <= 200_000; kurus += 1) assert.equal(roundUp(kurus / 100, 'TRY'), kurus / 100);
});

test('ekrandaki ücret ve vergi satırlarının toplamı, ekrandaki iade tutarıdır', () => {
  const kurus = (amount: number) => Math.round(roundUp(amount, 'TRY') * 100);
  for (const farePercent of [100, 80, 50, 0]) {
    for (let priceKurus = 120_000; priceKurus < 120_200; priceKurus += 1) {
      for (const rate of ['20', '8,5', '0,1']) {
        const price = priceKurus / 100;
        const tax = taxAmount({ price: String(price).replace('.', ','), taxMode: 'percent', tax: rate, currency: 'TRY' }, 'tr') ?? NaN;
        const fare = subtract(price, tax);
        assert.equal(kurus(fare) + kurus(tax), priceKurus);
        assert.equal(kurus(calculateTotal(fare, farePercent, 0)) + kurus(tax), kurus(calculateTotal(fare, farePercent, tax)), `${fare} %${farePercent} vergi %${rate}`);
      }
    }
  }
});

test('sonuç, son geçerli anda durur, 1 ms sonra silinir; süresiz sonuç hiç silinmez', () => {
  const calculatedAt = '2027-03-07T06:59:00.000Z';
  const validUntil = '2027-03-07T07:00:00.000Z';
  assert.deepEqual([60_000, 60_001].map((elapsedMs) => isExpired({ calculatedAt, validUntil }, elapsedMs)), [false, true]);
  assert.equal(isExpired({ calculatedAt, validUntil: null }, 1e12), false);
});

test('kalan süre yukarı yuvarlanmaz', () => {
  assert.equal(formatDuration(71.999, 'tr', '1 dakikadan az'), '2 gün 23 saat');
  assert.equal(formatDuration(120, 'tr', '1 dakikadan az'), '5 gün');
  assert.equal(formatDuration(0.001, 'tr', '1 dakikadan az'), '1 dakikadan az');
});

test('şu anın çizgideki yeri kademe sınırlarıyla örtüşür', () => {
  const tiers = [{ minRemainingHours: 168, farePercent: 80 }, { minRemainingHours: 72, farePercent: 50 }];
  const position = (hours: number) => timelinePosition(hours, tiers);
  assert.deepEqual([1000, 336, 168, 120, 72, 36, 0, -5].map(position), [0, 0, 1 / 3, 0.5, 2 / 3, 2.5 / 3, 1, 1]);
});

test('form isteğe çevrilir; tarih ve saat birleşir', () => {
  const form = { fareType: 'promotional', price: '1.200', taxMode: 'amount', tax: '200', currency: 'EUR', departureLocation: 'London', departureDate: '2027-03-10', departureTime: '10:00' } as const;
  assert.deepEqual(parseForm(form, locations, 'tr'), {
    request: { fareType: 'promotional', fare: 1000, tax: 200, currency: 'EUR', departureLocal: '2027-03-10T10:00', departureTimeZone: 'Europe/London' },
  });
  const incomplete = parseForm({ ...form, price: '', departureDate: '', departureTime: '' }, locations, 'tr');
  assert.deepEqual('errors' in incomplete && Object.keys(incomplete.errors), ['price', 'departureDate', 'departureTime']);
});

// Beklenen vergiler elle hesaplandı.
const taxCases: [name: string, price: string, taxMode: 'amount' | 'percent', tax: string, expected: number | null][] = [
  ['tutar aynen alınır', '1000', 'amount', '200', 200],
  ['1200 içindeki %20, 200\'dür (240 değil)', '1.200', 'percent', '20', 200],
  ['%10', '1.100', 'percent', '10', 100],
  ['ondalıklı oran', '1085', 'percent', '8,5', 85],
  ['ondalık sayı hatası yok', '0,77', 'percent', '10', 0.07],
  ['kuruşa yukarı yuvarlanır: 166,666…', '1000', 'percent', '20', 166.67],
  ['%100: fiyatın yarısı', '1000', 'percent', '100', 500],
  ['%0', '1000', 'percent', '0', 0],
  ['%100 üstü reddedilir', '1000', 'percent', '200', null],
  ['tutar yüzde sınırına takılmaz', '100', 'amount', '250', 250],
  ['fiyat yoksa yüzde hesaplanmaz', '', 'percent', '10', null],
];
for (const [name, price, taxMode, tax, expected] of taxCases) {
  test(`vergi: ${name}`, () => assert.equal(taxAmount({ price, taxMode, tax, currency: 'TRY' }, 'tr'), expected));
}

test('yüzde girilen vergi API\'ye tutar olarak gider; hatalı oranın mesajı orana özeldir', () => {
  const form = { fareType: 'full', price: '1100', taxMode: 'percent', tax: '10', currency: 'TRY', departureLocation: 'Ankara', departureDate: '2027-03-10', departureTime: '10:00' } as const;
  const parsed = parseForm(form, locations, 'tr');
  assert.deepEqual('request' in parsed && [parsed.request.fare, parsed.request.tax], [1000, 100]);
  const invalidRate = parseForm({ ...form, tax: '200' }, locations, 'tr');
  assert.equal('errors' in invalidRate && invalidRate.errors.tax, 'percent');
  const withoutPrice = parseForm({ ...form, price: '' }, locations, 'tr');
  assert.deepEqual('errors' in withoutPrice && Object.keys(withoutPrice.errors), ['price']);
});

test('vergi fiyattan fazla olamaz; eşitse vergisiz ücret sıfırdır', () => {
  const form = { fareType: 'full', price: '200', taxMode: 'amount', tax: '200,01', currency: 'TRY', departureLocation: 'London', departureDate: '2027-03-10', departureTime: '10:00' } as const;
  assert.deepEqual(parseForm(form, locations, 'tr'), { errors: { tax: 'taxAbovePrice' } });
  const equal = parseForm({ ...form, tax: '200' }, locations, 'tr');
  assert.deepEqual('request' in equal && [equal.request.fare, equal.request.tax], [0, 200]);
});

test('fiyattan ayrılan ücret ve vergide ondalık sayı hatası yok', () => {
  assert.deepEqual([subtract(0.3, 0.1), subtract(1200, 200), subtract(5, 5)], [0.2, 1000, 0]);
  assert.deepEqual([includedTax(1200, 20), includedTax(0.36, 20), includedTax(1200, 0), includedTax(0, 20)], [200, 0.06, 0, 0]);
});

// İstanbul'da 10 Mart 2027 01:30; UTC'de hâlâ 9 Mart.
const openedForm = { ...initialValues(REFUND_OPTIONS, 'tr', Date.parse('2027-03-09T22:30:00Z')), price: '1200' };
const changeField = <Field extends keyof FormValues>(form: FormValues, field: Field, value: FormValues[Field]) => changeFieldIn(form, field, value, locations, 'tr');
const taxOf = ({ taxMode, tax }: Pick<FormValues, 'taxMode' | 'tax'>) => [taxMode, tax];

test('form, açıldığı anın Türkiye tarihi ve saatiyle gelir; seçilen saat yer değişince korunur', () => {
  assert.deepEqual([openedForm.departureLocation, openedForm.departureDate, openedForm.departureTime], ['Istanbul', '2027-03-10', '01:30']);
  assert.equal(changeField(changeField(openedForm, 'departureTime', '09:15'), 'departureLocation', 'Ankara').departureTime, '09:15');
});

test("Türkiye'den kalkışta varsayılan vergi %20 KDV'dir", () => {
  assert.deepEqual(taxOf(openedForm), ['percent', '20']);
  assert.equal(taxAmount(openedForm, 'tr'), 200);
});

test('kalkış yurt dışına çevrilince %20 kalkar, geri dönünce gelir', () => {
  const abroad = changeField(openedForm, 'departureLocation', 'London');
  assert.deepEqual(taxOf(abroad), ['amount', '']);
  assert.deepEqual(taxOf(changeField(abroad, 'departureLocation', 'Ankara')), ['percent', '20']);
});

test('ekran oranı API verisinden alır; ondalıklı oran seçili dilde yazılır', () => {
  const changed = locations.map((location) => ({ ...location, defaultTaxPercent: 8.5 }));
  assert.deepEqual(['en', 'tr'].map((locale) => defaultTax('Istanbul', changed, locale as 'en' | 'tr').tax), ['8.5', '8,5']);
  assert.deepEqual(taxOf(defaultTax('Istanbul', [], 'tr')), ['amount', '']);
});

test('kullanıcının yazdığı vergi kalkış yeri değişince korunur', () => {
  const edited = changeField(openedForm, 'tax', '10');
  assert.deepEqual(taxOf(changeField(edited, 'departureLocation', 'London')), ['percent', '10']);
});

test('tutar yazılıyken yüzdeye geçince tutar orana dönüşmez', () => {
  const amount = changeField(changeField(openedForm, 'taxMode', 'amount'), 'tax', '200');
  assert.deepEqual(taxOf(changeField(amount, 'taxMode', 'percent')), ['percent', '20']);
  assert.deepEqual(taxOf(changeField({ ...amount, departureLocation: 'London' }, 'taxMode', 'percent')), ['percent', '']);
});

const utcCases: [name: string, departureLocal: string, timeZone: string, expected: string][] = [
  ['İstanbul', '2027-01-10T10:00', 'Europe/Istanbul', ' (UTC+3)'],
  ['Türkiye yazın da aynı', '2027-07-10T10:00', 'Europe/Istanbul', ' (UTC+3)'],
  ['tarih seçilmedi', '', 'Europe/Istanbul', ''],
  ['atlanan saat', '2027-03-28T01:30', 'Europe/London', ''],
];
for (const [name, departureLocal, timeZone, expected] of utcCases) {
  const [departureDate = '', departureTime = ''] = departureLocal.split('T');
  test(`UTC farkı: ${name}`, () => assert.equal(departureTimeHint({ departureDate, departureTime }, timeZone, 'tr'), `Türkiye saatiyle${expected}`));
}
