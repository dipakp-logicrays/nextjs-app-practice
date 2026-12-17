import { sql } from "drizzle-orm";
import { db } from "@/db";

export interface HealthCheckResult {
  status: "healthy";
  database: "connected";
  timestamp: string;
}

/**
 * Verifies database connectivity by executing a lightweight SELECT 1 probe.
 */
export async function checkDatabaseHealth(): Promise<HealthCheckResult> {
  await db.execute(sql`SELECT 1`);

  return {
    status: "healthy",
    database: "connected",
    timestamp: new Date().toISOString(),
  };
}
