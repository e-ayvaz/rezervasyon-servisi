import { apiClient } from '../../../shared/http/apiClient.ts';
import { REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundPreviewRequest, RefundPreview } from '../refund.contract.ts';

export const fetchRefundPreview = (request: RefundPreviewRequest) => apiClient.post<RefundPreview>(REFUND_PREVIEW_PATH, request);
