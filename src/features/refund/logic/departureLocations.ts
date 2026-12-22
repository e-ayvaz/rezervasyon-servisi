import type { DepartureLocation } from '../refund.contract.ts';

const findLocation = (locationId: string, locations: readonly DepartureLocation[]) => locations.find(({ id }) => id === locationId);

/** Kalkış yerinin saat dilimi. Boş dönerse API isteği reddeder; yanlış saatle hesap yapılmaz. */
export const timeZoneOf = (locationId: string, locations: readonly DepartureLocation[]): string => findLocation(locationId, locations)?.timeZone ?? '';

/** Kalkış yeri için önerilen vergi yüzdesi; öneri yoksa null. */
export const defaultTaxPercent = (locationId: string, locations: readonly DepartureLocation[]): number | null =>
  findLocation(locationId, locations)?.defaultTaxPercent ?? null;
