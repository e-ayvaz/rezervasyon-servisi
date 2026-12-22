import { randomUUID } from 'node:crypto';
import rateLimit from '@fastify/rate-limit';
import Fastify from 'fastify';
import type { FastifyInstance, FastifyServerOptions } from 'fastify';
import { refundRoutes } from '../features/refund/api/refund.routes.ts';
import { requireToken } from '../platform/auth.ts';
import { frameworkErrorHandler, registerErrorHandler } from '../platform/errorHandler.ts';

export type Dependencies = { apiToken: string; rateLimitPerMinute?: number; requestTimeoutMs?: number; now?: () => Date; generateId?: () => string; log?: FastifyServerOptions['logger'] };

/** Parçaları bağlayan tek yer. Saat ve kimlik dışarıdan verilebilir; testler bunları sabitler. */
export function buildApp({ apiToken, rateLimitPerMinute = 60, requestTimeoutMs = 10_000, now = () => new Date(), generateId = randomUUID, log = false }: Dependencies): FastifyInstance {
  const app = Fastify({
    logger: log,
    genReqId: generateId,
    bodyLimit: 4 * 1024,
    // İsteğini yavaş gönderen istemci bağlantıyı sonsuza kadar açık tutamasın.
    requestTimeout: requestTimeoutMs,
    // Başlık sınırı istek sınırından büyükse Node istek sınırını hiç uygulamaz (varsayılanı 60 saniye).
    http: { headersTimeout: requestTimeoutMs / 2, connectionsCheckingInterval: 1000 },
    frameworkErrors: frameworkErrorHandler(now),
    // Fastify varsayılanı "1000" metnini sayıya çevirir ve fazla alanı sessizce siler; tutarlarda ikisi de istenmez.
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  });
  // İade tutarı zamana bağlıdır; hiçbir ara katman yanıtı saklamamalı.
  app.addHook('onSend', async (_request, response) => {
    response.header('cache-control', 'no-store').header('x-content-type-options', 'nosniff');
  });
  registerErrorHandler(app, now);
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(rateLimit, { global: false });
  // Buraya eklenen her uç korunur. Sınır kimlikten önce gelir: yanlış anahtar denemeleri de sayılır.
  app.register(async (api) => {
    api.addHook('onRequest', api.rateLimit({ max: rateLimitPerMinute, timeWindow: '1 minute' }));
    api.addHook('onRequest', requireToken(apiToken, now));
    refundRoutes(api, { now });
  });
  return app;
}
