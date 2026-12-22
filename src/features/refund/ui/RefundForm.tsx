import { useEffect, useRef } from 'react';
import { Button } from '../../../shared/ui/Button.tsx';
import { FormField } from '../../../shared/ui/FormField.tsx';
import { fareHint, taxHint } from './fieldHints.ts';
import { departureTimeHint } from './format.ts';
import { MESSAGES } from './messages.ts';
import type { FormValues } from './parseForm.ts';
import { INTERNATIONAL, DOMESTIC, resolveTimeZone } from './departureLocations.ts';
import type { useRefundPreview } from './useRefundPreview.ts';

const COMMON_CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];
const CURRENCIES = [...COMMON_CURRENCIES, ...Intl.supportedValuesOf('currency').filter((code) => !COMMON_CURRENCIES.includes(code))];
const TIME_ZONES = Intl.supportedValuesOf('timeZone');
const FARE_TYPES = ['promotional', 'full'] as const;

type Props = Pick<ReturnType<typeof useRefundPreview>, 'form' | 'errors' | 'generalError' | 'rejectedCount' | 'isPending' | 'updateField' | 'calculate' | 'locale'>;

export function RefundForm({ form, errors, generalError, rejectedCount, isPending, updateField, calculate, locale }: Props) {
  const messages = MESSAGES[locale];
  const currencyNames = new Intl.DisplayNames(locale, { type: 'currency' });
  const errorText = (field: keyof FormValues) => errors[field] && messages.fieldErrors[errors[field]];
  const formElement = useRef<HTMLFormElement>(null);

  // Ekran okuyucu, odaklanan alanla birlikte hata metnini de okur.
  useEffect(() => {
    if (rejectedCount > 0) formElement.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
  }, [rejectedCount]);

  return (
    <form
      ref={formElement}
      noValidate
      className="mt-8 space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void calculate();
      }}
    >
      <fieldset>
        <legend className="font-semibold">{messages.fareType}</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-3">
          {FARE_TYPES.map((value) => (
            <label
              key={value}
              className="flex h-12 cursor-pointer items-center gap-2.5 rounded-md border border-field bg-white px-3 text-lg outline-primary hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:font-semibold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2"
            >
              <input
                type="radio"
                name="fareType"
                className="size-4 appearance-none rounded-full border-2 border-muted outline-none checked:border-5 checked:border-white"
                checked={form.fareType === value}
                onChange={() => updateField('fareType', value)}
              />
              {messages.fareTypes[value]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <FormField label={messages.fare} hint={fareHint(form, locale)} error={errorText('fare')}>
          {(field) => <input {...field} inputMode="decimal" autoComplete="off" value={form.fare} onChange={(event) => updateField('fare', event.target.value)} />}
        </FormField>
        <FormField label={messages.tax} hint={taxHint(form, locale)} error={errorText('tax')}>
          {(field) => (
            <div className="flex gap-2">
              <input {...field} inputMode="decimal" autoComplete="off" value={form.tax} onChange={(event) => updateField('tax', event.target.value)} />
              <select
                className={`${field.className} max-w-28 pr-8`}
                aria-label={messages.taxMode}
                value={form.taxMode}
                onChange={(event) => updateField('taxMode', event.target.value as FormValues['taxMode'])}
              >
                <option value="amount">{messages.taxModes.amount}</option>
                <option value="percent">{messages.taxModes.percent}</option>
              </select>
            </div>
          )}
        </FormField>
      </div>

      <FormField label={messages.currency} error={errorText('currency')}>
        {(field) => (
          <select {...field} className={`${field.className} pr-9`} value={form.currency} onChange={(event) => updateField('currency', event.target.value)}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code} {currencyNames.of(code)}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <FormField label={messages.departureLocation} error={errorText('departureLocation')}>
          {(field) => (
            <select {...field} className={`${field.className} pr-9`} value={form.departureLocation} onChange={(event) => updateField('departureLocation', event.target.value)}>
              <optgroup label={messages.domestic}>{DOMESTIC.map(({ id, names }) => <option key={id} value={id}>{names[locale]}</option>)}</optgroup>
              <optgroup label={messages.international}>{INTERNATIONAL.map(({ id, names }) => <option key={id} value={id}>{names[locale]}</option>)}</optgroup>
              <optgroup label={messages.otherTimeZones}>{TIME_ZONES.map((zone) => <option key={zone}>{zone}</option>)}</optgroup>
            </select>
          )}
        </FormField>
        <FormField label={messages.departureTime} hint={departureTimeHint(form.departureLocal, resolveTimeZone(form.departureLocation), locale)} error={errorText('departureLocal')}>
          {(field) => <input {...field} type="datetime-local" value={form.departureLocal} onChange={(event) => updateField('departureLocal', event.target.value)} />}
        </FormField>
      </div>

      {generalError && (
        <p role="alert" className="rounded-md border-2 border-danger bg-white p-4 font-semibold text-danger">
          {messages.generalErrors[generalError]}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? messages.calculating : messages.calculate}
      </Button>
    </form>
  );
}
