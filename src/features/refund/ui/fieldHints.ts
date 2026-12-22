import type { Locale } from '../../../shared/ui/locale.ts';
import { formatAmount, formatPercent } from './format.ts';
import { MESSAGES } from './messages.ts';
import { parseAmount, taxAmount } from './parseForm.ts';
import type { FormValues } from './parseForm.ts';
import { DOMESTIC_VAT_PERCENT, isDomestic } from './taxDefaults.ts';

/** "1.250" İngilizcede 1,25, Türkçede 1250'dir; nasıl okunduğu gösterilir ki yanlış tutar fark edilsin. */
function withReadAmount(hint: string, amount: number | null, currency: string, locale: Locale): string {
  return amount === null ? hint : `${formatAmount(amount, currency, locale)}. ${hint}`;
}

export const fareHint = (form: FormValues, locale: Locale) => withReadAmount(MESSAGES[locale].fareHint, parseAmount(form.fare, locale), form.currency, locale);

export function taxHint(form: FormValues, locale: Locale): string {
  const messages = MESSAGES[locale];
  const amount = taxAmount(form, locale);
  if (form.taxMode === 'amount') return withReadAmount(messages.taxAmountHint, amount, form.currency, locale);
  const isDomesticDeparture = isDomestic(form.departureLocation);
  if (amount !== null) return messages.calculatedTax(formatAmount(amount, form.currency, locale), isDomesticDeparture && form.tax === DOMESTIC_VAT_PERCENT);
  return isDomesticDeparture ? messages.domesticVatHint(formatPercent(Number(DOMESTIC_VAT_PERCENT), locale)) : messages.taxPercentHint;
}
