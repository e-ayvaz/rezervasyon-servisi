/** Sayıyı yazıldığı gibi tam sayı ve ondalık basamağa ayırır: 999.99 → [99999n, 2] */
function ondalik(sayi: number): [deger: bigint, basamak: number] {
  const [govde, us = '0'] = String(sayi).split('e');
  const [tam, kesir = ''] = govde.split('.');
  const basamak = kesir.length - Number(us);
  const deger = BigInt(tam + kesir);
  return basamak >= 0 ? [deger, basamak] : [deger * 10n ** BigInt(-basamak), 0];
}

/**
 * ucret × yuzde / 100 + vergi; yuvarlama yapmaz ve 0.1 + 0.2 türü ondalık sayı hatası üretmez.
 * Para biriminin kaç basamaklı olduğunu varsaymaz.
 */
export function yuzdeliToplam(ucret: number, yuzde: number, vergi: number): number {
  const [u, uBasamak] = ondalik(ucret);
  const [v, vBasamak] = ondalik(vergi);
  const basamak = Math.max(uBasamak, vBasamak);
  const toplam = u * 10n ** BigInt(basamak - uBasamak) * BigInt(yuzde) + v * 10n ** BigInt(basamak - vBasamak) * 100n;
  return Number(`${toplam}e-${basamak + 2}`);
}
