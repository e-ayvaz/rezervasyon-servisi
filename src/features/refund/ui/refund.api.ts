import { apiClient } from '../../../shared/http/apiClient.ts';
import { REFUND_OPTIONS_PATH, REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundOptions, RefundPreview, RefundPreviewRequest } from '../refund.contract.ts';

export const fetchRefundOptions = () => apiClient.get<RefundOptions>(REFUND_OPTIONS_PATH);
export const fetchRefundPreview = (request: RefundPreviewRequest) => apiClient.post<RefundPreview>(REFUND_PREVIEW_PATH, request);
