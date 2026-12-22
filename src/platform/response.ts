import type { ApiError, ApiResponse } from '../shared/core/apiResponse.ts';

export const successResponse = <T>(requestId: string, instant: Date, data: T): ApiResponse<T> => ({
  success: true,
  data,
  error: null,
  meta: { requestId, timestamp: instant.toISOString() },
});

export const errorResponse = (requestId: string, instant: Date, error: ApiError): ApiResponse<never> => ({
  success: false,
  data: null,
  error,
  meta: { requestId, timestamp: instant.toISOString() },
});
