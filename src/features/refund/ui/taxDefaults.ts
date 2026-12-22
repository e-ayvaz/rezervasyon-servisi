import { TURKEY_TIME_ZONE, resolveTimeZone } from './departureLocations.ts';
import type { FormValues } from './parseForm.ts';

/**
 * Yurt içi uçuşta KDV: 2007/13033 sayılı Karar md. 1/1-a, genel oran (10/07/2023'ten beri).
 * Yolcu taşımacılığı indirimli oran listelerinde yok. Oran değişirse yalnız burası değişir.
 */
export const DOMESTIC_VAT_PERCENT = '20';

export const isDomestic = (departureLocation: string) => resolveTimeZone(departureLocation) === TURKEY_TIME_ZONE;

/** Türkiye'den kalkışta KDV oranı önerilir; yurt dışında geçerli bir varsayılan olmadığından biletteki tutar istenir. */
export function defaultTax(departureLocation: string): Pick<FormValues, 'taxMode' | 'tax'> {
  return isDomestic(departureLocation) ? { taxMode: 'percent', tax: DOMESTIC_VAT_PERCENT } : { taxMode: 'amount', tax: '' };
}

/** Alanı değiştirir ve vergi varsayılanını günceller. Kullanıcının yazdığı vergiye dokunmaz. */
export function changeField<Field extends keyof FormValues>(form: FormValues, field: Field, value: FormValues[Field]): FormValues {
  const next = { ...form, [field]: value };
  if (field === 'taxMode') {
    // 200 TL yazılıyken yüzdeye geçmek %200 demek olmasın.
    return { ...next, tax: next.taxMode === 'percent' && isDomestic(next.departureLocation) ? DOMESTIC_VAT_PERCENT : '' };
  }
  const previousDefault = defaultTax(form.departureLocation);
  const isUntouched = form.taxMode === previousDefault.taxMode && form.tax === previousDefault.tax;
  return field === 'departureLocation' && isUntouched ? { ...next, ...defaultTax(next.departureLocation) } : next;
}
