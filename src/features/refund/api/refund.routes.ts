import type { FastifyInstance } from 'fastify';
import { successResponse } from '../../../platform/response.ts';
import { InvalidInputError } from '../../../shared/core/errors.ts';
import { localToInstant } from '../../../shared/core/time.ts';
import { calculateRefund } from '../domain/calculateRefund.ts';
import { PROMOTIONAL_REFUND_TIERS } from '../domain/refundRules.ts';
import { REFUND_OPTIONS_PATH, REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundPreviewRequest, RefundPreview } from '../refund.contract.ts';
import { REFUND_OPTIONS } from './refundOptions.ts';

const CURRENCIES = new Set(Intl.supportedValuesOf('currency'));

/** Gerçek hiçbir bilette aşılmaz; üstünde `number` kuruşları kaybeder, toplam sonsuza taşabilir. */
const MAX_AMOUNT = 1e12;

const bodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['fareType', 'fare', 'tax', 'currency', 'departureLocal', 'departureTimeZone'],
  properties: {
    fareType: { type: 'string', enum: REFUND_OPTIONS.fareTypes },
    fare: { type: 'number', minimum: 0, maximum: MAX_AMOUNT },
    tax: { type: 'number', minimum: 0, maximum: MAX_AMOUNT },
    currency: { type: 'string', maxLength: 3 },
    departureLocal: { type: 'string', maxLength: 19 },
    departureTimeZone: { type: 'string', minLength: 1, maxLength: 64 },
  },
};

export function refundRoutes(app: FastifyInstance, { now }: { now: () => Date }): void {
  app.get(REFUND_OPTIONS_PATH, async (request) => successResponse(request.id, now(), REFUND_OPTIONS));

  app.post<{ Body: RefundPreviewRequest }>(REFUND_PREVIEW_PATH, { schema: { body: bodySchema } }, async (request) => {
    const { currency, ...ticket } = request.body;
    if (!CURRENCIES.has(currency)) throw new InvalidInputError('currency', `Bilinmeyen para birimi: "${currency}"`);
    // Tam ücretli bilette kalkış anı tutarı etkilemez, ama bozuk veri yine de reddedilir.
    localToInstant(ticket.departureLocal, ticket.departureTimeZone);
    const instant = now();
    const { validUntil, ...calculation } = calculateRefund(ticket, instant);
    const preview: RefundPreview = {
      currency,
      ...calculation,
      calculatedAt: instant.toISOString(),
      validUntil: validUntil?.toISOString() ?? null,
      tiers: ticket.fareType === 'promotional' ? [...PROMOTIONAL_REFUND_TIERS] : [],
    };
    return successResponse(request.id, instant, preview);
  });
}
