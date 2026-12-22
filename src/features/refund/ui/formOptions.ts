import type { SelectOption } from '../../../shared/ui/Select.tsx';
import type { Locale } from '../../../shared/core/locale.ts';
import type { RefundOptions } from '../refund.contract.ts';
import { MESSAGES } from './messages.ts';
import type { FormValues } from '../logic/parseForm.ts';

export const fareTypeOptions = ({ fareTypes }: RefundOptions, locale: Locale): SelectOption<FormValues['fareType']>[] =>
  fareTypes.map((fareType) => ({ value: fareType, label: MESSAGES[locale].fareTypes[fareType] }));

/** Yalnız ekrandaki giriş biçimi; API'ye her zaman tutar gider. */
export function taxModeOptions(locale: Locale): SelectOption<FormValues['taxMode']>[] {
  const { amount, percent } = MESSAGES[locale].taxModes;
  return [{ value: 'amount', label: amount }, { value: 'percent', label: percent }];
}

export const departureLocationOptions = ({ departureLocations }: RefundOptions, locale: Locale): SelectOption[] =>
  departureLocations.map(({ id, names }) => ({ value: id, label: names[locale] }));
