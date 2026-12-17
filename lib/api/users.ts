import type { ApiError, ApiResponse, PaginationMeta } from "@/types/api";
import type { UserDto, UserInput, UserListParams } from "@/types/user";

const USERS_ENDPOINT = "/api/users";

const DEFAULT_META: PaginationMeta = {
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
};

export interface ApiClientErrorInit {
  status: number;
  code: string;
  message: string;
  details?: unknown;
}

/**
 * Typed error thrown when a Users API request fails or returns an invalid envelope.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor({ status, code, message, details }: ApiClientErrorInit) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function buildUsersQueryUrl(params?: UserListParams): string {
  if (!params) {
    return USERS_ENDPOINT;
  }

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    searchParams.set(key, String(value));
  }

  const queryString = searchParams.toString();
  return queryString ? `${USERS_ENDPOINT}?${queryString}` : USERS_ENDPOINT;
}

function buildJsonRequestInit(method: "POST" | "PATCH", payload: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };
}

async function parseJsonSafe(response: Response): Promise<unknown | null> {
  const rawBody = await response.text();
  if (!rawBody) {
    return null;
  }

  try {
    return JSON.parse(rawBody) as unknown;
  } catch {
    return null;
  }
}

function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as ApiError).code === "string" &&
    typeof (value as ApiError).message === "string"
  );
}

function createErrorFromEnvelope<T, M>(
  envelope: Partial<ApiResponse<T, M>> | null,
  status: number,
  fallbackCode: string,
  fallbackMessage: string
): ApiClientError {
  if (envelope && isApiError(envelope.error)) {
    return new ApiClientError({
      status,
      code: envelope.error.code,
      message: envelope.error.message,
      details: envelope.error.details,
    });
  }

  return new ApiClientError({
    status,
    code: fallbackCode,
    message: fallbackMessage,
  });
}

async function requestEnvelope<T, M = PaginationMeta | Record<string, unknown>>(
  input: string,
  init: RequestInit
): Promise<ApiResponse<T, M>> {
  const response = await fetch(input, init);
  const parsed = await parseJsonSafe(response);
  const envelope =
    typeof parsed === "object" && parsed !== null
      ? (parsed as Partial<ApiResponse<T, M>>)
      : null;

  if (!response.ok) {
    throw createErrorFromEnvelope(
      envelope,
      response.status,
      "HTTP_ERROR",
      response.statusText || `Request failed with status ${response.status}`
    );
  }

  if (!envelope || envelope.data == null || envelope.error) {
    throw createErrorFromEnvelope(
      envelope,
      response.status,
      "INVALID_RESPONSE",
      "Invalid or empty JSON response from server"
    );
  }

  return envelope as ApiResponse<T, M>;
}

/**
 * Fetches a paginated, filtered, and sorted list of users from `/api/users`.
 */
export async function fetchUsers(
  params?: UserListParams,
  options?: { signal?: AbortSignal }
): Promise<{ data: UserDto[]; meta: PaginationMeta }> {
  const url = buildUsersQueryUrl(params);
  const envelope = await requestEnvelope<UserDto[], PaginationMeta>(url, {
    method: "GET",
    signal: options?.signal,
  });

  return {
    data: envelope.data ?? [],
    meta: envelope.meta ?? DEFAULT_META,
  };
}

/**
 * Creates a new user via `POST /api/users`.
 */
export async function createUser(input: UserInput): Promise<UserDto> {
  const envelope = await requestEnvelope<UserDto>(
    USERS_ENDPOINT,
    buildJsonRequestInit("POST", input)
  );

  return envelope.data as UserDto;
}

/**
 * Updates an existing user via `PATCH /api/users/:id`.
 */
export async function updateUser(
  id: number | string,
  input: Partial<UserInput>
): Promise<UserDto> {
  const url = `${USERS_ENDPOINT}/${encodeURIComponent(String(id))}`;
  const envelope = await requestEnvelope<UserDto>(
    url,
    buildJsonRequestInit("PATCH", input)
  );

  return envelope.data as UserDto;
}

/**
 * Deletes a user by ID via `DELETE /api/users/:id`.
 */
export async function deleteUser(
  id: number | string
): Promise<{ id: number | string }> {
  const url = `${USERS_ENDPOINT}/${encodeURIComponent(String(id))}`;
  const envelope = await requestEnvelope<{ id: number | string }>(url, {
    method: "DELETE",
  });

  return envelope.data as { id: number | string };
}
