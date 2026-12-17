import { count } from "drizzle-orm";
import { db, pool } from "@/db";
import { users } from "@/db/schema";

/**
 * Database seed runner entrypoint (`npm run db:seed` / `bin/db-seed`).
 * Add idempotent seed helpers here or import feature seed modules from `db/seeds/`.
 */
async function main() {
  const [{ total }] = await db.select({ total: count() }).from(users);
  console.log(`Database seed check complete. Existing users count: ${total}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
