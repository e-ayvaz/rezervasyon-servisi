import { INTL_LOCALES } from '../core/locale.ts';
import type { Locale } from '../core/locale.ts';

/**
 * Tutarı para biriminin en küçük birimine yukarı yuvarlar: TRY 930.682 → 930.69, JPY 100.2 → 101.
 * Sayı metin olarak verilir; yoksa 930.69'un ikilik karşılığındaki fazlalık tutarı 930.70 yapabilir.
 */
export function roundUp(amount: number, currency: string): number {
  const format = new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code', useGrouping: false, roundingMode: 'ceil' });
  const digits = format.formatToParts(`${amount}`).filter(({ type }) => type === 'integer' || type === 'decimal' || type === 'fraction');
  return Number(digits.map(({ value }) => value).join(''));
}

/** Tutarı kuruşa yukarı yuvarlayarak yazar: 930.682 → "₺930,69". Yalnız gösterimdir, hesap tam tutarla yapılır. */
export function formatAmount(amount: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'currency', currency }).format(roundUp(amount, currency));
}

/** İşaretin yeri dile göre değişir: "80%", "%80". */
export function formatPercent(percent: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'percent', maximumFractionDigits: 20 }).format(percent / 100);
}
