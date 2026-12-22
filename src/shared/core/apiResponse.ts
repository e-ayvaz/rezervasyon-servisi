/** Bütün servislerin ortak hata kodları. Hangi servise ait olduğu yazılmaz; hatalı alanı `field` söyler. */
export type ErrorCode =
  | 'VALIDATION_FIELD_INVALID' // 400: alan eksik, fazla veya yanlış tipte
  | 'REQUEST_INVALID' // 4xx: istek okunamadı
  | 'AUTH_INVALID_TOKEN' // 401
  | 'NOT_FOUND' // 404
  | 'INPUT_INVALID' // 422: biçimi doğru, değeri kurala uymuyor
  | 'RATE_LIMITED' // 429
  | 'INTERNAL_ERROR' // 500
  | 'CONNECTION_ERROR'; // Yanıt alınamadı; API değil, istemci üretir

/** `/v1` uçlarının ve bütün hataların ortak yanıt zarfı. `/health` zarf kullanmaz. */
export type ApiError = { code: ErrorCode; message: string; field?: string };

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  meta: { requestId: string; timestamp: string };
};
