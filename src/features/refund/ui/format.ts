import { localToInstant } from '../../../shared/core/time.ts';
import { INTL_LOCALES } from '../../../shared/ui/locale.ts';
import type { Locale } from '../../../shared/ui/locale.ts';
import { MESSAGES } from './messages.ts';
import { roundUp } from './roundUp.ts';

/** Tutarı kuruşa yukarı yuvarlayarak yazar: 930.682 → "₺930,69". Yalnız gösterimdir, hesap tam tutarla yapılır. */
export function formatAmount(amount: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'currency', currency }).format(roundUp(amount, currency));
}

/** İşaretin yeri dile göre değişir: "80%", "%80". */
export function formatPercent(percent: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'percent', maximumFractionDigits: 20 }).format(percent / 100);
}

/** "5 days", "1 day", "5 gün" */
const formatUnit = (count: number, unit: 'day' | 'hour' | 'minute', locale: Locale) =>
  new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'unit', unit, unitDisplay: 'long' }).format(count);

export function formatDuration(hours: number, locale: Locale): string {
  const minutes = Math.floor(hours * 60);
  const parts = [
    [Math.floor(minutes / 1440), 'day'],
    [Math.floor((minutes % 1440) / 60), 'hour'],
    [minutes % 60, 'minute'],
  ] as const;
  return parts.filter(([count]) => count > 0).slice(0, 2).map(([count, unit]) => formatUnit(count, unit, locale)).join(' ') || MESSAGES[locale].lessThanAMinute;
}

export const formatThreshold = (hours: number, locale: Locale): string =>
  hours % 24 === 0 && hours > 72 ? formatUnit(hours / 24, 'day', locale) : formatUnit(hours, 'hour', locale);

export function formatInstant(iso: string, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], { dateStyle: 'long', timeStyle: 'short', timeZone }).format(new Date(iso));
}

/** Tabelaya sığan kısa yazım: "3 Jan, 10:00", "3 Oca 10:00" */
export function formatShortInstant(iso: string, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone }).format(new Date(iso));
}

/** O andaki UTC farkı: "UTC+3". Yaz saatinde değiştiği için yalnız saat dilimine bakmak yetmez. */
export function formatUtcOffset(instant: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' }).formatToParts(instant);
  const offset = parts.find((part) => part.type === 'timeZoneName')?.value.replace('GMT', '');
  return `UTC${offset || '+0'}`;
}

/** Kalkış saatinin hangi saate göre girildiği; tarih seçilince UTC farkı da görünür. */
export function departureTimeHint(departureLocal: string, timeZone: string, locale: Locale): string {
  const hint = MESSAGES[locale].departureTimeHint;
  if (!departureLocal) return hint;
  try {
    return `${hint} (${formatUtcOffset(new Date(localToInstant(departureLocal, timeZone)), timeZone)})`;
  } catch {
    // Saat ileri alınırken atlanan saat: hatayı hesaplama sırasında API bildirir.
    return hint;
  }
}
