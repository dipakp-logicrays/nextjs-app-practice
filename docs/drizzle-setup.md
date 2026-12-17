# Drizzle ORM Setup Guide (Neon + Next.js)

This guide explains how **Drizzle ORM** is configured with **Neon Postgres** inside `my-first-next-app`, step by step.

---

## Architecture Overview

- **Driver:** `pg` (`node-postgres`) + `drizzle-orm/node-postgres`
- **App Runtime Connection (`DATABASE_URL`):** Pooled Neon connection (`-pooler` hostname) used by [db/index.ts](file:///var/www/html/next-js-practice/my-first-next-app/db/index.ts) for Next.js queries.
- **Migration Connection (`DATABASE_URL_UNPOOLED`):** Direct Neon connection used by [drizzle.config.ts](file:///var/www/html/next-js-practice/my-first-next-app/drizzle.config.ts) when running `drizzle-kit` migrations or pushes.
- **IPv4 DNS Ordering:** Both `drizzle.config.ts` and `db/index.ts` call `dns.setDefaultResultOrder("ipv4first")` so Node.js prefers IPv4 over IPv6 on Linux environments without IPv6 outbound routing.

---

## Step 1: Install Drizzle & Postgres Packages

```bash
npm install drizzle-orm@0.45 pg dotenv
npm install -D drizzle-kit@0.31 tsx @types/pg
```

- `drizzle-orm` — Type-safe SQL query builder & schema definition.
- `pg` + `@types/pg` — Standard Node.js PostgreSQL pool driver (used by both the Next.js server and `drizzle-kit`).
- `dotenv` — Loads `.env.local` / `.env` when running standalone scripts or `drizzle-kit` CLI commands outside Next.js.
- `drizzle-kit` — CLI for generating SQL migrations, applying migrations, pushing schemas, and launching Drizzle Studio.
- `tsx` — Runs TypeScript scripts directly (e.g., seed or verification scripts).

---

## Step 2: Configure `drizzle.config.ts`

Created `drizzle.config.ts` in the project root:

```ts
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
```

Why `DATABASE_URL_UNPOOLED`? Neon's pooled URL runs through PgBouncer in transaction mode, while schema migrations should use the direct Postgres connection.

---

## Step 3: Define Modular Table Schemas (`db/schemas/*.ts` + `db/schema.ts`)

Table definitions live in modular files under `db/schemas/` and are re-exported from [db/schema.ts](../db/schema.ts). The [db/schemas/users.ts](../db/schemas/users.ts) schema defines:

```ts
import { date, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: date("date_of_birth", { mode: "string" }).notNull(),
  phoneNumber: text("phone_number").notNull(),
  email: text("email").notNull().unique(),
  bankAccountNumber: text("bank_account_number").notNull(),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
```

And `db/schema.ts` re-exports all schema modules (`export * from "./schemas/users";`).

---

## Step 4: Create the Drizzle Client (`db/index.ts`)

Created `db/index.ts` using a `globalThis` pool singleton so `next dev` Hot Module Replacement (HMR) reuses the same connection pool instead of opening new pools on every reload:

```ts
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
```

---

## Step 5: Add NPM Scripts (`package.json`)

Added Drizzle commands to `package.json`:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "db:generate": "drizzle-kit generate",
  "db:migrate": "drizzle-kit migrate",
  "db:push": "drizzle-kit push",
  "db:seed": "tsx db/seeds/index.ts",
  "db:studio": "drizzle-kit studio"
}
```

---

## Step 6: Generate & Apply Your First Migration

1. Generate a named SQL migration file into `db/migrations/`:

   ```bash
   npm run db:generate -- --name=create_users_table   # or: bin/db-generate create_users_table
   ```

   This generates `db/migrations/0000_create_users_table.sql` creating the `users` table. Always pass `--name=<meaningful_name>` so migration files stay descriptive instead of using random generated words.

2. Apply the migration to Neon:

   ```bash
   npm run db:migrate   # or: bin/db-migrate
   ```

   This applies pending SQL files in `db/migrations/` and records them in Neon's `drizzle.__drizzle_migrations` table.

---

## Step 7: Querying Neon in Next.js 16 (`cacheComponents: true`)

Because `next.config.ts` enables `cacheComponents: true`, live uncached database queries inside Server Components should be wrapped in `<Suspense>` (so the static shell renders immediately while dynamic data streams in):

```tsx
import { Suspense } from "react";
import { db } from "@/db";
import { users } from "@/db/schema";

async function UsersList() {
  const rows = await db.select().from(users);

  return (
    <ul>
      {rows.map((user) => (
        <li key={user.id}>
          {user.firstName} {user.lastName} ({user.email})
        </li>
      ))}
    </ul>
  );
}

export default function UsersPage() {
  return (
    <main className="p-8">
      <h1 className="text-xl font-bold">Users</h1>
      <Suspense fallback={<p>Loading users...</p>}>
        <UsersList />
      </Suspense>
    </main>
  );
}
```

---

## How to Add a New Table or Modify Columns (Step-by-Step)

Whenever you change your database structure, follow this exact workflow so your TypeScript types, SQL migration history, and Neon database stay in sync.

### Example 1: Add a New Column to an Existing Table (e.g., `password` on `users`)

#### Step 1: Update `db/schema.ts`
Edit [db/schema.ts](../db/schema.ts) and add the column:

```ts
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(), // <-- new column
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

> **Important if the table already has rows:** Adding `.notNull()` without a `.default(...)` will fail in Postgres if rows already exist. Either omit `.notNull()` (nullable), provide `.default("...")`, or backfill existing rows first.

#### Step 2: Generate a Named SQL Migration
Run:

```bash
npm run db:generate -- --name=add_password_to_users
```

This creates/updates three things inside `db/migrations/`:
- **New SQL file:** `db/migrations/0001_add_password_to_users.sql` (contains `ALTER TABLE "users" ADD COLUMN ...;`)
- **Snapshot:** `db/migrations/meta/0001_snapshot.json` (used by Drizzle to diff future changes)
- **Journal:** `db/migrations/meta/_journal.json` (registers the migration order and name)

#### Step 3: Review the Generated SQL File
Open `db/migrations/0001_add_password_to_users.sql` and verify the SQL matches what you expect before running it against Neon.

#### Step 4: Apply the Migration to Neon
*(Optional: switch to a dev Neon branch first with `bin/neon-branch dev --create` to test safely before `production`.)*

```bash
npm run db:migrate   # or: bin/db-migrate
```

Drizzle executes only unapplied SQL files from `db/migrations/` using `DATABASE_URL_UNPOOLED` and records them in Neon's `drizzle.__drizzle_migrations` table.

#### Step 5: Verify Locally
```bash
npx drizzle-kit check   # Confirms schema and migration snapshots match
npx tsc --noEmit        # Confirms app code matches updated User / NewUser types
npm run db:studio       # Optional: visually inspect the updated table in browser
```

---

### Example 2: Add a Brand-New Table (e.g., `posts`)

#### Option A: Add it to `db/schema.ts` (Simplest)
1. Add the table (and any foreign key references) to `db/schema.ts`:
   ```ts
   import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

   export const posts = pgTable("posts", {
     id: serial("id").primaryKey(),
     title: text("title").notNull(),
     authorId: integer("author_id")
       .notNull()
       .references(() => users.id, { onDelete: "cascade" }),
     createdAt: timestamp("created_at").defaultNow().notNull(),
   });
   ```
2. Generate and apply the migration:
   ```bash
   npm run db:generate -- --name=create_posts_table
   npm run db:migrate
   ```

#### Option B: Split Tables Across Multiple Files (For Larger Apps)
If `db/schema.ts` gets large, you can create separate files (e.g., `db/schemas/users.ts`, `db/schemas/posts.ts`) and either:
- Re-export them all from `db/schema.ts` (`export * from "./schemas/users"; export * from "./schemas/posts";`), keeping `schema: "./db/schema.ts"` in `drizzle.config.ts` unchanged; **or**
- Point `schema` in `drizzle.config.ts` to the directory (`schema: "./db/schemas"`).

Then run the same two commands:
```bash
npm run db:generate -- --name=create_posts_table
npm run db:migrate
```

---

## Optional: Silence the `pg` SSL Warning

Recent `pg` versions log a warning when `DATABASE_URL` uses `sslmode=require` (suggesting `sslmode=verify-full`). If you want to silence that warning locally, update `sslmode=require` to `sslmode=verify-full` in `.env.local` (note that `neon env pull` / `neon link` writes `sslmode=require` again).
