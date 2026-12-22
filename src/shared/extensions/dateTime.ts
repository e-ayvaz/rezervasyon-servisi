import { INTL_LOCALES } from '../core/locale.ts';
import type { Locale } from '../core/locale.ts';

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
