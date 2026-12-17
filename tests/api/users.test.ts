import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  GET as listUsersHandler,
  POST as createUserHandler,
} from "@/app/api/users/route";
import {
  DELETE as deleteUserHandler,
  GET as getUserHandler,
  PATCH as patchUserHandler,
} from "@/app/api/users/[id]/route";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  DuplicateEmailError,
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUser,
} from "@/services/user.service";
import type { PaginationMeta } from "@/types/api";
import type { UserDto } from "@/types/user";

vi.mock("@/lib/auth/session", () => ({
  requireAuthenticatedUser: vi.fn(),
}));

vi.mock("@/services/user.service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/user.service")>();
  return {
    ...actual,
    listUsers: vi.fn(),
    getUserById: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn(),
  };
});

const sampleUser: UserDto = {
  id: 1,
  firstName: "Ada",
  lastName: "Lovelace",
  dateOfBirth: "1990-05-14",
  phoneNumber: "+1 (555) 234-5678",
  email: "ada@example.com",
  bankAccountNumber: "1234-5678-9012",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const authenticatedSession: NonNullable<
  Awaited<ReturnType<typeof requireAuthenticatedUser>>
> = {
  user: {
    id: "auth-user-1",
    email: "admin@example.com",
    name: "Admin User",
    emailVerified: true,
    banned: false,
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  },
  session: {
    id: "session-1",
    userId: "auth-user-1",
    token: "token-1",
    expiresAt: new Date("2026-12-31T00:00:00.000Z"),
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  },
};

describe("/api/users route handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(requireAuthenticatedUser).mockResolvedValue(authenticatedSession);
  });

  it("returns 401 Unauthorized for unauthenticated GET and POST /api/users requests", async () => {
    vi.mocked(requireAuthenticatedUser).mockResolvedValue(null);

    const getRes = await listUsersHandler(
      new NextRequest("http://localhost/api/users?page=0")
    );
    expect(getRes.status).toBe(401);
    await expect(getRes.json()).resolves.toEqual({
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });

    const postRes = await createUserHandler(
      new NextRequest("http://localhost/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad-json",
      })
    );
    expect(postRes.status).toBe(401);
    await expect(postRes.json()).resolves.toEqual({
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });

    expect(listUsers).not.toHaveBeenCalled();
    expect(createUser).not.toHaveBeenCalled();
  });

  it("returns 401 Unauthorized for unauthenticated GET, PATCH, and DELETE /api/users/[id] requests", async () => {
    vi.mocked(requireAuthenticatedUser).mockResolvedValue(null);
    const context = { params: Promise.resolve({ id: "abc" }) };

    const getRes = await getUserHandler(
      new NextRequest("http://localhost/api/users/abc"),
      context
    );
    expect(getRes.status).toBe(401);
    await expect(getRes.json()).resolves.toEqual({
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });

    const patchRes = await patchUserHandler(
      new NextRequest("http://localhost/api/users/abc", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{bad-json",
      }),
      context
    );
    expect(patchRes.status).toBe(401);
    await expect(patchRes.json()).resolves.toEqual({
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });

    const deleteRes = await deleteUserHandler(
      new NextRequest("http://localhost/api/users/abc", {
        method: "DELETE",
      }),
      context
    );
    expect(deleteRes.status).toBe(401);
    await expect(deleteRes.json()).resolves.toEqual({
      data: null,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
      },
    });

    expect(getUserById).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
    expect(deleteUser).not.toHaveBeenCalled();
  });

  it("returns paginated users and meta from GET /api/users", async () => {
    const meta: PaginationMeta = {
      page: 2,
      pageSize: 5,
      total: 12,
      totalPages: 3,
    };
    vi.mocked(listUsers).mockResolvedValueOnce({
      data: [sampleUser],
      meta,
    });

    const request = new NextRequest(
      "http://localhost/api/users?page=2&pageSize=5&search=ada&sortBy=firstName&sortOrder=asc"
    );
    const response = await listUsersHandler(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      data: [sampleUser],
      meta,
      error: null,
    });
    expect(listUsers).toHaveBeenCalledWith({
      page: 2,
      pageSize: 5,
      search: "ada",
      sortBy: "firstName",
      sortOrder: "asc",
    });
  });

  it("returns 400 when GET /api/users receives invalid query parameters", async () => {
    const invalidPageRequest = new NextRequest(
      "http://localhost/api/users?page=0"
    );
    const invalidPageResponse = await listUsersHandler(invalidPageRequest);
    expect(invalidPageResponse.status).toBe(400);
    await expect(invalidPageResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "INVALID_QUERY",
        message: "Invalid query parameters",
        details: expect.anything(),
      },
    });

    const invalidSortRequest = new NextRequest(
      "http://localhost/api/users?sortBy=password"
    );
    const invalidSortResponse = await listUsersHandler(invalidSortRequest);
    expect(invalidSortResponse.status).toBe(400);
    await expect(invalidSortResponse.json()).resolves.toMatchObject({
      data: null,
      error: {
        code: "INVALID_QUERY",
      },
    });

    expect(listUsers).not.toHaveBeenCalled();
  });

  it("creates a user and returns 201 from POST /api/users", async () => {
    vi.mocked(createUser).mockResolvedValueOnce(sampleUser);

    const request = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "  Ada  ",
        lastName: "  Lovelace ",
        dateOfBirth: "1990-05-14",
        phoneNumber: " +1 (555) 234-5678 ",
        email: " ADA@Example.com ",
        bankAccountNumber: "1234-5678-9012",
      }),
    });

    const response = await createUserHandler(request);
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      data: sampleUser,
      error: null,
    });
    expect(createUser).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 (555) 234-5678",
      email: "ada@example.com",
      bankAccountNumber: "1234-5678-9012",
    });
  });

  it("returns 422 on validation errors and 409 on duplicate email in POST /api/users", async () => {
    const malformedRequest = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{invalid-json",
    });
    const malformedResponse = await createUserHandler(malformedRequest);
    expect(malformedResponse.status).toBe(400);
    await expect(malformedResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON",
      },
    });

    const invalidPayloadRequest = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "",
        lastName: "Lovelace",
        dateOfBirth: "2999-01-01",
        phoneNumber: "123",
        email: "not-an-email",
        bankAccountNumber: "ABC",
      }),
    });
    const validationResponse = await createUserHandler(invalidPayloadRequest);
    expect(validationResponse.status).toBe(422);
    await expect(validationResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: expect.anything(),
      },
    });
    expect(createUser).not.toHaveBeenCalled();

    vi.mocked(createUser).mockRejectedValueOnce(new DuplicateEmailError());
    const conflictRequest = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "Ada",
        lastName: "Lovelace",
        dateOfBirth: "1990-05-14",
        phoneNumber: "+1 (555) 234-5678",
        email: "ada@example.com",
        bankAccountNumber: "1234-5678-9012",
      }),
    });
    const conflictResponse = await createUserHandler(conflictRequest);
    expect(conflictResponse.status).toBe(409);
    await expect(conflictResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "EMAIL_CONFLICT",
        message: "A user with this email already exists.",
      },
    });

    vi.mocked(createUser).mockRejectedValueOnce(
      new Error("postgres://user:secret@db.internal:5432/app failed")
    );
    const errorRequest = new NextRequest("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: "Ada",
        lastName: "Lovelace",
        dateOfBirth: "1990-05-14",
        phoneNumber: "+1 (555) 234-5678",
        email: "ada@example.com",
        bankAccountNumber: "1234-5678-9012",
      }),
    });
    const internalErrorResponse = await createUserHandler(errorRequest);
    expect(internalErrorResponse.status).toBe(500);
    const internalErrorBody = await internalErrorResponse.json();
    expect(internalErrorBody).toEqual({
      data: null,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred while creating user",
      },
    });
    const serialized = JSON.stringify(internalErrorBody);
    expect(serialized).not.toContain("postgres://");
    expect(serialized).not.toContain("secret");
  });

  it("returns 400 for invalid id and 404 when user is not found in /api/users/[id]", async () => {
    const invalidIds = ["abc", "0", "-1", "1.5", "12abc", "2147483648"];

    for (const badId of invalidIds) {
      const context = { params: Promise.resolve({ id: badId }) };

      const getRes = await getUserHandler(
        new NextRequest(`http://localhost/api/users/${badId}`),
        context
      );
      expect(getRes.status).toBe(400);
      await expect(getRes.json()).resolves.toEqual({
        data: null,
        error: {
          code: "INVALID_ID",
          message: "User id must be a positive 32-bit integer",
        },
      });

      const patchRes = await patchUserHandler(
        new NextRequest(`http://localhost/api/users/${badId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firstName: "Grace" }),
        }),
        context
      );
      expect(patchRes.status).toBe(400);
      await expect(patchRes.json()).resolves.toMatchObject({
        data: null,
        error: { code: "INVALID_ID" },
      });

      const deleteRes = await deleteUserHandler(
        new NextRequest(`http://localhost/api/users/${badId}`, {
          method: "DELETE",
        }),
        context
      );
      expect(deleteRes.status).toBe(400);
      await expect(deleteRes.json()).resolves.toMatchObject({
        data: null,
        error: { code: "INVALID_ID" },
      });
    }

    expect(getUserById).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
    expect(deleteUser).not.toHaveBeenCalled();

    const validContext = { params: Promise.resolve({ id: "999" }) };

    vi.mocked(getUserById).mockResolvedValueOnce(null);
    const notFoundGet = await getUserHandler(
      new NextRequest("http://localhost/api/users/999"),
      validContext
    );
    expect(notFoundGet.status).toBe(404);
    await expect(notFoundGet.json()).resolves.toEqual({
      data: null,
      error: {
        code: "USER_NOT_FOUND",
        message: "User not found",
      },
    });

    vi.mocked(updateUser).mockResolvedValueOnce(null);
    const notFoundPatch = await patchUserHandler(
      new NextRequest("http://localhost/api/users/999", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: "Grace" }),
      }),
      validContext
    );
    expect(notFoundPatch.status).toBe(404);
    await expect(notFoundPatch.json()).resolves.toEqual({
      data: null,
      error: {
        code: "USER_NOT_FOUND",
        message: "User not found",
      },
    });

    vi.mocked(deleteUser).mockResolvedValueOnce(null);
    const notFoundDelete = await deleteUserHandler(
      new NextRequest("http://localhost/api/users/999", {
        method: "DELETE",
      }),
      validContext
    );
    expect(notFoundDelete.status).toBe(404);
    await expect(notFoundDelete.json()).resolves.toEqual({
      data: null,
      error: {
        code: "USER_NOT_FOUND",
        message: "User not found",
      },
    });
  });

  it("updates and deletes a user cleanly via PATCH and DELETE /api/users/[id]", async () => {
    const context = { params: Promise.resolve({ id: "1" }) };

    vi.mocked(getUserById).mockResolvedValueOnce(sampleUser);
    const getRes = await getUserHandler(
      new NextRequest("http://localhost/api/users/1"),
      context
    );
    expect(getRes.status).toBe(200);
    await expect(getRes.json()).resolves.toEqual({
      data: sampleUser,
      error: null,
    });
    expect(getUserById).toHaveBeenCalledWith(1);

    const updatedUser = { ...sampleUser, firstName: "Grace", email: "grace@example.com" };
    vi.mocked(updateUser).mockResolvedValueOnce(updatedUser);
    const patchRes = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: "  Grace  ",
          email: " GRACE@Example.com ",
        }),
      }),
      context
    );
    expect(patchRes.status).toBe(200);
    await expect(patchRes.json()).resolves.toEqual({
      data: updatedUser,
      error: null,
    });
    expect(updateUser).toHaveBeenCalledWith(1, {
      firstName: "Grace",
      email: "grace@example.com",
    });

    const malformedPatch = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{bad",
      }),
      context
    );
    expect(malformedPatch.status).toBe(400);
    await expect(malformedPatch.json()).resolves.toEqual({
      data: null,
      error: {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON",
      },
    });

    const emptyPatch = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      context
    );
    expect(emptyPatch.status).toBe(422);
    await expect(emptyPatch.json()).resolves.toEqual({
      data: null,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: expect.anything(),
      },
    });

    vi.mocked(updateUser).mockRejectedValueOnce(new DuplicateEmailError());
    const conflictPatch = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "taken@example.com" }),
      }),
      context
    );
    expect(conflictPatch.status).toBe(409);
    await expect(conflictPatch.json()).resolves.toEqual({
      data: null,
      error: {
        code: "EMAIL_CONFLICT",
        message: "A user with this email already exists.",
      },
    });

    vi.mocked(updateUser).mockRejectedValueOnce(
      new Error("postgres://user:secret@db.internal:5432/app failed")
    );
    const errorPatch = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: "Grace" }),
      }),
      context
    );
    expect(errorPatch.status).toBe(500);
    const errorPatchBody = await errorPatch.json();
    expect(errorPatchBody).toEqual({
      data: null,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred while updating user",
      },
    });
    expect(JSON.stringify(errorPatchBody)).not.toContain("postgres://");

    vi.mocked(deleteUser).mockResolvedValueOnce(updatedUser);
    const deleteRes = await deleteUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "DELETE",
      }),
      context
    );
    expect(deleteRes.status).toBe(200);
    await expect(deleteRes.json()).resolves.toEqual({
      data: { id: updatedUser.id },
      error: null,
    });
    expect(deleteUser).toHaveBeenCalledWith(1);

    vi.mocked(deleteUser).mockRejectedValueOnce(
      new Error("postgres://user:secret@db.internal:5432/app failed")
    );
    const errorDelete = await deleteUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "DELETE",
      }),
      context
    );
    expect(errorDelete.status).toBe(500);
    const errorDeleteBody = await errorDelete.json();
    expect(errorDeleteBody).toEqual({
      data: null,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred while deleting user",
      },
    });
    expect(JSON.stringify(errorDeleteBody)).not.toContain("postgres://");
  });
});
