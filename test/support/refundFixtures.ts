import type { RefundOptions, RefundPreview } from '../../src/features/refund/refund.contract.ts';

export const options: RefundOptions = {
  fareTypes: ['promotional', 'full'],
  currencies: ['TRY', 'EUR'],
  departureLocations: [
    { id: 'Istanbul', timeZone: 'Europe/Istanbul', region: 'domestic', names: { en: 'Istanbul', tr: 'İstanbul' }, defaultTaxPercent: 20 },
    { id: 'London', timeZone: 'Europe/London', region: 'international', names: { en: 'London', tr: 'Londra' }, defaultTaxPercent: null },
  ],
  timeZones: ['Asia/Tokyo'],
  defaults: { fareType: 'promotional', currency: 'TRY', departureLocation: 'Istanbul' },
};

/** 1000 ücret, 200 vergi; kalkış 10 Mart 2027 10:00 İstanbul, 5 gün kala. */
export const promotional: RefundPreview = {
  currency: 'TRY', farePercent: 50, fareRefund: 500, taxRefund: 200, total: 700, remainingHours: 120,
  calculatedAt: '2027-03-05T07:00:00.000Z', validUntil: '2027-03-07T07:00:00.000Z',
  tiers: [{ minRemainingHours: 168, farePercent: 80 }, { minRemainingHours: 72, farePercent: 50 }],
};
export const onlyTaxes: RefundPreview = { ...promotional, farePercent: 0, fareRefund: 0, total: 200, remainingHours: 48, validUntil: null };
export const departed: RefundPreview = { ...onlyTaxes, remainingHours: -5 };
export const fullFare: RefundPreview = { ...promotional, farePercent: 100, fareRefund: 1000, total: 1200, remainingHours: null, validUntil: null, tiers: [] };
