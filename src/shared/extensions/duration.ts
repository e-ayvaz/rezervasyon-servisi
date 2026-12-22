import { INTL_LOCALES } from '../core/locale.ts';
import type { Locale } from '../core/locale.ts';

/** "5 days", "1 day", "5 gün" */
export const formatUnit = (count: number, unit: 'day' | 'hour' | 'minute', locale: Locale) =>
  new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'unit', unit, unitDisplay: 'long' }).format(count);

/** En büyük iki birimi yazar, yukarı yuvarlamaz. Bir dakikadan kısa sürede verilen metin döner. */
export function formatDuration(hours: number, locale: Locale, lessThanAMinute: string): string {
  const minutes = Math.floor(hours * 60);
  const parts = [
    [Math.floor(minutes / 1440), 'day'],
    [Math.floor((minutes % 1440) / 60), 'hour'],
    [minutes % 60, 'minute'],
  ] as const;
  return parts.filter(([count]) => count > 0).slice(0, 2).map(([count, unit]) => formatUnit(count, unit, locale)).join(' ') || lessThanAMinute;
}
