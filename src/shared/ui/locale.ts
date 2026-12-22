export const LOCALES = ['en', 'tr'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Tarih ve tutar yazımı. İngilizcede gün/ay sırası ve 24 saat düzeni için en-GB seçildi. */
export const INTL_LOCALES: Record<Locale, string> = { en: 'en-GB', tr: 'tr-TR' };

/** Kaydedilmiş dil tercihi; yoksa veya tanınmıyorsa varsayılan. */
export const toLocale = (stored: string | null): Locale => LOCALES.find((locale) => locale === stored) ?? DEFAULT_LOCALE;
