import { calculateTotal } from '../../../shared/core/amount.ts';
import type { DepartureLocation, RefundPreviewRequest } from '../refund.contract.ts';
import type { Locale } from '../../../shared/core/locale.ts';
import { resolveTimeZone } from './departureLocations.ts';
import type { FieldErrorKey } from './errorKeys.ts';
import { roundUp } from '../../../shared/extensions/amount.ts';

export type FormValues = {
  fareType: RefundPreviewRequest['fareType'];
  fare: string;
  taxMode: 'amount' | 'percent';
  tax: string;
  currency: string;
  departureLocation: string;
  departureLocal: string;
};
export type FormErrors = Partial<Record<keyof FormValues, FieldErrorKey>>;

/** Yazılmış tutarı dilin kuralıyla okur: "1,250.50" veya "1.250,50" → 1250.5. Anlaşılmazsa tahmin etmez, null döner. */
export function parseAmount(text: string, locale: Locale): number | null {
  const normalized = locale === 'tr' ? swapSeparators(text.trim()) : text.trim();
  if (!/^(\d+|[1-9]\d{0,2}(,\d{3})+)(\.\d+)?$/.test(normalized)) return null;
  return Number(normalized.replaceAll(',', ''));
}

const swapSeparators = (text: string) => text.replace(/[.,]/g, (separator) => (separator === '.' ? ',' : '.'));

/** Dil değişince yazılmış tutarın değeri korunur: "1,250.50" ↔ "1.250,50". Okunamayan metne dokunulmaz. */
export function convertAmount(text: string, from: Locale, to: Locale): string {
  return from === to || parseAmount(text, from) === null ? text : swapSeparators(text);
}

function parseRate(text: string, locale: Locale): number | null {
  const rate = parseAmount(text, locale);
  return rate !== null && rate <= 100 ? rate : null;
}

/**
 * Verginin tutarı; yüzde girildiyse ücretten hesaplanır. Girdi eksik veya hatalıysa null.
 * Tahsil edilen vergi kuruşludur, bu yüzden yukarı yuvarlanır; ekrandaki ücret ve vergi satırları da böylece toplamı tutar.
 */
export function taxAmount({ fare, taxMode, tax, currency }: Pick<FormValues, 'fare' | 'taxMode' | 'tax' | 'currency'>, locale: Locale): number | null {
  const taxBase = taxMode === 'amount' ? parseAmount(tax, locale) : parseAmount(fare, locale);
  const rate = taxMode === 'amount' ? 100 : parseRate(tax, locale);
  return taxBase === null || rate === null ? null : roundUp(calculateTotal(taxBase, rate, 0), currency);
}

export function parseForm(form: FormValues, locations: readonly DepartureLocation[], locale: Locale): { request: RefundPreviewRequest } | { errors: FormErrors } {
  const fare = parseAmount(form.fare, locale);
  const tax = taxAmount(form, locale);
  const parsedTaxInput = form.taxMode === 'percent' ? parseRate(form.tax, locale) : tax;
  const errors: FormErrors = {
    ...(fare === null && { fare: 'amount' as const }),
    ...(parsedTaxInput === null && { tax: form.taxMode }),
    ...(!form.departureLocal && { departureLocal: 'departureMissing' as const }),
  };
  if (fare === null || tax === null || !form.departureLocal) return { errors };
  return {
    request: {
      fareType: form.fareType,
      fare,
      tax,
      currency: form.currency,
      departureLocal: form.departureLocal,
      departureTimeZone: resolveTimeZone(form.departureLocation, locations),
    },
  };
}
