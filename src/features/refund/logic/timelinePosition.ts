import type { RefundPreview } from '../refund.contract.ts';

/**
 * Çizgi üzerinde şu anın yeri: 0 en solda, 1 kalkış. Her kademe eşit genişliktedir;
 * ilk kademe, eşiğinin iki katı kadar süreyi gösterir ve daha uzun süreler en solda kalır.
 */
export function timelinePosition(remainingHours: number, tiers: RefundPreview['tiers']): number {
  const thresholds = tiers.map((tier) => tier.minRemainingHours);
  const bounds = [(thresholds[0] ?? 0) * 2, ...thresholds, 0];
  const segmentCount = bounds.length - 1;
  if (remainingHours <= 0) return 1;
  for (let i = 0; i < segmentCount; i++) {
    const [upper, lower] = [bounds[i]!, bounds[i + 1]!];
    if (remainingHours >= lower) return (i + (upper - Math.min(remainingHours, upper)) / (upper - lower)) / segmentCount;
  }
  return 1;
}
