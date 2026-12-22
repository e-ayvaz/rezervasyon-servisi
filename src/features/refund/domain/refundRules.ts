/** Bilette saat dilimi yoksa kalkış Türkiye'den sayılır (README: UTC+3). */
export const DEFAULT_TIME_ZONE = 'Europe/Istanbul';

export type RefundTier = { minRemainingHours: number; farePercent: number };

/** Kampanyalı biletin iade kademeleri; en uzun süreden kısaya. Hiçbirine girmeyen bilette yalnız vergiler iade edilir. */
export const PROMOTIONAL_REFUND_TIERS: readonly RefundTier[] = [
  { minRemainingHours: 7 * 24, farePercent: 80 },
  { minRemainingHours: 72, farePercent: 50 },
];
