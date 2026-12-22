import { KAMPANYALI_IADE_KADEMELERI } from './data/iadeKurallari.ts';
import type { Bilet } from './types/bilet.types.ts';
import { kalanSaat } from './utils/zaman.ts';

export type { Bilet };
export { kalanSaat };

const kurus = (tutar: number) => Math.round(tutar * 100);

function biletiDogrula(b: Bilet): void {
  if (b.tur !== 'tam' && b.tur !== 'kampanyali') throw new RangeError(`Bilinmeyen bilet türü: "${b.tur}"`);
  for (const alan of ['ucret', 'vergi'] as const) {
    if (!Number.isFinite(b[alan]) || b[alan] < 0) throw new RangeError(`Geçersiz ${alan}: ${b[alan]}`);
  }
}

/** İade edilecek tutar (TL). `simdi`: yolcunun iade talebinin alındığı an. */
export function iadeBedeli(b: Bilet, simdi: Date): number {
  biletiDogrula(b);
  if (b.tur === 'tam') return b.ucret + b.vergi;
  const kalan = kalanSaat(b, simdi);
  const yuzde = KAMPANYALI_IADE_KADEMELERI.find((k) => kalan >= k.enAzKalanSaat)?.ucretYuzdesi ?? 0;
  return (Math.round((kurus(b.ucret) * yuzde) / 100) + kurus(b.vergi)) / 100;
}
