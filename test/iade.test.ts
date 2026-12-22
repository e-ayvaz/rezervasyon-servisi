import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KAMPANYALI_IADE_KADEMELERI } from '../src/data/iadeKurallari.ts';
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

// Beklenen değerler elle hesaplandı. Tutarlar para biriminden bağımsızdır; ad yalnız örnektir.
const tutarlar: [ad: string, tur: Bilet['tur'], kalanGun: number, ucret: number, vergi: number, beklenen: number][] = [
  ['TRY, kuruş altı yuvarlanmaz', 'kampanyali', 7, 999.99, 0.1, 800.092],
  ['EUR, yarım sent yuvarlanmaz', 'kampanyali', 3, 0.29, 0, 0.145],
  ['KWD, üç ondalık basamak', 'kampanyali', 7, 45.125, 1.005, 37.105],
  ['JPY, ondalıksız', 'kampanyali', 3, 45001, 3000, 25500.5],
  ['tam bilette ondalık sayı hatası yok', 'tam', 7, 0.1, 0.2, 0.3],
  ['kampanyalıda ondalık sayı hatası yok', 'kampanyali', 7, 0.7, 0.1, 0.66],
  ['çok küçük tutar', 'tam', 7, 1e-7, 0, 1e-7],
  ['çok büyük tutar', 'kampanyali', 3, 1e21, 0, 5e20],
];
for (const [ad, tur, kalanGun, ucret, vergi, beklenen] of tutarlar) {
  test(`tutar yuvarlanmadan hesaplanır: ${ad}`, () => {
    assert.equal(iadeBedeli({ ...kampanyali, tur, ucret, vergi }, kalkistanOnce(kalanGun * 24 * SAAT)), beklenen);
  });
}

test('yurt dışı kalkışta kademe, kalkış yerinin saatine göre belirlenir', () => {
  // Londra 10:00 (kışın UTC+0) = 10:00 UTC. Şimdi tam 72 saat önce; Türkiye saati sanılsaydı 69 saat çıkardı.
  const simdi = new Date('2027-03-07T10:00:00Z');
  assert.equal(iadeBedeli({ ...kampanyali, kalkisSaatDilimi: 'Europe/London' }, simdi), 700);
  assert.equal(iadeBedeli(kampanyali, simdi), 200);
});

test('kampanyalı bilette okunamayan kalkış saati sessizce hesaplanmaz', () => {
  assert.throws(() => iadeBedeli({ ...kampanyali, kalkisYerel: 'bozuk' }, kalkistanOnce(0)), RangeError);
});

// Tip dışı değerler dışarıdan gelen veriyi (JSON gibi) temsil eder; derleyici onları yakalayamaz.
const gecersizBiletler: [ad: string, degisiklik: object][] = [
  ['bilinmeyen tür', { tur: 'promosyon' }],
  ['büyük harfli tür', { tur: 'TAM' }],
  ['negatif ücret', { ucret: -1000 }],
  ['negatif vergi', { vergi: -1 }],
  ['eksik vergi', { vergi: undefined }],
  ['NaN ücret', { ucret: NaN }],
  ['sonsuz ücret', { ucret: Infinity }],
  ['tam bilette metin tutar', { tur: 'tam', ucret: '1000', vergi: '200' }],
];
for (const [ad, degisiklik] of gecersizBiletler) {
  test(`geçersiz bilet reddedilir: ${ad}`, () => {
    const bilet = { ...kampanyali, ...degisiklik } as Bilet;
    assert.throws(() => iadeBedeli(bilet, kalkistanOnce(168 * SAAT)), RangeError);
  });
}

test('sıfır ücretli bilette yalnız vergiler iade edilir', () => {
  assert.equal(iadeBedeli({ ...kampanyali, ucret: 0 }, kalkistanOnce(168 * SAAT)), 200);
});

test('kademeler uzun süreden kısaya sıralıdır', () => {
  const esikler = KAMPANYALI_IADE_KADEMELERI.map((k) => k.enAzKalanSaat);
  assert.deepEqual(esikler, [...esikler].sort((a, b) => b - a));
});

test('kalan süre arttıkça iade azalmaz', () => {
  let onceki = 0;
  for (let saat = -24; saat <= 240; saat++) {
    const iade = iadeBedeli(kampanyali, kalkistanOnce(saat * SAAT));
    assert.ok(iade >= onceki, `${saat} saat: ${iade} < ${onceki}`);
    onceki = iade;
  }
});

test('iade vergiden az, ödenen toplamdan çok olamaz', () => {
  for (const saat of [-24, 0, 71, 72, 167, 168, 240]) {
    for (const ucret of [0, 0.01, 0.29, 999.99, 1000]) {
      const iade = iadeBedeli({ ...kampanyali, ucret }, kalkistanOnce(saat * SAAT));
      assert.ok(iade >= 200 && iade <= ucret + 200, `${saat} saat, ${ucret} TL: ${iade}`);
    }
  }
});
