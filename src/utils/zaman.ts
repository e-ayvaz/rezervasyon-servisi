import { VARSAYILAN_SAAT_DILIMI } from '../data/iadeKurallari.ts';
import type { Bilet } from '../types/bilet.types.ts';

const YEREL_SAAT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
const GUN = 24 * 36e5;

/** Verilen anın o saat dilimindeki yazımı: "2027-03-10T02:30:00" */
function yerelYazim(an: number, saatDilimi: string): string {
  return new Date(an).toLocaleString('sv-SE', { timeZone: saatDilimi }).replace(' ', 'T');
}

function kalkisAni(kalkisYerel: string, saatDilimi: string): number {
  const yerel = kalkisYerel.length === 16 ? `${kalkisYerel}:00` : kalkisYerel;
  const utcGibi = YEREL_SAAT.test(kalkisYerel) ? Date.parse(`${yerel}Z`) : NaN;
  if (Number.isNaN(utcGibi)) throw new RangeError(`Geçersiz kalkış saati: "${kalkisYerel}"`);

  // UTC farkı yaz saatiyle değişebilir: bir gün önceki ve sonraki farkı dene, yerel saati aynen veren anı seç.
  // Saat geri alınırken aynı yerel saat iki kez yaşanır; ilki seçilir.
  const adaylar = [utcGibi - GUN, utcGibi + GUN]
    .map((an) => utcGibi - (Date.parse(`${yerelYazim(an, saatDilimi)}Z`) - an))
    .filter((an) => yerelYazim(an, saatDilimi) === yerel);
  if (adaylar.length === 0) throw new RangeError(`Bu saat diliminde olmayan kalkış saati: "${kalkisYerel}" (${saatDilimi})`);
  return Math.min(...adaylar);
}

/** Kalkışa kalan saat; kalkıştan sonra negatiftir. Sunucunun saat diliminden etkilenmez. */
export function kalanSaat(b: Bilet, simdi: Date): number {
  if (Number.isNaN(simdi.getTime())) throw new RangeError('Geçersiz iade zamanı');
  const { kalkisYerel, kalkisSaatDilimi = VARSAYILAN_SAAT_DILIMI } = b;
  return (kalkisAni(kalkisYerel, kalkisSaatDilimi) - simdi.getTime()) / 36e5;
}
