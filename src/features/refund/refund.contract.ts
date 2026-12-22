import type { Locale } from '../../shared/core/locale.ts';

/** API ile arayüzün paylaştığı sözleşme. Çalışma anı doğrulaması route'taki şemadadır. */
export type RefundPreviewRequest = {
  fareType: 'full' | 'promotional';
  fare: number;
  tax: number;
  /** ISO 4217, ör. "TRY" */
  currency: string;
  /** Kalkış yerinin saati: "2027-03-10T02:30" */
  departureLocal: string;
  /** IANA saat dilimi. API'de zorunludur; eksikse Türkiye varsaymak yurt dışında yanlış kademe verir. */
  departureTimeZone: string;
};

export type RefundPreview = {
  currency: string;
  farePercent: number;
  fareRefund: number;
  taxRefund: number;
  total: number;
  remainingHours: number | null;
  calculatedAt: string;
  validUntil: string | null;
  /** Bilete uygulanan kademeler; süreye bağlı olmayan bilette boş. */
  tiers: { minRemainingHours: number; farePercent: number }[];
};

export type DepartureLocation = {
  id: string;
  /** IANA saat dilimi */
  timeZone: string;
  region: 'domestic' | 'international';
  names: Record<Locale, string>;
  /** Bu kalkış için önerilen vergi yüzdesi; öneri yoksa null. */
  defaultTaxPercent: number | null;
};

/** Formun bütün seçenekleri ve başlangıç değerleri; ekranda sabit iş verisi tutulmaz. */
export type RefundOptions = {
  fareTypes: RefundPreviewRequest['fareType'][];
  /** ISO 4217 kodları, sık kullanılanlar önce */
  currencies: string[];
  departureLocations: DepartureLocation[];
  /** Listede olmayan kalkış yerleri için */
  timeZones: string[];
  defaults: { fareType: RefundPreviewRequest['fareType']; currency: string; departureLocation: string };
};

export const REFUND_OPTIONS_PATH = '/v1/refund-options';
export const REFUND_PREVIEW_PATH = '/v1/refund-preview';
