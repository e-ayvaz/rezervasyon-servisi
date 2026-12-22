import type { ApiError, ErrorCode } from '../../../shared/core/apiResponse.ts';
import type { FieldErrorKey, GeneralErrorKey } from './messages.ts';
import type { FormErrors, FormValues } from './parseForm.ts';

const FORM_FIELDS: Record<string, keyof FormValues> = {
  fareType: 'fareType', fare: 'fare', tax: 'tax', currency: 'currency', departureLocal: 'departureLocal', departureTimeZone: 'departureLocation',
};
const FIELD_ERRORS: Partial<Record<keyof FormValues, FieldErrorKey>> = { departureLocal: 'departureInvalid' };
const GENERAL_ERRORS: Partial<Record<ErrorCode, GeneralErrorKey>> = {
  CONNECTION_ERROR: 'connection', RATE_LIMITED: 'rateLimited', AUTH_INVALID_TOKEN: 'unauthorized',
};

/** API hatasını ekran mesajının anahtarına çevirir. Metin API'den alınmaz; böylece seçili dilde gösterilir. */
export function toErrorKeys({ code, field }: ApiError): { fields: FormErrors } | { general: GeneralErrorKey } {
  const formField = field && Object.hasOwn(FORM_FIELDS, field) ? FORM_FIELDS[field] : undefined;
  if (formField) return { fields: { [formField]: FIELD_ERRORS[formField] ?? 'invalid' } };
  return { general: (Object.hasOwn(GENERAL_ERRORS, code) && GENERAL_ERRORS[code]) || 'unexpected' };
}
