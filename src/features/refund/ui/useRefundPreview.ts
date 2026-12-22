import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../../shared/ui/LocaleProvider.tsx';
import type { Locale } from '../../../shared/core/locale.ts';
import type { RefundOptions, RefundPreview } from '../refund.contract.ts';
import { fetchRefundPreview } from './refund.api.ts';
import { toErrorKeys } from '../logic/errorKeys.ts';
import type { GeneralErrorKey } from '../logic/errorKeys.ts';
import { convertAmount, parseForm } from '../logic/parseForm.ts';
import type { FormValues, FormErrors } from '../logic/parseForm.ts';
import { isExpired } from '../logic/isExpired.ts';
import { timeZoneOf } from '../logic/departureLocations.ts';
import { changeField, initialValues } from '../logic/formDefaults.ts';

export type CalculatedRefund = { preview: RefundPreview; timeZone: string };

export function useRefundPreview(options: RefundOptions) {
  const { departureLocations } = options;
  const { locale, setLocale } = useLocale();
  const [form, setForm] = useState(() => initialValues(options, locale, Date.now()));
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<GeneralErrorKey | null>(null);
  const [result, setResult] = useState<CalculatedRefund | null>(null);
  const [isPending, setIsPending] = useState(false);
  /** Hatalı alanla biten her hesaplamada artar; form buna göre ilk hatalı alana odaklanır. */
  const [rejectedCount, setRejectedCount] = useState(0);
  const latestRequest = useRef(0);

  // Süre dolunca tutar düşer. Aralıklı kontrol, bilgisayar uyuyup uyandığında da çalışır.
  useEffect(() => {
    if (!result) return;
    const receivedAt = Date.now();
    const timer = setInterval(() => {
      if (!isExpired(result.preview, Date.now() - receivedAt)) return;
      setResult(null);
      setGeneralError('expired');
    }, 1000);
    return () => clearInterval(timer);
  }, [result]);

  function rejectFields(fields: FormErrors) {
    setErrors(fields);
    setRejectedCount((count) => count + 1);
  }

  /** Form değişince eski sonuç silinir: ekrandaki tutar her zaman ekrandaki bilete aittir. */
  function updateField<Field extends keyof FormValues>(field: Field, value: FormValues[Field]) {
    latestRequest.current++;
    setForm((current) => changeField(current, field, value, departureLocations, locale));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...((field === 'taxMode' || field === 'departureLocation') && { tax: undefined }),
      // "Bu saat yok" hatası tarihe de bağlıdır.
      ...(field.startsWith('departure') && { departureTime: undefined }),
    }));
    setGeneralError(null);
    setResult(null);
    setIsPending(false);
  }

  /** Tutarların değeri değişmez, yalnız yazımı değişir; bu yüzden sonuç ekranda kalır. */
  function changeLocale(next: Locale) {
    setForm((current) => ({ ...current, price: convertAmount(current.price, locale, next), tax: convertAmount(current.tax, locale, next) }));
    setLocale(next);
  }

  async function calculate() {
    setGeneralError(null);
    setResult(null);
    const parsed = parseForm(form, departureLocations, locale);
    if ('errors' in parsed) return rejectFields(parsed.errors);
    setErrors({});
    setIsPending(true);
    const requestNo = ++latestRequest.current;
    const response = await fetchRefundPreview(parsed.request);
    if (requestNo !== latestRequest.current) return;
    setIsPending(false);
    if ('data' in response) return setResult({ preview: response.data, timeZone: timeZoneOf(form.departureLocation, departureLocations) });
    const keys = toErrorKeys(response.error);
    if ('fields' in keys) rejectFields(keys.fields);
    else setGeneralError(keys.general);
  }

  return { form, errors, generalError, rejectedCount, result, isPending, updateField, calculate, locale, changeLocale };
}
