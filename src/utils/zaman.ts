import { KALKIS_UTC_FARKI } from '../data/iadeKurallari.ts';
import type { Bilet } from '../types/bilet.types.ts';

const YEREL_SAAT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;

function kalkisAni(kalkisYerel: string): number {
  const an = YEREL_SAAT.test(kalkisYerel) ? Date.parse(kalkisYerel + KALKIS_UTC_FARKI) : NaN;
  // 30 Şubat gibi olmayan günleri Date sonraki aya kaydırabilir; gün değiştiyse girdi geçersizdir.
  const gun = Date.parse(kalkisYerel.slice(0, 10));
  if (Number.isNaN(an) || new Date(gun).toISOString().slice(0, 10) !== kalkisYerel.slice(0, 10)) {
    throw new RangeError(`Geçersiz kalkış saati: "${kalkisYerel}"`);
  }
  return an;
}

/** Kalkışa kalan saat; kalkıştan sonra negatiftir. Sunucunun saat diliminden etkilenmez. */
export function kalanSaat(b: Bilet, simdi: Date): number {
  if (Number.isNaN(simdi.getTime())) throw new RangeError('Geçersiz iade zamanı');
  return (kalkisAni(b.kalkisYerel) - simdi.getTime()) / 36e5;
}
