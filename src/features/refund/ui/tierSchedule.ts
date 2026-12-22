import type { RefundPreview } from '../refund.contract.ts';
import type { Locale } from '../../../shared/core/locale.ts';
import { formatUnit } from '../../../shared/extensions/duration.ts';

export type ScheduledTier = {
  farePercent: number;
  /** Kademenin bittiği eşik; son kademe kalkışta biter (0). */
  minRemainingHours: number;
  endsAt: string;
  state: 'past' | 'current' | 'upcoming';
};

/** API'nin döndürdüğü kademeleri takvime yerleştirir. Hangi kademede olunduğuna API karar verir. */
export function scheduleTiers({ tiers, farePercent, remainingHours, calculatedAt }: RefundPreview): ScheduledTier[] {
  if (remainingHours === null) return [];
  const departure = Date.parse(calculatedAt) + remainingHours * 36e5;
  const segments = [...tiers, { minRemainingHours: 0, farePercent: 0 }];
  const currentIndex = remainingHours <= 0 ? segments.length : segments.findIndex((segment) => segment.farePercent === farePercent);
  return segments.map((segment, index) => ({
    ...segment,
    // Kalan saat ondalıklıdır; geri çevirirken oluşan milisaniye altı fark saniyeye yuvarlanır.
    endsAt: new Date(Math.round((departure - segment.minRemainingHours * 36e5) / 1000) * 1000).toISOString(),
    state: index < currentIndex ? 'past' : index === currentIndex ? 'current' : 'upcoming',
  }));
}

/** Kademe sınırı: "7 days", "72 hours". README'deki yazıma uyar. */
export const formatThreshold = (hours: number, locale: Locale): string =>
  hours % 24 === 0 && hours > 72 ? formatUnit(hours / 24, 'day', locale) : formatUnit(hours, 'hour', locale);
