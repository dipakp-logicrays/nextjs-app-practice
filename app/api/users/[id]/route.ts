import { type NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, successResponse } from "@/lib/api/response";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { updateUserSchema } from "@/lib/validations/user";
import {
  DuplicateEmailError,
  deleteUser,
  getUserById,
  updateUser,
} from "@/services/user.service";

const POSITIVE_INT_REGEX = /^\d+$/;
const MAX_INT32 = 2147483647;

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parsePositiveInt32(rawId: string): number | null {
  if (!POSITIVE_INT_REGEX.test(rawId)) {
    return null;
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_INT32) {
    return null;
  }

  return parsed;
}

function unauthorizedResponse() {
  return errorResponse(
    {
      code: "UNAUTHORIZED",
      message: "Authentication required",
    },
    401
  );
}

function invalidIdResponse() {
  return errorResponse(
    {
      code: "INVALID_ID",
      message: "User id must be a positive 32-bit integer",
    },
    400
  );
}

function notFoundResponse() {
  return errorResponse(
    {
      code: "USER_NOT_FOUND",
      message: "User not found",
    },
    404
  );
}

function internalErrorResponse(message: string) {
  return errorResponse(
    {
      code: "INTERNAL_ERROR",
      message,
    },
    500
  );
}

async function resolveUserId(
  context: RouteContext
): Promise<{ id: number } | { response: ReturnType<typeof invalidIdResponse> }> {
  const { id: rawId } = await context.params;
  const id = parsePositiveInt32(rawId);
  if (id === null) {
    return { response: invalidIdResponse() };
  }

  return { id };
}

/**
 * GET /api/users/[id]
 * Retrieves a single user by numeric ID.
 */
export async function GET(_request: NextRequest, context: RouteContext) {
  const sessionUser = await requireAuthenticatedUser();
  if (!sessionUser) {
    return unauthorizedResponse();
  }

  const resolved = await resolveUserId(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  try {
    const user = await getUserById(resolved.id);
    if (!user) {
      return notFoundResponse();
    }

    return successResponse(user, { status: 200 });
  } catch {
    return internalErrorResponse("An unexpected error occurred while fetching user");
  }
}

/**
 * PATCH /api/users/[id]
 * Partially updates an existing user by numeric ID.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  const sessionUser = await requireAuthenticatedUser();
  if (!sessionUser) {
    return unauthorizedResponse();
  }

  const resolved = await resolveUserId(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse(
      {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON",
      },
      400
    );
  }

  const parsed = updateUserSchema.safeParse(payload);
  if (!parsed.success) {
    return errorResponse(
      {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: z.flattenError(parsed.error),
      },
      422
    );
  }

  try {
    const updated = await updateUser(resolved.id, parsed.data);
    if (!updated) {
      return notFoundResponse();
    }

    return successResponse(updated, { status: 200 });
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      return errorResponse(
        {
          code: "EMAIL_CONFLICT",
          message: error.message,
        },
        409
      );
    }

    return internalErrorResponse("An unexpected error occurred while updating user");
  }
}

/**
 * DELETE /api/users/[id]
 * Deletes an existing user by numeric ID.
 */
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const sessionUser = await requireAuthenticatedUser();
  if (!sessionUser) {
    return unauthorizedResponse();
  }

  const resolved = await resolveUserId(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  try {
    const deleted = await deleteUser(resolved.id);
    if (!deleted) {
      return notFoundResponse();
    }

    return successResponse({ id: deleted.id }, { status: 200 });
  } catch {
    return internalErrorResponse("An unexpected error occurred while deleting user");
  }
}
