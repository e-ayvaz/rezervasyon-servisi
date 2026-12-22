/** README: kalkış saatleri Türkiye yerel saatindedir (UTC+3). */
export const KALKIS_UTC_FARKI = '+03:00';

export type IadeKademesi = { enAzKalanSaat: number; ucretYuzdesi: number };

/** Kampanyalı biletin iade kademeleri; en uzun süreden kısaya. Hiçbirine girmeyen bilette yalnız vergiler iade edilir. */
export const KAMPANYALI_IADE_KADEMELERI: readonly IadeKademesi[] = [
  { enAzKalanSaat: 7 * 24, ucretYuzdesi: 80 },
  { enAzKalanSaat: 72, ucretYuzdesi: 50 },
];
