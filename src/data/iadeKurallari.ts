/** Bilette saat dilimi yoksa kalkış Türkiye'den sayılır (README: UTC+3). */
export const VARSAYILAN_SAAT_DILIMI = 'Europe/Istanbul';

/** `ucretYuzdesi` tam sayıdır. */
export type IadeKademesi = { enAzKalanSaat: number; ucretYuzdesi: number };

/** Kampanyalı biletin iade kademeleri; en uzun süreden kısaya. Hiçbirine girmeyen bilette yalnız vergiler iade edilir. */
export const KAMPANYALI_IADE_KADEMELERI: readonly IadeKademesi[] = [
  { enAzKalanSaat: 7 * 24, ucretYuzdesi: 80 },
  { enAzKalanSaat: 72, ucretYuzdesi: 50 },
];
