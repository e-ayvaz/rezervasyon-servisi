import { includedTax, subtract } from '../../../shared/core/amount.ts';
import type { DepartureLocation, RefundPreviewRequest } from '../refund.contract.ts';
import type { Locale } from '../../../shared/core/locale.ts';
import { timeZoneOf } from './departureLocations.ts';
import type { FieldErrorKey } from './errorKeys.ts';
import { roundUp } from '../../../shared/extensions/amount.ts';

export type FormValues = {
  fareType: RefundPreviewRequest['fareType'];
  /** Vergiler dahil fiyat; API'ye giden vergisiz ücret bundan ayrılır. */
  price: string;
  taxMode: 'amount' | 'percent';
  tax: string;
  currency: string;
  departureLocation: string;
  /** "2027-03-10" */
  departureDate: string;
  /** "10:00" */
  departureTime: string;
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
 * Fiyatın içindeki vergi; yüzde girildiyse fiyattan ayrılır: 1200 içindeki %20 vergi 200'dür, 240 değil. Girdi eksik veya hatalıysa null.
 * Tahsil edilen vergi kuruşludur, bu yüzden yukarı yuvarlanır; ekrandaki ücret ve vergi satırları da böylece toplamı tutar.
 */
export function taxAmount({ price, taxMode, tax, currency }: Pick<FormValues, 'price' | 'taxMode' | 'tax' | 'currency'>, locale: Locale): number | null {
  if (taxMode === 'amount') {
    const amount = parseAmount(tax, locale);
    return amount === null ? null : roundUp(amount, currency);
  }
  const total = parseAmount(price, locale);
  const rate = parseRate(tax, locale);
  return total === null || rate === null ? null : roundUp(includedTax(total, rate), currency);
}

export function parseForm(form: FormValues, locations: readonly DepartureLocation[], locale: Locale): { request: RefundPreviewRequest } | { errors: FormErrors } {
  const price = parseAmount(form.price, locale);
  const tax = taxAmount(form, locale);
  const parsedTaxInput = form.taxMode === 'percent' ? parseRate(form.tax, locale) : tax;
  const errors: FormErrors = {
    ...(price === null && { price: 'amount' as const }),
    ...(parsedTaxInput === null && { tax: form.taxMode }),
    ...(price !== null && tax !== null && tax > price && { tax: 'taxAbovePrice' as const }),
    ...(!form.departureDate && { departureDate: 'dateMissing' as const }),
    ...(!form.departureTime && { departureTime: 'timeMissing' as const }),
  };
  if (price === null || tax === null || Object.keys(errors).length > 0) return { errors };
  return {
    request: {
      fareType: form.fareType,
      fare: subtract(price, tax),
      tax,
      currency: form.currency,
      departureLocal: `${form.departureDate}T${form.departureTime}`,
      departureTimeZone: timeZoneOf(form.departureLocation, locations),
    },
  };
}
