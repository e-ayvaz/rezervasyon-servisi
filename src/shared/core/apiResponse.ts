/** Bütün uçların ortak yanıt zarfı. */
export type ApiError = { code: string; message: string; field?: string };

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  error: ApiError | null;
  meta: { requestId: string; timestamp: string };
};
