import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iadeBedeli, kalanSaat } from '../src/iade.ts';
import type { Bilet } from '../src/iade.ts';

const SAAT = 36e5;
const kampanyali: Bilet = { tur: 'kampanyali', ucret: 1000, vergi: 200, kalkisYerel: '2027-03-10T10:00:00' };

/** Kalkıştan verilen süre kadar önceki an. Kalkış +03:00 ile elle yazıldı, koddan türetilmedi. */
const kalkistanOnce = (ms: number) => new Date(new Date('2027-03-10T10:00:00+03:00').getTime() - ms);

test('tam ücretli bilet tamamen iade edilir', () => {
  assert.equal(iadeBedeli({ tur: 'tam', ucret: 1000, vergi: 200, kalkisYerel: '2027-03-10T10:00:00' }, new Date('2027-03-01T10:00:00Z')), 1200);
});

test('tam ücretli bilet kalkışa 1 saat kala da tamamen iade edilir', () => {
  assert.equal(iadeBedeli({ ...kampanyali, tur: 'tam' }, kalkistanOnce(SAAT)), 1200);
});

test('TK1980 gece uçuşu: kalan saat yerel kalkışa göre 69', () => {
  // Kalkış 02:30 yerel (UTC+3) = önceki gün 23:30 UTC; şimdi 02:30 UTC. 72 - 3 = 69.
  assert.equal(kalanSaat({ tur: 'kampanyali', ucret: 1000, vergi: 200, kalkisYerel: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 69);
});

test('TK1980 gece uçuşu: 69 saat kala yalnız vergiler iade edilir', () => {
  assert.equal(iadeBedeli({ ...kampanyali, kalkisYerel: '2027-03-10T02:30:00' }, new Date('2027-03-07T02:30:00Z')), 200);
});

const kademeler: [ad: string, kalanMs: number, beklenen: number][] = [
  ['30 gün', 30 * 24 * SAAT, 1000],
  ['tam 7 gün', 168 * SAAT, 1000],
  ['7 günden 1 ms az', 168 * SAAT - 1, 700],
  ['tam 72 saat', 72 * SAAT, 700],
  ['72 saatten 1 ms az', 72 * SAAT - 1, 200],
  ['kalkış anı', 0, 200],
  ['kalkıştan 1 saat sonra', -SAAT, 200],
];
for (const [ad, kalanMs, beklenen] of kademeler) {
  test(`kampanyalı bilet, ${ad}: ${beklenen} TL iade`, () => {
    assert.equal(iadeBedeli(kampanyali, kalkistanOnce(kalanMs)), beklenen);
  });
}

test('iade kuruşa yuvarlanır, yarım kuruş yukarı', () => {
  const yediGunKala = kalkistanOnce(168 * SAAT);
  const ucGunKala = kalkistanOnce(72 * SAAT);
  assert.equal(iadeBedeli({ ...kampanyali, ucret: 999.99, vergi: 0.1 }, yediGunKala), 800.09); // 799,992 → 799,99
  assert.equal(iadeBedeli({ ...kampanyali, ucret: 0.29, vergi: 0 }, ucGunKala), 0.15); // 0,145 → 0,15
});

test('kampanyalı bilette okunamayan kalkış saati sessizce hesaplanmaz', () => {
  assert.throws(() => iadeBedeli({ ...kampanyali, kalkisYerel: 'bozuk' }, kalkistanOnce(0)), RangeError);
});
