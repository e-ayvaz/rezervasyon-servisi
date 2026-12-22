import { useRef, useState } from 'react';
import { useLocale } from '../../../shared/ui/LocaleProvider.tsx';
import type { Locale } from '../../../shared/ui/locale.ts';
import type { RefundPreview } from '../refund.contract.ts';
import { fetchRefundPreview } from './refund.api.ts';
import { toErrorKeys } from './errorKeys.ts';
import type { GeneralErrorKey } from './messages.ts';
import { convertAmount, parseForm } from './parseForm.ts';
import type { FormValues, FormErrors } from './parseForm.ts';
import { changeField, defaultTax } from './taxDefaults.ts';
import { resolveTimeZone } from './departureLocations.ts';

const INITIAL_VALUES: FormValues = { fareType: 'promotional', fare: '', ...defaultTax('Istanbul'), currency: 'TRY', departureLocation: 'Istanbul', departureLocal: '' };

export type CalculatedRefund = { preview: RefundPreview; timeZone: string };

export function useRefundPreview() {
  const { locale, setLocale } = useLocale();
  const [form, setForm] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<GeneralErrorKey | null>(null);
  const [result, setResult] = useState<CalculatedRefund | null>(null);
  const [isPending, setIsPending] = useState(false);
  const latestRequest = useRef(0);

  /** Form değişince eski sonuç silinir: ekrandaki tutar her zaman ekrandaki bilete aittir. */
  function updateField<Field extends keyof FormValues>(field: Field, value: FormValues[Field]) {
    latestRequest.current++;
    setForm((current) => changeField(current, field, value));
    setErrors((current) => ({ ...current, [field]: undefined, ...((field === 'taxMode' || field === 'departureLocation') && { tax: undefined }) }));
    setGeneralError(null);
    setResult(null);
    setIsPending(false);
  }

  /** Tutarların değeri değişmez, yalnız yazımı değişir; bu yüzden sonuç ekranda kalır. */
  function changeLocale(next: Locale) {
    setForm((current) => ({ ...current, fare: convertAmount(current.fare, locale, next), tax: convertAmount(current.tax, locale, next) }));
    setLocale(next);
  }

  async function calculate() {
    setGeneralError(null);
    setResult(null);
    const parsed = parseForm(form, locale);
    if ('errors' in parsed) return setErrors(parsed.errors);
    setErrors({});
    setIsPending(true);
    const requestNo = ++latestRequest.current;
    const response = await fetchRefundPreview(parsed.request);
    if (requestNo !== latestRequest.current) return;
    setIsPending(false);
    if ('preview' in response) return setResult({ preview: response.preview, timeZone: resolveTimeZone(form.departureLocation) });
    const keys = toErrorKeys(response.error);
    if ('fields' in keys) setErrors(keys.fields);
    else setGeneralError(keys.general);
  }

  return { form, errors, generalError, result, isPending, updateField, calculate, locale, changeLocale };
}
