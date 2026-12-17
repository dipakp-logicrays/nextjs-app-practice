import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { checkDatabaseHealth } from "@/services/health.service";

vi.mock("@/db", () => ({
  db: {
    execute: vi.fn(),
  },
}));

describe("health.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns connected health status when SELECT 1 succeeds", async () => {
    vi.mocked(db.execute).mockResolvedValueOnce({ rows: [{ "?column?": 1 }] } as never);

    const result = await checkDatabaseHealth();

    expect(db.execute).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      status: "healthy",
      database: "connected",
      timestamp: expect.any(String),
    });
  });

  it("propagates database errors when SELECT 1 fails", async () => {
    vi.mocked(db.execute).mockRejectedValueOnce(new Error("Connection refused"));

    await expect(checkDatabaseHealth()).rejects.toThrow("Connection refused");
  });
});
