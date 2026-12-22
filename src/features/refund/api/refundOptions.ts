import { DEFAULT_TIME_ZONE } from '../domain/refundRules.ts';
import type { DepartureLocation, RefundOptions } from '../refund.contract.ts';

/**
 * Yurt içi uçuşta KDV: 2007/13033 sayılı Karar md. 1/1-a, genel oran (10/07/2023'ten beri).
 * Yolcu taşımacılığı indirimli oran listelerinde yok. Oran değişirse yalnız burası değişir.
 */
const DOMESTIC_VAT_PERCENT = 20;

const domestic = (en: string, tr = en): DepartureLocation => ({
  id: en, timeZone: DEFAULT_TIME_ZONE, region: 'domestic', names: { en, tr }, defaultTaxPercent: DOMESTIC_VAT_PERCENT,
});
/** Yurt dışında geçerli bir varsayılan vergi yok; biletteki tutar istenir. */
const international = (timeZone: string, en: string, tr = en): DepartureLocation => ({
  id: en, timeZone, region: 'international', names: { en, tr }, defaultTaxPercent: null,
});

const COMMON_CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];

/** Formun seçenekleri. Veritabanı veya başka bir servis bağlanınca yalnız bu dosya değişir, ekran değişmez. */
export const REFUND_OPTIONS: RefundOptions = {
  fareTypes: ['promotional', 'full'],
  currencies: [...COMMON_CURRENCIES, ...Intl.supportedValuesOf('currency').filter((code) => !COMMON_CURRENCIES.includes(code))],
  departureLocations: [
    domestic('Istanbul', 'İstanbul'),
    domestic('Ankara'),
    domestic('Izmir', 'İzmir'),
    domestic('Antalya'),
    domestic('Adana'),
    domestic('Trabzon'),
    international('Europe/Amsterdam', 'Amsterdam'),
    international('Asia/Baku', 'Baku', 'Bakü'),
    international('Europe/Berlin', 'Berlin'),
    international('Asia/Dubai', 'Dubai'),
    international('Europe/London', 'London', 'Londra'),
    international('America/New_York', 'New York'),
    international('Europe/Paris', 'Paris'),
    international('Asia/Tokyo', 'Tokyo'),
  ],
  timeZones: Intl.supportedValuesOf('timeZone'),
  defaults: { fareType: 'promotional', currency: 'TRY', departureLocation: 'Istanbul' },
};
