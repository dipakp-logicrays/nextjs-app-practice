import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  getSessionMock,
  middlewareHandlerMock,
  middlewareMock,
  listUsersMock,
  createUserMock,
  getUserByIdMock,
  updateUserMock,
  deleteUserMock,
} = vi.hoisted(() => {
  const middlewareHandlerMock = vi.fn();
  return {
    getSessionMock: vi.fn(),
    middlewareHandlerMock,
    middlewareMock: vi.fn(() => middlewareHandlerMock),
    listUsersMock: vi.fn(),
    createUserMock: vi.fn(),
    getUserByIdMock: vi.fn(),
    updateUserMock: vi.fn(),
    deleteUserMock: vi.fn(),
  };
});

vi.mock("@/lib/auth/server", () => ({
  auth: {
    getSession: getSessionMock,
    middleware: middlewareMock,
  },
}));

vi.mock("@/services/user.service", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/user.service")>();
  return {
    ...actual,
    listUsers: listUsersMock,
    createUser: createUserMock,
    getUserById: getUserByIdMock,
    updateUser: updateUserMock,
    deleteUser: deleteUserMock,
  };
});

describe("auth session and proxy middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null from requireAuthenticatedUser when session is missing and returns user when authenticated", async () => {
    const { requireAuthenticatedUser } = await import("@/lib/auth/session");

    getSessionMock.mockResolvedValueOnce({ data: null, error: null });
    await expect(requireAuthenticatedUser()).resolves.toBeNull();

    getSessionMock.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: null,
    });
    await expect(requireAuthenticatedUser()).resolves.toBeNull();

    const authData = {
      user: {
        id: "user-123",
        email: "ada@example.com",
        name: "Ada Lovelace",
      },
      session: {
        id: "session-123",
        userId: "user-123",
      },
    };
    getSessionMock.mockResolvedValueOnce({
      data: authData,
      error: null,
    });

    await expect(requireAuthenticatedUser()).resolves.toEqual({
      user: authData.user,
      session: authData.session,
    });
    expect(getSessionMock).toHaveBeenCalledTimes(3);
  });

  it("allows authenticated requests through /api/users endpoints and exports proxy.ts middleware config", async () => {
    const proxyModule = await import("@/proxy");

    expect(middlewareMock).toHaveBeenCalledTimes(1);
    expect(middlewareMock).toHaveBeenCalledWith({
      loginUrl: "/auth/sign-in",
      publicRoutes: ["/api/health"],
    });
    expect(proxyModule.default).toBe(middlewareHandlerMock);
    expect(proxyModule.config).toEqual({
      matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
    });
    expect("dynamic" in proxyModule).toBe(false);
    expect("runtime" in proxyModule).toBe(false);

    const sampleUser = {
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

    getSessionMock.mockResolvedValue({
      data: {
        user: { id: "auth-user-1", email: "admin@example.com" },
        session: { id: "session-1", userId: "auth-user-1" },
      },
      error: null,
    });

    listUsersMock.mockResolvedValueOnce({
      data: [sampleUser],
      meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    });
    createUserMock.mockResolvedValueOnce(sampleUser);
    getUserByIdMock.mockResolvedValueOnce(sampleUser);
    updateUserMock.mockResolvedValueOnce(sampleUser);
    deleteUserMock.mockResolvedValueOnce(sampleUser);

    const { GET: listUsersHandler, POST: createUserHandler } = await import(
      "@/app/api/users/route"
    );
    const {
      GET: getUserHandler,
      PATCH: patchUserHandler,
      DELETE: deleteUserHandler,
    } = await import("@/app/api/users/[id]/route");

    const listRes = await listUsersHandler(
      new NextRequest("http://localhost/api/users")
    );
    expect(listRes.status).toBe(200);

    const createRes = await createUserHandler(
      new NextRequest("http://localhost/api/users", {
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
      })
    );
    expect(createRes.status).toBe(201);

    const context = { params: Promise.resolve({ id: "1" }) };

    const getRes = await getUserHandler(
      new NextRequest("http://localhost/api/users/1"),
      context
    );
    expect(getRes.status).toBe(200);

    const patchRes = await patchUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: "Grace" }),
      }),
      context
    );
    expect(patchRes.status).toBe(200);

    const deleteRes = await deleteUserHandler(
      new NextRequest("http://localhost/api/users/1", {
        method: "DELETE",
      }),
      context
    );
    expect(deleteRes.status).toBe(200);
  });
});
