import dns from "node:dns";
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

dns.setDefaultResultOrder("ipv4first");
config({ path: [".env.local", ".env"], quiet: true });

const migrationUrl =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!migrationUrl) {
  throw new Error(
    "DATABASE_URL_UNPOOLED or DATABASE_URL must be set in .env.local or .env",
  );
}

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: migrationUrl,
  },
});
