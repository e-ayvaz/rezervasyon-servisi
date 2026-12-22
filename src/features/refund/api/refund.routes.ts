import type { FastifyInstance } from 'fastify';
import { successResponse } from '../../../platform/response.ts';
import { InvalidInputError } from '../../../shared/core/errors.ts';
import { calculateRefund } from '../domain/calculateRefund.ts';
import { PROMOTIONAL_REFUND_TIERS } from '../domain/refundRules.ts';
import { REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundPreviewRequest, RefundPreview } from '../refund.contract.ts';

const CURRENCIES = new Set(Intl.supportedValuesOf('currency'));

const bodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['fareType', 'fare', 'tax', 'currency', 'departureLocal', 'departureTimeZone'],
  properties: {
    fareType: { type: 'string', enum: ['full', 'promotional'] },
    fare: { type: 'number', minimum: 0 },
    tax: { type: 'number', minimum: 0 },
    currency: { type: 'string', maxLength: 3 },
    departureLocal: { type: 'string', maxLength: 19 },
    departureTimeZone: { type: 'string', minLength: 1, maxLength: 64 },
  },
};

export function refundRoutes(app: FastifyInstance, { now }: { now: () => Date }): void {
  app.post<{ Body: RefundPreviewRequest }>(REFUND_PREVIEW_PATH, { schema: { body: bodySchema } }, async (request) => {
    const { currency, ...ticket } = request.body;
    if (!CURRENCIES.has(currency)) throw new InvalidInputError('currency', `Bilinmeyen para birimi: "${currency}"`);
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
