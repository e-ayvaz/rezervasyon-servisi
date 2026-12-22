import type { ApiError, ApiResponse } from '../core/apiResponse.ts';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ApiResult<T> = { data: T } | { error: ApiError };

const TIMEOUT_MS = 10_000;

/** Ortak zarfla yanıt veren her uca istek gönderir. Hata fırlatmaz: bağlantı sorunu da `error` olarak döner. */
async function request<T>(method: Method, path: string, body?: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(path, {
      method,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body !== undefined && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const { success, data, error } = (await response.json()) as ApiResponse<T>;
    // Silme gibi işlemlerde başarılı yanıtın verisi null olabilir.
    if (success) return { data: data as T };
    if (error) return { error };
  } catch {
    // Ağ hatası, zaman aşımı veya JSON olmayan yanıt: aşağıdaki ortak hata döner.
  }
  return { error: { code: 'CONNECTION_ERROR', message: 'Service unreachable' } };
}

export const apiClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: <T = null>(path: string) => request<T>('DELETE', path),
};
