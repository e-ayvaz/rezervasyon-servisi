import type { SelectGroup, SelectOption } from '../../../shared/ui/Select.tsx';
import type { Locale } from '../../../shared/core/locale.ts';
import type { DepartureLocation, RefundOptions } from '../refund.contract.ts';
import { MESSAGES } from './messages.ts';
import type { FormValues } from '../logic/parseForm.ts';

export const fareTypeOptions = ({ fareTypes }: RefundOptions, locale: Locale): SelectOption<FormValues['fareType']>[] =>
  fareTypes.map((fareType) => ({ value: fareType, label: MESSAGES[locale].fareTypes[fareType] }));

/** Yalnız ekrandaki giriş biçimi; API'ye her zaman tutar gider. */
export function taxModeOptions(locale: Locale): SelectOption<FormValues['taxMode']>[] {
  const { amount, percent } = MESSAGES[locale].taxModes;
  return [{ value: 'amount', label: amount }, { value: 'percent', label: percent }];
}

/** Sunucu, tarayıcının henüz adını bilmediği yeni bir para birimi gönderebilir; o zaman yalnız kodu yazılır. */
export function currencyOptions({ currencies }: RefundOptions, locale: Locale): SelectOption[] {
  const names = new Intl.DisplayNames(locale, { type: 'currency', fallback: 'none' });
  return currencies.map((code) => ({ value: code, label: [code, names.of(code)].filter(Boolean).join(' ') }));
}

export function departureLocationOptions({ departureLocations, timeZones }: RefundOptions, locale: Locale): SelectGroup[] {
  const messages = MESSAGES[locale];
  const inRegion = (region: DepartureLocation['region']) =>
    departureLocations.filter((location) => location.region === region).map(({ id, names }) => ({ value: id, label: names[locale] }));
  return [
    { label: messages.domestic, options: inRegion('domestic') },
    { label: messages.international, options: inRegion('international') },
    { label: messages.otherTimeZones, options: timeZones.map((zone) => ({ value: zone, label: zone })) },
  ];
}
