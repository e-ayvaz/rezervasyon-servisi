import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iadeBedeli, kalanSaat } from '../src/iade.ts';

test('tam ücretli bilet tamamen iade edilir', () => {
  assert.equal(iadeBedeli({ tur: 'tam', ucret: 1000, vergi: 200, kalkisYerel: '2027-03-10T10:00:00' }, new Date('2027-03-01T10:00:00Z')), 1200);
});

test('TK1980 gece uçuşu: kalan saat 3 gün', () => {
  // Kalkış 02:30 yerel; şimdi 3 gün önce 02:30 UTC.
  assert.equal(kalanSaat({ tur: 'kampanyali', ucret: 1000, vergi: 200, kalkisYerel: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 72);
});
