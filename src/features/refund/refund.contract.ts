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

export const REFUND_PREVIEW_PATH = '/v1/refund-preview';
