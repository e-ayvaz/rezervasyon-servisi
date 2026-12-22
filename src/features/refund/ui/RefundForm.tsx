import { useEffect, useRef } from 'react';
import { Button } from '../../../shared/ui/Button.tsx';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage.tsx';
import { RadioGroup } from '../../../shared/ui/RadioGroup.tsx';
import { SelectField } from '../../../shared/ui/SelectField.tsx';
import { TextField, TextFieldWithUnit } from '../../../shared/ui/TextField.tsx';
import type { RefundOptions } from '../refund.contract.ts';
import { resolveTimeZone } from '../logic/departureLocations.ts';
import { departureTimeHint, fareHint, taxHint } from './fieldHints.ts';
import { currencyOptions, departureLocationOptions, fareTypeOptions, taxModeOptions } from './formOptions.ts';
import { MESSAGES } from './messages.ts';
import type { FormValues } from '../logic/parseForm.ts';
import type { useRefundPreview } from './useRefundPreview.ts';

const TWO_COLUMNS = 'grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]';

type Props = Pick<ReturnType<typeof useRefundPreview>, 'form' | 'errors' | 'generalError' | 'rejectedCount' | 'isPending' | 'updateField' | 'calculate' | 'locale'> & { options: RefundOptions };

export function RefundForm({ form, errors, generalError, rejectedCount, isPending, updateField, calculate, locale, options }: Props) {
  const messages = MESSAGES[locale];
  const formElement = useRef<HTMLFormElement>(null);

  // Ekran okuyucu, odaklanan alanla birlikte hata metnini de okur.
  useEffect(() => {
    if (rejectedCount > 0) formElement.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus();
  }, [rejectedCount]);

  /** Alanı form durumuna bağlar: değeri, hatası ve değişikliği. */
  const bind = <Field extends keyof FormValues>(field: Field) => ({
    value: form[field],
    error: errors[field] && messages.fieldErrors[errors[field]],
    onChange: (value: FormValues[Field]) => updateField(field, value),
  });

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
      <RadioGroup label={messages.fareType} options={fareTypeOptions(options, locale)} value={form.fareType} onChange={(value) => updateField('fareType', value)} />
      <div className={TWO_COLUMNS}>
        <TextField label={messages.fare} hint={fareHint(form, locale)} inputMode="decimal" autoComplete="off" {...bind('fare')} />
        <TextFieldWithUnit
          label={messages.tax}
          hint={taxHint(form, options.departureLocations, locale)}
          inputMode="decimal"
          autoComplete="off"
          {...bind('tax')}
          unit={form.taxMode}
          units={taxModeOptions(locale)}
          unitLabel={messages.taxMode}
          onUnitChange={(value) => updateField('taxMode', value)}
        />
      </div>
      <SelectField label={messages.currency} options={currencyOptions(options, locale)} {...bind('currency')} />
      <div className={TWO_COLUMNS}>
        <SelectField label={messages.departureLocation} options={departureLocationOptions(options, locale)} {...bind('departureLocation')} />
        <TextField label={messages.departureTime} hint={departureTimeHint(form.departureLocal, resolveTimeZone(form.departureLocation, options.departureLocations), locale)} type="datetime-local" {...bind('departureLocal')} />
      </div>
      {generalError && <ErrorMessage>{messages.generalErrors[generalError]}</ErrorMessage>}
      <Button type="submit" disabled={isPending}>
        {isPending ? messages.calculating : messages.calculate}
      </Button>
    </form>
  );
}
