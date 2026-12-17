import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockHandlers = {
  GET: vi.fn(),
  POST: vi.fn(),
  PUT: vi.fn(),
  DELETE: vi.fn(),
  PATCH: vi.fn(),
};

const mockAuthInstance = {
  getSession: vi.fn(),
  handler: vi.fn(() => mockHandlers),
  middleware: vi.fn(),
};

const createNeonAuthMock = vi.fn(() => mockAuthInstance);

const mockAuthClient = {
  signIn: { email: vi.fn() },
  signUp: { email: vi.fn() },
  signOut: vi.fn(),
  useSession: vi.fn(),
};

const createAuthClientMock = vi.fn(() => mockAuthClient);

vi.mock("@neon/auth/next/server", () => ({
  createNeonAuth: createNeonAuthMock,
}));

vi.mock("@neon/auth/next", () => ({
  createAuthClient: createAuthClientMock,
}));

describe("auth configuration", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("configures createNeonAuth server instance with baseUrl and cookie secret", async () => {
    const baseUrl = "https://ep-test.neonauth.ap-southeast-2.aws.neon.tech/neondb/auth";
    const secret = "test-cookie-secret-at-least-32-chars";

    vi.stubEnv("NEON_AUTH_BASE_URL", baseUrl);
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", secret);

    const { auth } = await import("@/lib/auth/server");

    expect(createNeonAuthMock).toHaveBeenCalledTimes(1);
    expect(createNeonAuthMock).toHaveBeenCalledWith({
      baseUrl,
      cookies: {
        secret,
      },
    });
    expect(auth).toBeDefined();
    expect(auth.handler).toBe(mockAuthInstance.handler);
    expect(auth.getSession).toBe(mockAuthInstance.getSession);
  });

  it("creates zero-argument @neon/auth/next browser authClient", async () => {
    const { authClient } = await import("@/lib/auth/client");

    expect(createAuthClientMock).toHaveBeenCalledTimes(1);
    expect(createAuthClientMock).toHaveBeenCalledWith();
    expect(createAuthClientMock.mock.calls[0]).toHaveLength(0);
    expect(authClient).toBe(mockAuthClient);
  });

  it("validates required env vars on runtime auth calls without breaking mocked imports", async () => {
    vi.stubEnv("NEON_AUTH_BASE_URL", "");
    vi.stubEnv("NEON_AUTH_COOKIE_SECRET", "");

    const { auth } = await import("@/lib/auth/server");
    const handlers = auth.handler();

    expect(() => auth.getSession()).toThrow(
      "NEON_AUTH_BASE_URL is not set in environment variables."
    );
    expect(() =>
      handlers.GET(new Request("http://localhost:3000/api/auth/get-session"), {
        params: Promise.resolve({ path: ["get-session"] }),
      })
    ).toThrow("NEON_AUTH_BASE_URL is not set in environment variables.");

    vi.stubEnv(
      "NEON_AUTH_BASE_URL",
      "https://ep-test.neonauth.ap-southeast-2.aws.neon.tech/neondb/auth"
    );

    expect(() => auth.getSession()).toThrow(
      "NEON_AUTH_COOKIE_SECRET is not set in environment variables."
    );
  });
});
