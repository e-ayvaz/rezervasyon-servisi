import { createHash, timingSafeEqual } from 'node:crypto';
import type { onRequestAsyncHookHandler } from 'fastify';
import { errorResponse } from './response.ts';

const hash = (text: string) => createHash('sha256').update(text).digest();

/** `Authorization: Bearer <token>` ister. Karşılaştırma sabit sürelidir; yanıt süresi anahtar hakkında ipucu vermez. */
export function requireToken(apiToken: string, now: () => Date): onRequestAsyncHookHandler {
  const expected = hash(apiToken);
  return async (request, response) => {
    // Şema adı büyük/küçük harfe duyarsızdır (RFC 9110), anahtar duyarlıdır.
    const token = /^Bearer +(.+)$/i.exec(request.headers.authorization ?? '')?.[1] ?? '';
    if (timingSafeEqual(hash(token), expected)) return;
    return response
      .code(401)
      .header('www-authenticate', 'Bearer')
      .send(errorResponse(request.id, now(), { code: 'AUTH_INVALID_TOKEN', message: 'Bu işlem için yetkiniz doğrulanamadı.' }));
  };
}
