import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROMOTIONAL_REFUND_TIERS } from '../../../src/features/refund/domain/refundRules.ts';
import { calculateRefund, remainingHours } from '../../../src/features/refund/domain/calculateRefund.ts';
import type { Ticket } from '../../../src/features/refund/domain/ticket.types.ts';

const HOUR_MS = 36e5;
const promotional: Ticket = { fareType: 'promotional', fare: 1000, tax: 200, departureLocal: '2027-03-10T10:00:00' };

const refundTotal = (ticket: Ticket, now: Date) => calculateRefund(ticket, now).total;

/** Kalkıştan verilen süre kadar önceki an. Kalkış +03:00 ile elle yazıldı, koddan türetilmedi. */
const beforeDeparture = (ms: number) => new Date(new Date('2027-03-10T10:00:00+03:00').getTime() - ms);

test('tam ücretli bilet tamamen iade edilir', () => {
  assert.equal(refundTotal({ fareType: 'full', fare: 1000, tax: 200, departureLocal: '2027-03-10T10:00:00' }, new Date('2027-03-01T10:00:00Z')), 1200);
});

test('tam ücretli bilet kalkışa 1 saat kala da tamamen iade edilir', () => {
  assert.equal(refundTotal({ ...promotional, fareType: 'full' }, beforeDeparture(HOUR_MS)), 1200);
});

test('TK1980 gece uçuşu: kalan saat yerel kalkışa göre 69', () => {
  // Kalkış 02:30 yerel (UTC+3) = önceki gün 23:30 UTC; şimdi 02:30 UTC. 72 - 3 = 69.
  assert.equal(remainingHours({ fareType: 'promotional', fare: 1000, tax: 200, departureLocal: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 69);
});

test('TK1980 gece uçuşu: 69 saat kala yalnız vergiler iade edilir', () => {
  assert.equal(refundTotal({ ...promotional, departureLocal: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 200);
});

const tiers: [name: string, remainingMs: number, expected: number][] = [
  ['30 gün', 30 * 24 * HOUR_MS, 1000],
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
  ['EUR, yarım sent yuvarlanmaz', 'promotional', 3, 0.29, 0, 0.145],
  ['KWD, üç ondalık basamak', 'promotional', 7, 45.125, 1.005, 37.105],
  ['JPY, ondalıksız', 'promotional', 3, 45001, 3000, 25500.5],
  ['tam bilette ondalık sayı hatası yok', 'full', 7, 0.1, 0.2, 0.3],
  ['kampanyalıda ondalık sayı hatası yok', 'promotional', 7, 0.7, 0.1, 0.66],
  ['çok küçük tutar', 'full', 7, 1e-7, 0, 1e-7],
  ['çok büyük tutar', 'promotional', 3, 1e21, 0, 5e20],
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

test('kampanyalı bilette okunamayan kalkış saati sessizce hesaplanmaz', () => {
  assert.throws(() => refundTotal({ ...promotional, departureLocal: 'invalid' }, beforeDeparture(0)), RangeError);
});

// Tip dışı değerler dışarıdan gelen veriyi (JSON gibi) temsil eder; derleyici onları yakalayamaz.
const invalidTickets: [name: string, override: object][] = [
  ['bilinmeyen tür', { fareType: 'student' }],
  ['büyük harfli tür', { fareType: 'FULL' }],
  ['negatif ücret', { fare: -1000 }],
  ['negatif vergi', { tax: -1 }],
  ['eksik vergi', { tax: undefined }],
  ['NaN ücret', { fare: NaN }],
  ['sonsuz ücret', { fare: Infinity }],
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

test('kademeler uzun süreden kısaya sıralıdır', () => {
  const thresholds = PROMOTIONAL_REFUND_TIERS.map((k) => k.minRemainingHours);
  assert.deepEqual(thresholds, [...thresholds].sort((a, b) => b - a));
});

test('kalan süre arttıkça iade azalmaz', () => {
  let previous = 0;
  for (let hours = -24; hours <= 240; hours++) {
    const refund = refundTotal(promotional, beforeDeparture(hours * HOUR_MS));
    assert.ok(refund >= previous, `${hours} saat: ${refund} < ${previous}`);
    previous = refund;
  }
});

test('iade vergiden az, ödenen toplamdan çok olamaz', () => {
  for (const hours of [-24, 0, 71, 72, 167, 168, 240]) {
    for (const fare of [0, 0.01, 0.29, 999.99, 1000]) {
      const refund = refundTotal({ ...promotional, fare }, beforeDeparture(hours * HOUR_MS));
      assert.ok(refund >= 200 && refund <= fare + 200, `${hours} saat, ${fare} TL: ${refund}`);
    }
  }
});
