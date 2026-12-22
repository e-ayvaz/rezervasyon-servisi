import { KAMPANYALI_IADE_KADEMELERI } from './data/iadeKurallari.ts';
import type { Bilet } from './types/bilet.types.ts';
import { kalanSaat } from './utils/zaman.ts';

export type { Bilet };
export { kalanSaat };

const kurus = (tutar: number) => Math.round(tutar * 100);

export function iadeBedeli(b: Bilet, simdi: Date): number {
  if (b.tur === 'tam') return b.ucret + b.vergi;
  const kalan = kalanSaat(b, simdi);
  const yuzde = KAMPANYALI_IADE_KADEMELERI.find((k) => kalan >= k.enAzKalanSaat)?.ucretYuzdesi ?? 0;
  return (Math.round((kurus(b.ucret) * yuzde) / 100) + kurus(b.vergi)) / 100;
}
