import type { Ticket } from './features/refund/domain/ticket.types.ts';
import { calculateRefund, remainingHours } from './features/refund/domain/calculateRefund.ts';
import { InvalidInputError } from './shared/core/errors.ts';

/**
 * Uyum katmanı: teslim alınan modülün dış arayüzü (`iadeBedeli`, `kalanSaat`, `Bilet`) aynen korunur.
 * Projede kod adları İngilizcedir; Türkçe adlar yalnız bu dosyada kalır ve burada çevrilir.
 */
export type Bilet = {
  tur: 'tam' | 'kampanyali';
  ucret: number;
  vergi: number;
  kalkisYerel: string;
  kalkisSaatDilimi?: string;
};

const FARE_TYPES: Record<string, Ticket['fareType']> = { tam: 'full', kampanyali: 'promotional' };

function toTicket(bilet: Bilet): Ticket {
  const fareType = Object.hasOwn(FARE_TYPES, bilet.tur) ? FARE_TYPES[bilet.tur] : undefined;
  if (!fareType) throw new InvalidInputError('tur', `Bilinmeyen bilet türü: "${bilet.tur}"`);
  return {
    fareType,
    fare: bilet.ucret,
    tax: bilet.vergi,
    departureLocal: bilet.kalkisYerel,
    ...(bilet.kalkisSaatDilimi !== undefined && { departureTimeZone: bilet.kalkisSaatDilimi }),
  };
}

/** İade edilecek toplam tutar. */
export function iadeBedeli(bilet: Bilet, simdi: Date): number {
  return calculateRefund(toTicket(bilet), simdi).total;
}

/** Kalkışa kalan saat; kalkıştan sonra negatiftir. */
export function kalanSaat(bilet: Bilet, simdi: Date): number {
  return remainingHours(toTicket(bilet), simdi);
}
