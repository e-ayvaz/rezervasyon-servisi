import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kalanSaat } from '../../src/utils/zaman.ts';
import type { Bilet } from '../../src/types/bilet.types.ts';

const simdi = new Date('2027-03-07T02:30:00Z');
const bilet = (kalkisYerel: string, kalkisSaatDilimi?: string): Bilet => ({ tur: 'kampanyali', ucret: 1000, vergi: 200, kalkisYerel, kalkisSaatDilimi });

test('kalan saat sunucunun saat diliminden bağımsızdır', () => {
  const onceki = process.env.TZ;
  try {
    for (const tz of ['UTC', 'Europe/Istanbul', 'America/New_York', 'Asia/Tokyo']) {
      process.env.TZ = tz;
      assert.equal(kalanSaat(bilet('2027-03-10T02:30:00'), simdi), 69, tz);
    }
  } finally {
    if (onceki === undefined) delete process.env.TZ;
    else process.env.TZ = onceki;
  }
});

test('saniyesiz kalkış saati kabul edilir', () => {
  assert.equal(kalanSaat(bilet('2027-03-10T02:30'), simdi), 69);
});

for (const kalkisYerel of ['', 'bozuk', '2027-03-10', '2027-02-30T10:00:00', '2027-03-10T24:00:00', '2027-03-10T23:60:00', '2027-03-10T02:30:00Z', '2027-03-10T02:30:00+03:00']) {
  test(`geçersiz kalkış saati reddedilir: "${kalkisYerel}"`, () => {
    assert.throws(() => kalanSaat(bilet(kalkisYerel), simdi), RangeError);
  });
}

test('geçersiz "şimdi" reddedilir', () => {
  assert.throws(() => kalanSaat(bilet('2027-03-10T02:30:00'), new Date('bozuk')), RangeError);
});

// Beklenen UTC anları elle yazıldı.
const kalkislar: [ad: string, yerel: string, dilim: string | undefined, utc: string][] = [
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
for (const [ad, yerel, dilim, utc] of kalkislar) {
  test(`kalkış anı doğru: ${ad}`, () => {
    assert.equal(kalanSaat(bilet(yerel, dilim), new Date(utc)), 0);
  });
}

test('yaz saatine geçişte atlanan saat reddedilir', () => {
  // Berlin'de 28 Mart 2027'de saat 02:00'dan 03:00'a geçer; 02:30 hiç yaşanmaz.
  assert.throws(() => kalanSaat(bilet('2027-03-28T02:30:00', 'Europe/Berlin'), simdi), RangeError);
});

for (const dilim of ['', 'Mars/Olympus', null as unknown as string]) {
  test(`geçersiz saat dilimi reddedilir: ${JSON.stringify(dilim)}`, () => {
    assert.throws(() => kalanSaat(bilet('2027-03-10T02:30:00', dilim), simdi), RangeError);
  });
}
