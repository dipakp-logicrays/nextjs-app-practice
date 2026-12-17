import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { GET } from "@/app/api/health/route";

vi.mock("@/db", () => ({
  db: {
    execute: vi.fn(),
  },
}));

describe("GET /api/health", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 healthy status from GET /api/health when database check succeeds", async () => {
    vi.mocked(db.execute).mockResolvedValueOnce({ rows: [{ "?column?": 1 }] } as never);

    const response = await GET();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toEqual({
      data: {
        status: "healthy",
        database: "connected",
        timestamp: expect.any(String),
      },
      error: null,
    });
    expect(db.execute).toHaveBeenCalledTimes(1);
  });

  it("returns 503 unhealthy error envelope from GET /api/health without leaking internal DB details when database check fails", async () => {
    vi.mocked(db.execute).mockRejectedValueOnce(
      new Error(
        "connect ECONNREFUSED postgres://user:secret@ep-xyz.us-east-1.aws.neon.tech:5432/neondb"
      )
    );

    const response = await GET();
    expect(response.status).toBe(503);

    const body = await response.json();
    expect(body).toEqual({
      data: null,
      error: {
        code: "DATABASE_UNAVAILABLE",
        message: "Database connection check failed",
      },
    });

    const serialized = JSON.stringify(body);
    expect(serialized).not.toContain("postgres://");
    expect(serialized).not.toContain("secret");
    expect(serialized).not.toContain("neon.tech");
    expect(serialized).not.toContain("ECONNREFUSED");
  });
});
