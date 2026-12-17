import dns from "node:dns";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

dns.setDefaultResultOrder("ipv4first");

if (!process.env.DATABASE_URL) {
  config({ path: [".env.local", ".env"], quiet: true });
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in environment variables.");
}

const globalForDb = globalThis as unknown as {
  pgPool?: Pool;
};

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (!globalForDb.pgPool) {
  pool.on("error", (error) => {
    console.error("Postgres pool error:", error.message);
  });
}

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}

export const db = drizzle(pool, { schema });
