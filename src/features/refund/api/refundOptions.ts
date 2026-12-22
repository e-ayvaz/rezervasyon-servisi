import { DEFAULT_TIME_ZONE } from '../domain/refundRules.ts';
import type { DepartureLocation, RefundOptions } from '../refund.contract.ts';

/**
 * Yurt içi uçuşta KDV: 2007/13033 sayılı Karar md. 1/1-a, genel oran (10/07/2023'ten beri).
 * Yolcu taşımacılığı indirimli oran listelerinde yok. Oran değişirse yalnız burası değişir.
 */
const DOMESTIC_VAT_PERCENT = 20;

const domestic = (en: string, tr = en): DepartureLocation => ({
  id: en, timeZone: DEFAULT_TIME_ZONE, names: { en, tr }, defaultTaxPercent: DOMESTIC_VAT_PERCENT,
});

/** Formun seçenekleri. Veritabanı veya başka bir servis bağlanınca yalnız bu dosya değişir, ekran değişmez. */
export const REFUND_OPTIONS: RefundOptions = {
  fareTypes: ['promotional', 'full'],
  departureLocations: [
    domestic('Istanbul', 'İstanbul'),
    domestic('Ankara'),
    domestic('Izmir', 'İzmir'),
    domestic('Antalya'),
    domestic('Adana'),
    domestic('Trabzon'),
  ],
  defaults: { fareType: 'promotional', currency: 'TRY', departureLocation: 'Istanbul' },
};
