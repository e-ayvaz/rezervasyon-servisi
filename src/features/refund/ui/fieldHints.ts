import type { Locale } from '../../../shared/core/locale.ts';
import { localToInstant } from '../../../shared/core/time.ts';
import { formatAmount, formatPercent } from '../../../shared/extensions/amount.ts';
import { formatUtcOffset } from '../../../shared/extensions/dateTime.ts';
import type { DepartureLocation } from '../refund.contract.ts';
import { defaultTaxPercent } from '../logic/departureLocations.ts';
import { MESSAGES } from './messages.ts';
import { parseAmount, taxAmount } from '../logic/parseForm.ts';
import type { FormValues } from '../logic/parseForm.ts';
import { defaultTaxText } from '../logic/formDefaults.ts';

/** "1.250" İngilizcede 1,25, Türkçede 1250'dir; nasıl okunduğu gösterilir ki yanlış tutar fark edilsin. */
function withReadAmount(hint: string, amount: number | null, currency: string, locale: Locale): string {
  return amount === null ? hint : `${formatAmount(amount, currency, locale)}. ${hint}`;
}

export const priceHint = (form: FormValues, locale: Locale) => withReadAmount(MESSAGES[locale].priceHint, parseAmount(form.price, locale), form.currency, locale);

export function taxHint(form: FormValues, locations: readonly DepartureLocation[], locale: Locale): string {
  const messages = MESSAGES[locale];
  const amount = taxAmount(form, locale);
  if (form.taxMode === 'amount') return withReadAmount(messages.taxAmountHint, amount, form.currency, locale);
  const suggestedPercent = defaultTaxPercent(form.departureLocation, locations);
  if (amount !== null) return messages.calculatedTax(formatAmount(amount, form.currency, locale), suggestedPercent !== null && form.tax === defaultTaxText(form.departureLocation, locations, locale));
  return suggestedPercent === null ? messages.taxPercentHint : messages.domesticVatHint(formatPercent(suggestedPercent, locale));
}

/** Kalkış saatinin hangi saate göre girildiği; tarih ve saat doluysa UTC farkı da görünür. */
export function departureTimeHint({ departureDate, departureTime }: Pick<FormValues, 'departureDate' | 'departureTime'>, timeZone: string, locale: Locale): string {
  const hint = MESSAGES[locale].departureTimeHint;
  if (!departureDate || !departureTime) return hint;
  try {
    return `${hint} (${formatUtcOffset(new Date(localToInstant(`${departureDate}T${departureTime}`, timeZone)), timeZone)})`;
  } catch {
    // Saat ileri alınırken atlanan saat: hatayı hesaplama sırasında API bildirir.
    return hint;
  }
}
