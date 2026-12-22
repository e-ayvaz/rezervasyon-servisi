import type { SelectGroup, SelectOption } from '../../../shared/ui/Select.tsx';
import type { Locale } from '../../../shared/core/locale.ts';
import { DOMESTIC, INTERNATIONAL } from './departureLocations.ts';
import type { DepartureLocation } from './departureLocations.ts';
import { MESSAGES } from './messages.ts';
import type { FormValues } from './parseForm.ts';

const COMMON_CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];
const CURRENCIES = [...COMMON_CURRENCIES, ...Intl.supportedValuesOf('currency').filter((code) => !COMMON_CURRENCIES.includes(code))];
const TIME_ZONES = Intl.supportedValuesOf('timeZone').map((zone) => ({ value: zone, label: zone }));

export function fareTypeOptions(locale: Locale): SelectOption<FormValues['fareType']>[] {
  const { promotional, full } = MESSAGES[locale].fareTypes;
  return [{ value: 'promotional', label: promotional }, { value: 'full', label: full }];
}

export function taxModeOptions(locale: Locale): SelectOption<FormValues['taxMode']>[] {
  const { amount, percent } = MESSAGES[locale].taxModes;
  return [{ value: 'amount', label: amount }, { value: 'percent', label: percent }];
}

export function currencyOptions(locale: Locale): SelectOption[] {
  const names = new Intl.DisplayNames(locale, { type: 'currency' });
  return CURRENCIES.map((code) => ({ value: code, label: `${code} ${names.of(code)}` }));
}

export function departureLocationOptions(locale: Locale): SelectGroup[] {
  const messages = MESSAGES[locale];
  const toOptions = (locations: readonly DepartureLocation[]) => locations.map(({ id, names }) => ({ value: id, label: names[locale] }));
  return [
    { label: messages.domestic, options: toOptions(DOMESTIC) },
    { label: messages.international, options: toOptions(INTERNATIONAL) },
    { label: messages.otherTimeZones, options: TIME_ZONES },
  ];
}
