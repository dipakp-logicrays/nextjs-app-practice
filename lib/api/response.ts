import { NextResponse } from "next/server";
import type { ApiError, ApiResponse, PaginationMeta } from "@/types/api";

export interface SuccessResponseOptions<
  M = PaginationMeta | Record<string, unknown>,
> {
  status?: number;
  meta?: M;
}

/**
 * Returns a standardized JSON success response envelope.
 */
export function successResponse<
  T,
  M = PaginationMeta | Record<string, unknown>,
>(
  data: T,
  options: SuccessResponseOptions<M> = {}
): NextResponse<ApiResponse<T, M>> {
  const { status = 200, meta } = options;
  const body: ApiResponse<T, M> = {
    data,
    ...(meta !== undefined ? { meta } : {}),
    error: null,
  };

  return NextResponse.json(body, { status });
}

/**
 * Returns a standardized JSON error response envelope.
 */
export function errorResponse(
  error: ApiError,
  status = 500
): NextResponse<ApiResponse<null>> {
  const body: ApiResponse<null> = {
    data: null,
    error: {
      code: error.code,
      message: error.message,
      ...(error.details !== undefined ? { details: error.details } : {}),
    },
  };

  return NextResponse.json(body, { status });
}
