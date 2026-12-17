import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiClientError,
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
} from "@/lib/api/users";
import type { UserDto, UserInput } from "@/types/user";

const sampleUser: UserDto = {
  id: 1,
  firstName: "Ada",
  lastName: "Lovelace",
  dateOfBirth: "1815-12-10",
  phoneNumber: "+1 (555) 234-5678",
  email: "ada@example.com",
  bankAccountNumber: "1234-5678-9012",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const sampleInput: UserInput = {
  firstName: "Ada",
  lastName: "Lovelace",
  dateOfBirth: "1815-12-10",
  phoneNumber: "+1 (555) 234-5678",
  email: "ada@example.com",
  bankAccountNumber: "1234-5678-9012",
};

describe("users API client helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses success and error envelopes cleanly in users API client helpers", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    // 1. fetchUsers omits undefined / empty query params and forwards signal
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: [sampleUser],
          meta: { page: 2, pageSize: 10, total: 15, totalPages: 2 },
          error: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const listResult = await fetchUsers(
      {
        page: 2,
        pageSize: 10,
        search: "",
        sortBy: "firstName",
        sortOrder: undefined,
      },
      { signal: controller.signal }
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/users?page=2&pageSize=10&sortBy=firstName",
      {
        method: "GET",
        signal: controller.signal,
      }
    );
    expect(listResult).toEqual({
      data: [sampleUser],
      meta: { page: 2, pageSize: 10, total: 15, totalPages: 2 },
    });

    // 2. createUser sends POST /api/users
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: sampleUser,
          error: null,
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      )
    );

    const created = await createUser(sampleInput);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sampleInput),
    });
    expect(created).toEqual(sampleUser);

    // 3. updateUser sends PATCH /api/users/:id
    const updatedUser = { ...sampleUser, firstName: "Grace" };
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: updatedUser,
          error: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const updated = await updateUser(1, { firstName: "Grace" });
    expect(fetchMock).toHaveBeenLastCalledWith("/api/users/1", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName: "Grace" }),
    });
    expect(updated).toEqual(updatedUser);

    // 4. deleteUser sends DELETE /api/users/:id
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: { id: 1 },
          error: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const deleted = await deleteUser(1);
    expect(fetchMock).toHaveBeenLastCalledWith("/api/users/1", {
      method: "DELETE",
    });
    expect(deleted).toEqual({ id: 1 });

    // 5. Structured JSON error envelope throws ApiClientError with details
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: null,
          error: {
            code: "EMAIL_CONFLICT",
            message: "Email already exists",
            details: { field: "email" },
          },
        }),
        { status: 409, headers: { "Content-Type": "application/json" } }
      )
    );

    await expect(createUser(sampleInput)).rejects.toMatchObject({
      name: "ApiClientError",
      status: 409,
      code: "EMAIL_CONFLICT",
      message: "Email already exists",
      details: { field: "email" },
    });

    // 6. Non-JSON error body throws ApiClientError safely without SyntaxError
    fetchMock.mockResolvedValueOnce(
      new Response("Bad Gateway", {
        status: 502,
        statusText: "Bad Gateway",
        headers: { "Content-Type": "text/plain" },
      })
    );

    let caughtError: unknown;
    try {
      await fetchUsers();
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(ApiClientError);
    expect(caughtError).toMatchObject({
      status: 502,
      code: "HTTP_ERROR",
    });
  });
});
