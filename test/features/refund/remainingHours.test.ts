import { test } from 'node:test';
import assert from 'node:assert/strict';
import { remainingHours } from '../../../src/features/refund/domain/calculateRefund.ts';
import type { Ticket } from '../../../src/features/refund/domain/ticket.types.ts';

const now = new Date('2027-03-07T02:30:00Z');
const ticket = (departureLocal: string, departureTimeZone?: string): Ticket => ({ fareType: 'promotional', fare: 1000, tax: 200, departureLocal, departureTimeZone });

test('kalan saat sunucunun saat diliminden bağımsızdır', () => {
  const previous = process.env.TZ;
  try {
    for (const tz of ['UTC', 'Europe/Istanbul', 'America/New_York', 'Asia/Tokyo']) {
      process.env.TZ = tz;
      assert.equal(remainingHours(ticket('2027-03-10T02:30:00'), now), 69, tz);
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test('saniyesiz kalkış saati kabul edilir', () => {
  assert.equal(remainingHours(ticket('2027-03-10T02:30'), now), 69);
});

for (const departureLocal of ['', 'invalid', '2027-03-10', '2027-02-30T10:00:00', '2027-03-10T24:00:00', '2027-03-10T23:60:00', '2027-03-10T02:30:00Z', '2027-03-10T02:30:00+03:00']) {
  test(`geçersiz kalkış saati reddedilir: "${departureLocal}"`, () => {
    assert.throws(() => remainingHours(ticket(departureLocal), now), RangeError);
  });
}

test('geçersiz "şimdi" reddedilir', () => {
  assert.throws(() => remainingHours(ticket('2027-03-10T02:30:00'), new Date('invalid')), RangeError);
});

// Beklenen UTC anları elle yazıldı.
const departures: [name: string, local: string, zone: string | undefined, utc: string][] = [
  ['Ankara / İstanbul (varsayılan)', '2027-07-10T10:00:00', undefined, '2027-07-10T07:00:00Z'],
  ['İstanbul, dilim açıkça verilmiş', '2027-07-10T10:00:00', 'Europe/Istanbul', '2027-07-10T07:00:00Z'],
  ['Londra, kış', '2027-01-10T10:00:00', 'Europe/London', '2027-01-10T10:00:00Z'],
  ['Londra, yaz', '2027-07-10T10:00:00', 'Europe/London', '2027-07-10T09:00:00Z'],
  ['New York, kış', '2027-01-10T22:00:00', 'America/New_York', '2027-01-11T03:00:00Z'],
  ['Tokyo', '2027-03-10T02:30:00', 'Asia/Tokyo', '2027-03-09T17:30:00Z'],
  ['Katmandu, 45 dakikalık fark', '2027-03-10T02:30:00', 'Asia/Kathmandu', '2027-03-09T20:45:00Z'],
  ['Berlin, yaz saatine geçişten hemen sonra', '2027-03-28T03:00:00', 'Europe/Berlin', '2027-03-28T01:00:00Z'],
  ['Berlin, iki kez yaşanan saatte ilki', '2027-10-31T02:30:00', 'Europe/Berlin', '2027-10-31T00:30:00Z'],
];
for (const [name, local, zone, utc] of departures) {
  test(`kalkış anı doğru: ${name}`, () => {
    assert.equal(remainingHours(ticket(local, zone), new Date(utc)), 0);
  });
}

test('yaz saatine geçişte atlanan saat reddedilir', () => {
  // Berlin'de 28 Mart 2027'de saat 02:00'dan 03:00'a geçer; 02:30 hiç yaşanmaz.
  assert.throws(() => remainingHours(ticket('2027-03-28T02:30:00', 'Europe/Berlin'), now), RangeError);
});

for (const zone of ['', 'Mars/Olympus', '+05:00', '-03:00', null as unknown as string]) {
  test(`geçersiz saat dilimi reddedilir: ${JSON.stringify(zone)}`, () => {
    assert.throws(() => remainingHours(ticket('2027-03-10T02:30:00', zone), now), RangeError);
  });
}
