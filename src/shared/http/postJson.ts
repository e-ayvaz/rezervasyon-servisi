import type { ApiError, ApiResponse } from '../core/apiResponse.ts';

const TIMEOUT_MS = 10_000;

/** Ortak zarfla yanıt veren her uca istek gönderir. Hata fırlatmaz: bağlantı sorunu da `error` olarak döner. */
export async function postJson<T>(path: string, body: unknown): Promise<{ data: T } | { error: ApiError }> {
  try {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const { data, error } = (await response.json()) as ApiResponse<T>;
    if (data) return { data };
    if (error) return { error };
  } catch {
    // Ağ hatası, zaman aşımı veya JSON olmayan yanıt: aşağıdaki ortak hata döner.
  }
  return { error: { code: 'CONNECTION_ERROR', message: 'Service unreachable' } };
}
