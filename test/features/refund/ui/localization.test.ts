import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFUND_OPTIONS } from '../../../../src/features/refund/api/refundOptions.ts';
import { toErrorKeys } from '../../../../src/features/refund/logic/errorKeys.ts';
import { departureTimeHint, priceHint, taxHint } from '../../../../src/features/refund/ui/fieldHints.ts';
import { formatAmount, formatPercent } from '../../../../src/shared/extensions/amount.ts';
import { formatInstant, formatShortInstant } from '../../../../src/shared/extensions/dateTime.ts';
import { formatDuration } from '../../../../src/shared/extensions/duration.ts';
import { formatThreshold } from '../../../../src/features/refund/logic/tierSchedule.ts';
import { MESSAGES } from '../../../../src/features/refund/ui/messages.ts';
import { convertAmount, parseAmount, parseForm } from '../../../../src/features/refund/logic/parseForm.ts';
import type { ErrorCode } from '../../../../src/shared/core/apiResponse.ts';
import { toLocale } from '../../../../src/shared/core/locale.ts';

const locations = REFUND_OPTIONS.departureLocations;

test('varsayılan dil İngilizcedir; kayıtlı Türkçe tercihi korunur, tanınmayan değer yok sayılır', () => {
  assert.deepEqual([null, 'tr', 'en', 'de', ''].map(toLocale), ['en', 'tr', 'en', 'en', 'en']);
});

const englishAmounts: [text: string, expected: number | null][] = [
  ['1000', 1000], ['1,000', 1000], ['1,250.50', 1250.5], ['999.99', 999.99], ['1.250', 1.25], ['0,500', null], ['0.5', 0.5],
  ['999,99', null], ['1.000,50', null], ['1,00', null], ['-5', null], ['', null],
];
for (const [text, expected] of englishAmounts) {
  test(`İngilizce tutar okunur: "${text}" → ${expected}`, () => assert.equal(parseAmount(text, 'en'), expected));
}

test('dil değişince yazılmış tutarın değeri korunur', () => {
  for (const text of ['1,250.50', '1,234,567.125', '999.99', '1000', '1.250']) {
    const turkish = convertAmount(text, 'en', 'tr');
    assert.equal(parseAmount(turkish, 'tr'), parseAmount(text, 'en'));
    assert.equal(convertAmount(turkish, 'tr', 'en'), text);
  }
  assert.equal(convertAmount('999,99', 'en', 'tr'), '999,99');
});

test('tutarın nasıl okunduğu ipucunda görünür', () => {
  const form = { fareType: 'full', price: '1.250', taxMode: 'percent', tax: '20', currency: 'EUR', departureLocation: 'Istanbul', departureDate: '', departureTime: '' } as const;
  assert.equal(priceHint(form, 'en'), '€1.25. Total paid for the ticket');
  assert.equal(priceHint(form, 'tr'), '€1.250,00. Bilet için ödenen toplam');
  assert.equal(taxHint({ ...form, price: '1,200' }, locations, 'en'), 'Domestic VAT: €200.00');
  assert.equal(taxHint({ ...form, price: '' }, locations, 'en'), 'VAT on domestic flights in Türkiye: 20%');
});

test('İngilizce yazım: tutar, yüzde, süre ve tarih', () => {
  assert.equal(formatAmount(699.995, 'EUR', 'en'), '€700.00');
  assert.deepEqual([formatPercent(80, 'en'), formatPercent(80, 'tr')], ['80%', '%80']);
  assert.deepEqual([formatDuration(25, 'en', 'Less than 1 minute'), formatDuration(71.999, 'en', 'Less than 1 minute'), formatDuration(0.001, 'en', 'Less than 1 minute')], ['1 day 1 hour', '2 days 23 hours', 'Less than 1 minute']);
  assert.deepEqual([formatThreshold(168, 'en'), formatThreshold(72, 'en'), formatThreshold(72, 'tr')], ['7 days', '72 hours', '72 saat']);
  assert.match(formatInstant('2026-12-24T16:28:00Z', 'Europe/Istanbul', 'en'), /^24 December 2026.*19:28$/);
  assert.match(formatShortInstant('2027-01-03T07:00:00Z', 'Europe/Istanbul', 'en'), /^3 Jan.*10:00$/);
  assert.equal(departureTimeHint({ departureDate: '2027-01-10', departureTime: '10:00' }, 'Europe/Istanbul', 'en'), 'Türkiye time (UTC+3)');
});

test('hata, seçili dilden bağımsız bir anahtardır', () => {
  const parsed = parseForm({ fareType: 'full', price: '999,99', taxMode: 'percent', tax: '200', currency: 'TRY', departureLocation: 'Istanbul', departureDate: '', departureTime: '' }, locations, 'en');
  assert.deepEqual(parsed, { errors: { price: 'amount', tax: 'percent', departureDate: 'dateMissing', departureTime: 'timeMissing' } });
});

const apiErrors: [code: ErrorCode, field: string | undefined, expected: object][] = [
  ['RATE_LIMITED', undefined, { general: 'rateLimited' }],
  ['AUTH_INVALID_TOKEN', undefined, { general: 'unauthorized' }],
  ['CONNECTION_ERROR', undefined, { general: 'connection' }],
  ['INTERNAL_ERROR', undefined, { general: 'unexpected' }],
  ['toString' as ErrorCode, undefined, { general: 'unexpected' }],
  ['VALIDATION_FIELD_INVALID', 'bilinmeyen', { general: 'unexpected' }],
  ['INPUT_INVALID', 'departureLocal', { fields: { departureTime: 'departureInvalid' } }],
  ['INPUT_INVALID', 'currency', { general: 'unexpected' }],
  ['INPUT_INVALID', 'departureTimeZone', { fields: { departureLocation: 'invalid' } }],
];
for (const [code, field, expected] of apiErrors) {
  test(`API hatası ekran mesajına eşlenir: ${code} ${field ?? ''}`, () => assert.deepEqual(toErrorKeys({ code, message: 'x', ...(field && { field }) }), expected));
}

test('iki dilde de boş metin yok', () => {
  const texts = (value: unknown): string[] => (typeof value === 'string' ? [value] : typeof value === 'object' && value ? Object.values(value).flatMap(texts) : []);
  for (const messages of Object.values(MESSAGES)) assert.ok(texts(messages).every((text) => text.trim().length > 0));
});
