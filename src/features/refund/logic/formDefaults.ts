import type { Locale } from '../../../shared/core/locale.ts';
import { formatLocal } from '../../../shared/core/time.ts';
import type { DepartureLocation, RefundOptions } from '../refund.contract.ts';
import { defaultTaxPercent, timeZoneOf } from './departureLocations.ts';
import { convertAmount } from './parseForm.ts';
import type { FormValues } from './parseForm.ts';

/** Önerilen yüzdenin seçili dildeki yazımı: 8.5 → "8,5". Öneri yoksa boş. */
export function defaultTaxText(departureLocation: string, locations: readonly DepartureLocation[], locale: Locale): string {
  const percent = defaultTaxPercent(departureLocation, locations);
  return percent === null ? '' : convertAmount(String(percent), 'en', locale);
}

/** API bir yüzde öneriyorsa o gelir; önermiyorsa biletteki tutar istenir. */
export function defaultTax(departureLocation: string, locations: readonly DepartureLocation[], locale: Locale): Pick<FormValues, 'taxMode' | 'tax'> {
  const tax = defaultTaxText(departureLocation, locations, locale);
  return { taxMode: tax ? 'percent' : 'amount', tax };
}

/** Tarih ve saat, formun açıldığı anın kalkış yerindeki karşılığıyla gelir. */
export function initialValues({ defaults, departureLocations }: RefundOptions, locale: Locale, openedAt: number): FormValues {
  const local = formatLocal(openedAt, timeZoneOf(defaults.departureLocation, departureLocations) || 'UTC');
  return { ...defaults, price: '', ...defaultTax(defaults.departureLocation, departureLocations, locale), departureDate: local.slice(0, 10), departureTime: local.slice(11, 16) };
}

/** Alanı değiştirir ve vergi varsayılanını günceller. Kullanıcının yazdığı vergiye dokunmaz. */
export function changeField<Field extends keyof FormValues>(
  form: FormValues,
  field: Field,
  value: FormValues[Field],
  locations: readonly DepartureLocation[],
  locale: Locale,
): FormValues {
  const next = { ...form, [field]: value };
  if (field === 'taxMode') {
    // 200 TL yazılıyken yüzdeye geçmek %200 demek olmasın.
    return { ...next, tax: next.taxMode === 'percent' ? defaultTaxText(next.departureLocation, locations, locale) : '' };
  }
  const previousDefault = defaultTax(form.departureLocation, locations, locale);
  const isUntouched = form.taxMode === previousDefault.taxMode && form.tax === previousDefault.tax;
  return field === 'departureLocation' && isUntouched ? { ...next, ...defaultTax(next.departureLocation, locations, locale) } : next;
}
