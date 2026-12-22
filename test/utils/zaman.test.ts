import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kalanSaat } from '../../src/utils/zaman.ts';
import type { Bilet } from '../../src/types/bilet.types.ts';

const simdi = new Date('2027-03-07T02:30:00Z');
const bilet = (kalkisYerel: string): Bilet => ({ tur: 'kampanyali', ucret: 1000, vergi: 200, kalkisYerel });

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

for (const kalkisYerel of ['', 'bozuk', '2027-03-10', '2027-02-30T10:00:00', '2027-03-10T02:30:00Z', '2027-03-10T02:30:00+03:00']) {
  test(`geçersiz kalkış saati reddedilir: "${kalkisYerel}"`, () => {
    assert.throws(() => kalanSaat(bilet(kalkisYerel), simdi), RangeError);
  });
}

test('geçersiz "şimdi" reddedilir', () => {
  assert.throws(() => kalanSaat(bilet('2027-03-10T02:30:00'), new Date('bozuk')), RangeError);
});
