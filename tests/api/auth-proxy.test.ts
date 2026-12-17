import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockHandlers = {
  GET: vi.fn(async () => new Response(JSON.stringify({ ok: true, method: "GET" }), { status: 200 })),
  POST: vi.fn(async () => new Response(JSON.stringify({ ok: true, method: "POST" }), { status: 200 })),
  PUT: vi.fn(async () => new Response(JSON.stringify({ ok: true, method: "PUT" }), { status: 200 })),
  DELETE: vi.fn(async () => new Response(JSON.stringify({ ok: true, method: "DELETE" }), { status: 200 })),
  PATCH: vi.fn(async () => new Response(JSON.stringify({ ok: true, method: "PATCH" }), { status: 200 })),
};

const handlerMock = vi.fn(() => mockHandlers);

vi.mock("@neon/auth/next/server", () => ({
  createNeonAuth: vi.fn(() => ({
    handler: handlerMock,
  })),
}));

describe("/api/auth/[...path] route", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("mounts GET, POST, PUT, DELETE, and PATCH handlers from auth.handler() on /api/auth/[...path]", async () => {
    vi.stubEnv(
      "NEON_AUTH_BASE_URL",
      "https://ep-test.neonauth.ap-southeast-2.aws.neon.tech/neondb/auth"
    );
    vi.stubEnv(
      "NEON_AUTH_COOKIE_SECRET",
      "test-cookie-secret-at-least-32-chars"
    );

    const routeModule = await import("@/app/api/auth/[...path]/route");

    expect(handlerMock).toHaveBeenCalledTimes(1);
    expect("dynamic" in routeModule).toBe(false);
    expect("runtime" in routeModule).toBe(false);

    const methods = ["GET", "POST", "PUT", "DELETE", "PATCH"] as const;
    for (const method of methods) {
      expect(routeModule[method]).toBe(mockHandlers[method]);

      const request = new Request("http://localhost:3000/api/auth/get-session", {
        method,
      });
      const context = { params: Promise.resolve({ path: ["get-session"] }) };
      const response = await routeModule[method](request, context);

      expect(mockHandlers[method]).toHaveBeenCalledWith(request, context);
      expect(response.status).toBe(200);
    }
  });
});
