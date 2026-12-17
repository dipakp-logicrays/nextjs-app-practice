import { type NextRequest } from "next/server";
import { z } from "zod";
import { errorResponse, successResponse } from "@/lib/api/response";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { createUserSchema, userQuerySchema } from "@/lib/validations/user";
import {
  DuplicateEmailError,
  createUser,
  listUsers,
} from "@/services/user.service";

function unauthorizedResponse() {
  return errorResponse(
    {
      code: "UNAUTHORIZED",
      message: "Authentication required",
    },
    401
  );
}

/**
 * GET /api/users
 * Returns a paginated, searchable, and sortable list of users.
 */
export async function GET(request: NextRequest) {
  const sessionUser = await requireAuthenticatedUser();
  if (!sessionUser) {
    return unauthorizedResponse();
  }

  const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = userQuerySchema.safeParse(rawQuery);

  if (!parsed.success) {
    return errorResponse(
      {
        code: "INVALID_QUERY",
        message: "Invalid query parameters",
        details: z.flattenError(parsed.error),
      },
      400
    );
  }

  try {
    const { data, meta } = await listUsers(parsed.data);
    return successResponse(data, { status: 200, meta });
  } catch {
    return errorResponse(
      {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred while fetching users",
      },
      500
    );
  }
}

/**
 * POST /api/users
 * Validates and creates a new user record.
 */
export async function POST(request: NextRequest) {
  const sessionUser = await requireAuthenticatedUser();
  if (!sessionUser) {
    return unauthorizedResponse();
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

  const parsed = createUserSchema.safeParse(payload);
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
    const created = await createUser(parsed.data);
    return successResponse(created, { status: 201 });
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

    return errorResponse(
      {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred while creating user",
      },
      500
    );
  }
}
