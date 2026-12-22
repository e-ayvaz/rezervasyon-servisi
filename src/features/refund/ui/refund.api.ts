import type { ApiError, ApiResponse } from '../../../shared/core/apiResponse.ts';
import { REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundPreviewRequest, RefundPreview } from '../refund.contract.ts';

export type RefundPreviewResult = { preview: RefundPreview } | { error: ApiError };

export async function fetchRefundPreview(request: RefundPreviewRequest): Promise<RefundPreviewResult> {
  try {
    const response = await fetch(REFUND_PREVIEW_PATH, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(10_000),
    });
    const { data, error } = (await response.json()) as ApiResponse<RefundPreview>;
    if (data) return { preview: data };
    if (error) return { error };
  } catch {
    // Ağ hatası, zaman aşımı veya JSON olmayan yanıt: aşağıdaki ortak mesaj gösterilir.
  }
  return { error: { code: 'CONNECTION_ERROR', message: 'Service unreachable' } };
}
