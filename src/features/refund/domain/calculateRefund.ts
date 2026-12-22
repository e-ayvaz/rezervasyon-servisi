import { InvalidInputError } from '../../../shared/core/errors.ts';
import { calculateTotal } from '../../../shared/core/amount.ts';
import { localToInstant } from '../../../shared/core/time.ts';
import type { Ticket } from './ticket.types.ts';
import { PROMOTIONAL_REFUND_TIERS, DEFAULT_TIME_ZONE } from './refundRules.ts';

const HOUR_MS = 36e5;

export type RefundCalculation = {
  farePercent: number;
  fareRefund: number;
  taxRefund: number;
  total: number;
  /** Kalan süre tutarı etkilemiyorsa (tam ücretli bilet) null. */
  remainingHours: number | null;
  /** Bu tutarın geçerli olduğu son an, dahil. Tutar artık düşmeyecekse null. */
  validUntil: Date | null;
};

const FIELD_LABELS = { fare: 'ücret', tax: 'vergi' };

function validateTicket(ticket: Ticket): void {
  if (ticket.fareType !== 'full' && ticket.fareType !== 'promotional') throw new InvalidInputError('fareType', `Bilinmeyen bilet türü: "${ticket.fareType}"`);
  for (const field of ['fare', 'tax'] as const) {
    if (!Number.isFinite(ticket[field]) || ticket[field] < 0) throw new InvalidInputError(field, `Geçersiz ${FIELD_LABELS[field]}: ${ticket[field]}`);
  }
}

const departureInstant = ({ departureLocal, departureTimeZone = DEFAULT_TIME_ZONE }: Ticket) =>
  localToInstant(departureLocal, departureTimeZone);

/** Kalkışa kalan saat; kalkıştan sonra negatiftir. Sunucunun saat diliminden etkilenmez. */
export function remainingHours(ticket: Ticket, now: Date): number {
  if (Number.isNaN(now.getTime())) throw new RangeError('Geçersiz iade zamanı');
  return (departureInstant(ticket) - now.getTime()) / HOUR_MS;
}

const breakdown = (ticket: Ticket, farePercent: number) => ({
  farePercent,
  fareRefund: calculateTotal(ticket.fare, farePercent, 0),
  taxRefund: ticket.tax,
  total: calculateTotal(ticket.fare, farePercent, ticket.tax),
});

/** İadenin kırılımı, biletin para biriminde ve yuvarlanmadan. `now`: iade talebinin alındığı an. */
export function calculateRefund(ticket: Ticket, now: Date): RefundCalculation {
  validateTicket(ticket);
  if (ticket.fareType === 'full') return { ...breakdown(ticket, 100), remainingHours: null, validUntil: null };
  const remaining = remainingHours(ticket, now);
  const tier = PROMOTIONAL_REFUND_TIERS.find(({ minRemainingHours }) => remaining >= minRemainingHours);
  return {
    ...breakdown(ticket, tier?.farePercent ?? 0),
    remainingHours: remaining,
    validUntil: tier ? new Date(departureInstant(ticket) - tier.minRemainingHours * HOUR_MS) : null,
  };
}
