import type { DepartureLocation } from '../refund.contract.ts';

/** Seçim, listedeki bir yerin kimliği veya doğrudan bir saat dilimidir. */
const findLocation = (selection: string, locations: readonly DepartureLocation[]) =>
  locations.find(({ id, timeZone }) => id === selection || timeZone === selection);

export const resolveTimeZone = (selection: string, locations: readonly DepartureLocation[]): string =>
  findLocation(selection, locations)?.timeZone ?? selection;

/** Kalkış yeri için önerilen vergi yüzdesi; öneri yoksa null. */
export const defaultTaxPercent = (selection: string, locations: readonly DepartureLocation[]): number | null =>
  findLocation(selection, locations)?.defaultTaxPercent ?? null;
