import { KAMPANYALI_IADE_KADEMELERI } from './data/iadeKurallari.ts';
import type { Bilet } from './types/bilet.types.ts';
import { yuzdeliToplam } from './utils/tutar.ts';
import { kalanSaat } from './utils/zaman.ts';

export type { Bilet };
export { kalanSaat };

function biletiDogrula(b: Bilet): void {
  if (b.tur !== 'tam' && b.tur !== 'kampanyali') throw new RangeError(`Bilinmeyen bilet türü: "${b.tur}"`);
  for (const alan of ['ucret', 'vergi'] as const) {
    if (!Number.isFinite(b[alan]) || b[alan] < 0) throw new RangeError(`Geçersiz ${alan}: ${b[alan]}`);
  }
}

/** İade edilecek tutar, biletin para biriminde ve yuvarlanmadan. `simdi`: yolcunun iade talebinin alındığı an. */
export function iadeBedeli(b: Bilet, simdi: Date): number {
  biletiDogrula(b);
  if (b.tur === 'tam') return yuzdeliToplam(b.ucret, 100, b.vergi);
  const kalan = kalanSaat(b, simdi);
  const yuzde = KAMPANYALI_IADE_KADEMELERI.find((k) => kalan >= k.enAzKalanSaat)?.ucretYuzdesi ?? 0;
  return yuzdeliToplam(b.ucret, yuzde, b.vergi);
}
