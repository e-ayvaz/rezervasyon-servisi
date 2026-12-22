import { postJson } from '../../../shared/http/postJson.ts';
import { REFUND_PREVIEW_PATH } from '../refund.contract.ts';
import type { RefundPreviewRequest, RefundPreview } from '../refund.contract.ts';

export const fetchRefundPreview = (request: RefundPreviewRequest) => postJson<RefundPreview>(REFUND_PREVIEW_PATH, request);
