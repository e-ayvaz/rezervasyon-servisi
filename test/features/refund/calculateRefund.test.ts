import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateRefund, remainingHours } from '../../../src/features/refund/domain/calculateRefund.ts';
import type { Ticket } from '../../../src/features/refund/domain/ticket.types.ts';

const HOUR_MS = 36e5;
const promotional: Ticket = { fareType: 'promotional', fare: 1000, tax: 200, departureLocal: '2027-03-10T10:00:00' };

const refundTotal = (ticket: Ticket, now: Date) => calculateRefund(ticket, now).total;

/** Kalkıştan verilen süre kadar önceki an. Kalkış +03:00 ile elle yazıldı, koddan türetilmedi. */
const beforeDeparture = (ms: number) => new Date(new Date('2027-03-10T10:00:00+03:00').getTime() - ms);

test('tam ücretli bilet kalkışa 1 saat kala da tamamen iade edilir', () => {
  assert.equal(refundTotal({ ...promotional, fareType: 'full' }, beforeDeparture(HOUR_MS)), 1200);
});

test('TK1980 gece uçuşu: 69 saat kala yalnız vergiler iade edilir', () => {
  assert.equal(refundTotal({ ...promotional, departureLocal: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 200);
});

const tiers: [name: string, remainingMs: number, expected: number][] = [
  ['tam 7 gün', 168 * HOUR_MS, 1000],
  ['7 günden 1 ms az', 168 * HOUR_MS - 1, 700],
  ['tam 72 saat', 72 * HOUR_MS, 700],
  ['72 saatten 1 ms az', 72 * HOUR_MS - 1, 200],
  ['kalkış anı', 0, 200],
  ['kalkıştan 1 saat sonra', -HOUR_MS, 200],
];
for (const [name, remainingMs, expected] of tiers) {
  test(`kampanyalı bilet, ${name}: ${expected} TL iade`, () => {
    assert.equal(refundTotal(promotional, beforeDeparture(remainingMs)), expected);
  });
}

// Beklenen değerler elle hesaplandı. Tutarlar para biriminden bağımsızdır; ad yalnız örnektir.
const amountCases: [name: string, fareType: Ticket['fareType'], remainingDays: number, fare: number, tax: number, expected: number][] = [
  ['TRY, kuruş altı yuvarlanmaz', 'promotional', 7, 999.99, 0.1, 800.092],
  ['tam bilette ondalık sayı hatası yok', 'full', 7, 0.1, 0.2, 0.3],
];
for (const [name, fareType, remainingDays, fare, tax, expected] of amountCases) {
  test(`tutar yuvarlanmadan hesaplanır: ${name}`, () => {
    assert.equal(refundTotal({ ...promotional, fareType, fare, tax }, beforeDeparture(remainingDays * 24 * HOUR_MS)), expected);
  });
}

test('yurt dışı kalkışta kademe, kalkış yerinin saatine göre belirlenir', () => {
  // Londra 10:00 (kışın UTC+0) = 10:00 UTC. Şimdi tam 72 saat önce; Türkiye saati sanılsaydı 69 saat çıkardı.
  const now = new Date('2027-03-07T10:00:00Z');
  assert.equal(refundTotal({ ...promotional, departureTimeZone: 'Europe/London' }, now), 700);
  assert.equal(refundTotal(promotional, now), 200);
});

// Yerel saatle tam 7 gün önce istenen iade. Avrupa 28 Mart 2027'de saati ileri, 31 Ekim 2027'de geri alır; Türkiye almaz.
const clockChangeWeeks: [name: string, zone: string, departureLocal: string, now: string, hours: number, expected: number][] = [
  ['İstanbul, Avrupa saati ileri alırken', 'Europe/Istanbul', '2027-03-30T10:00', '2027-03-23T07:00:00Z', 168, 1000],
  ['İstanbul, Avrupa saati geri alırken', 'Europe/Istanbul', '2027-11-03T10:00', '2027-10-27T07:00:00Z', 168, 1000],
  ['Londra, saat ileri alınırken bir saat eksik', 'Europe/London', '2027-03-30T10:00', '2027-03-23T10:00:00Z', 167, 700],
  ['Londra, saat geri alınırken bir saat fazla', 'Europe/London', '2027-11-03T10:00', '2027-10-27T09:00:00Z', 169, 1000],
];
for (const [name, departureTimeZone, departureLocal, now, hours, expected] of clockChangeWeeks) {
  test(`saat değişen haftada 7 gün, 168 saattir: ${name}`, () => {
    const ticket = { ...promotional, departureLocal, departureTimeZone };
    assert.equal(remainingHours(ticket, new Date(now)), hours);
    assert.equal(refundTotal(ticket, new Date(now)), expected);
  });
}

test('Türkiye saati yılın her ayında UTC+3', () => {
  for (let month = 1; month <= 12; month++) {
    const day = `2027-${String(month).padStart(2, '0')}-15`;
    assert.equal(remainingHours({ ...promotional, departureLocal: `${day}T10:00` }, new Date(`${day}T07:00:00Z`)), 0, day);
  }
});

// Tip dışı değerler dışarıdan gelen veriyi (JSON gibi) temsil eder; derleyici onları yakalayamaz.
const invalidTickets: [name: string, override: object][] = [
  ['bilinmeyen tür', { fareType: 'student' }],
  ['negatif ücret', { fare: -1000 }],
  ['negatif vergi', { tax: -1 }],
  ['eksik vergi', { tax: undefined }],
  ['NaN ücret', { fare: NaN }],
  ['tam bilette metin tutar', { fareType: 'full', fare: '1000', tax: '200' }],
];
for (const [name, override] of invalidTickets) {
  test(`geçersiz bilet reddedilir: ${name}`, () => {
    const ticket = { ...promotional, ...override } as Ticket;
    assert.throws(() => refundTotal(ticket, beforeDeparture(168 * HOUR_MS)), RangeError);
  });
}

test('sıfır ücretli bilette yalnız vergiler iade edilir', () => {
  assert.equal(refundTotal({ ...promotional, fare: 0 }, beforeDeparture(168 * HOUR_MS)), 200);
});
