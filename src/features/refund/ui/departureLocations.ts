import type { Locale } from '../../../shared/core/locale.ts';

export type DepartureLocation = { id: string; timeZone: string; names: Record<Locale, string> };

export const TURKEY_TIME_ZONE = 'Europe/Istanbul';

const location = (timeZone: string, en: string, tr = en): DepartureLocation => ({ id: en, timeZone, names: { en, tr } });

/** Sık kullanılan yerler için kısayol. Listede olmayan kalkışlar saat dilimiyle seçilir. */
export const DOMESTIC: readonly DepartureLocation[] = [
  location(TURKEY_TIME_ZONE, 'Istanbul', 'İstanbul'),
  location(TURKEY_TIME_ZONE, 'Ankara'),
  location(TURKEY_TIME_ZONE, 'Izmir', 'İzmir'),
  location(TURKEY_TIME_ZONE, 'Antalya'),
  location(TURKEY_TIME_ZONE, 'Adana'),
  location(TURKEY_TIME_ZONE, 'Trabzon'),
];

export const INTERNATIONAL: readonly DepartureLocation[] = [
  location('Europe/Amsterdam', 'Amsterdam'),
  location('Asia/Baku', 'Baku', 'Bakü'),
  location('Europe/Berlin', 'Berlin'),
  location('Asia/Dubai', 'Dubai'),
  location('Europe/London', 'London', 'Londra'),
  location('America/New_York', 'New York'),
  location('Europe/Paris', 'Paris'),
  location('Asia/Tokyo', 'Tokyo'),
];

/** Listedeki yeri saat dilimine çevirir; değer zaten bir saat dilimiyse aynen döner. */
export function resolveTimeZone(selection: string): string {
  return [...DOMESTIC, ...INTERNATIONAL].find(({ id }) => id === selection)?.timeZone ?? selection;
}
