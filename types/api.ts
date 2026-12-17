/** Structured API error payload returned inside ApiResponse. */
export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

/** Standard pagination metadata for list endpoints. */
export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Consistent JSON API response envelope. */
export interface ApiResponse<T, M = Record<string, unknown>> {
  data: T | null;
  meta?: M;
  error: ApiError | null;
}
