import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { InvalidInputError } from '../shared/core/errors.ts';
import type { ApiError } from '../shared/core/apiResponse.ts';
import { errorResponse } from './response.ts';

const UNREADABLE_REQUEST: ApiError = { code: 'REQUEST_INVALID', message: 'İstek okunamadı' };

/** Fastify'ın route'tan önce verdiği hatalar (ör. bozuk adres); normal hata işleyicisine uğramaz. */
export const frameworkErrorHandler =
  (now: () => Date) =>
  (error: { statusCode?: number }, request: FastifyRequest, response: FastifyReply): void => {
    void response.code(error.statusCode ?? 400).send(errorResponse(request.id, now(), UNREADABLE_REQUEST));
  };

/** Hataları ortak zarfa çevirir. Beklenmeyen hatanın ayrıntısı yalnız loga yazılır. */
export function registerErrorHandler(app: FastifyInstance, now: () => Date): void {
  app.setNotFoundHandler((request, response) =>
    response.code(404).send(errorResponse(request.id, now(), { code: 'NOT_FOUND', message: 'Böyle bir uç yok' })),
  );

  app.setErrorHandler((error: Error & { statusCode?: number; validation?: unknown[] }, request, response) => {
    if (error instanceof InvalidInputError) {
      return response.code(422).send(errorResponse(request.id, now(), { code: 'INPUT_INVALID', message: error.message, field: error.field }));
    }
    if (error.validation) {
      const first = error.validation[0] as { instancePath?: string; params?: { missingProperty?: string; additionalProperty?: string } };
      const field = first.params?.missingProperty ?? first.params?.additionalProperty ?? first.instancePath?.slice(1);
      return response.code(400).send(
        errorResponse(request.id, now(), { code: 'VALIDATION_FIELD_INVALID', message: 'Alan eksik, fazla veya geçersiz', ...(field && { field }) }),
      );
    }
    const status = error.statusCode ?? 500;
    if (status === 429) {
      return response.code(429).send(errorResponse(request.id, now(), { code: 'RATE_LIMITED', message: 'Çok fazla istek gönderildi. Bir dakika sonra yeniden deneyin.' }));
    }
    if (status < 500) return response.code(status).send(errorResponse(request.id, now(), UNREADABLE_REQUEST));
    request.log.error(error);
    return response.code(500).send(errorResponse(request.id, now(), { code: 'INTERNAL_ERROR', message: 'Beklenmeyen bir hata oluştu' }));
  });
}
