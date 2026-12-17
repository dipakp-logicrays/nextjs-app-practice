# Database Workflow & `bin/` Scripts Guide

This guide explains step by step how to **create a new table**, **add or update columns**, **remove columns**, and **seed data** using Drizzle ORM (`db/`), Neon Postgres, and the project's `bin/` wrapper scripts.

---

## Part 1: `bin/<script>` to Full Underlying Command Map

Every script in `bin/` loads `.env` / `.env.local` automatically and runs from the project root. Run `./bin/list` anytime to list all scripts, or `./bin/<script> --help` for options.

### Database & Migrations (Drizzle)

| `bin/` Script | Full Underlying Command Executed | Purpose |
| :--- | :--- | :--- |
| `./bin/db-generate <name>` | `npm run db:generate -- --name=<name>` (`drizzle-kit generate --name=<name>`) | Compare `db/schema.ts` against `db/migrations/meta/` snapshots and generate a numbered `.sql` file in `db/migrations/` (does not touch Neon yet) |
| `./bin/db-migrate` | `npm run db:migrate` (`drizzle-kit migrate`) | Connect to Neon via `DATABASE_URL_UNPOOLED` and apply unapplied `.sql` files from `db/migrations/` |
| `./bin/db-push` | `npm run db:push` (`drizzle-kit push`) | Push `db/schema.ts` directly to Neon without generating SQL files (prototyping only) |
| `./bin/db-seed` | `npm run db:seed` (`tsx db/seeds/index.ts`) | Run idempotent database seed script in `db/seeds/index.ts` |
| `./bin/db-check` | `npx drizzle-kit check` | Verify `db/schema.ts` matches the latest snapshot in `db/migrations/meta/` |
| `./bin/db-studio` | `npm run db:studio` (`drizzle-kit studio`) | Open Drizzle Studio visual database browser |

### Neon Postgres CLI

| `bin/` Script | Full Underlying Command Executed | Purpose |
| :--- | :--- | :--- |
| `./bin/neon-status` | `neon me` + `neon status` | Show logged-in Neon user, linked org, project, and active branch |
| `./bin/neon-branch` | `neon branches list` | List all branches in the linked Neon project |
| `./bin/neon-branch <name> [--create]` | `neon checkout <name> [--create]` | Switch to (or create) a Neon branch and pull its env vars into `.env.local` |
| `./bin/neon-env-pull` | `neon env pull` | Refresh Neon connection strings in `.env.local` for the active branch |
| `./bin/neon-inspect [check]` | `NODE_OPTIONS="--dns-result-order=ipv4first" neon inspect db <check>` | Run read-only Neon diagnostics (default: `table-sizes`; also `index-sizes`, `locks`, `calls`, etc.) |

### App, Testing & Verification (`npm-*` / `ci-*` / `health`)

| `bin/` Script | Full Underlying Command Executed | Purpose |
| :--- | :--- | :--- |
| `./bin/npm-dev` | `npm run dev` (`next dev`) | Start Next.js dev server on port `3000` |
| `./bin/npm-build` | `npm run build` (`next build`) | Build production Next.js bundle |
| `./bin/npm-start` | `npm run start` (`next start`) | Start production Next.js server |
| `./bin/npm-lint [--fix]` | `npm run lint` / `npm run lint -- --fix` | Run ESLint (optionally auto-fix) |
| `./bin/npm-typecheck [--typegen]` | `npx tsc --noEmit` (with optional `npx next typegen` first) | Run TypeScript type-check |
| `./bin/npm-test [--watch\|--coverage\|--serial]` | `npx vitest run` / `npm run test:watch` / `npm run test:coverage` / `npx vitest run --no-file-parallelism` | Run Vitest unit, API, and component tests |
| `./bin/ci-check [--build]` | `npm run lint && npx next typegen && npx tsc --noEmit && npx drizzle-kit check && npx vitest run` (plus `npm run build` with `--build`) | Run all local pre-commit checks in one command |
| `./bin/health [port]` | `curl -fsS http://localhost:<port>/api/health` | Probe running app & Neon database connectivity |
| `./bin/list` | *(bash discovery)* | Display all executable `bin/` commands grouped by category |

### Vercel Deployment (`bin/vercel-*`)

| `bin/` Script | Full Underlying Command Executed | Purpose |
| :--- | :--- | :--- |
| `./bin/vercel-login` | `vercel login` + `vercel whoami` | Authenticate Vercel CLI and show active account |
| `./bin/vercel-link` | `vercel link` | Link local workspace to a Vercel project (writes gitignored `.vercel/`) |
| `./bin/vercel-status` | `vercel whoami` + `.vercel` check + `vercel ls` | Check Vercel account, link state, and recent deployments |
| `./bin/vercel-env-pull [--ls]` | `vercel env pull` (or `vercel env ls` with `--ls`) | Pull remote Vercel env vars locally or list remote keys |
| `./bin/vercel-deploy [--prod]` | `./bin/ci-check --build` + `vercel deploy` (`--prod`) | Run checks & build, then deploy Preview or Production |
| `./bin/vercel-logs <url>` | `vercel logs <url>` | Inspect runtime logs for a Vercel deployment |

---

## Part 2: Step-by-Step Database Change Guides

### Scenario A: Create a New Table (Example: `posts`)

1. **Create the table schema file:** `db/schemas/posts.ts`
   ```ts
   import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
   import { users } from "./users";

   export const posts = pgTable("posts", {
     id: serial("id").primaryKey(),
     title: text("title").notNull(),
     authorId: integer("author_id")
       .notNull()
       .references(() => users.id, { onDelete: "cascade" }),
     createdAt: timestamp("created_at").defaultNow().notNull(),
   });

   export type Post = typeof posts.$inferSelect;
   export type NewPost = typeof posts.$inferInsert;
   ```
2. **Export the table from the barrel:** `db/schema.ts`
   ```ts
   export * from "./schemas/users";
   export * from "./schemas/posts";
   ```
3. **Generate the SQL migration:**
   ```bash
   ./bin/db-generate create_posts_table
   ```
   *(Creates `db/migrations/0003_create_posts_table.sql`, updates `db/migrations/meta/_journal.json`, and saves `0003_snapshot.json`.)*
4. **Review the generated SQL** in `db/migrations/0003_create_posts_table.sql`.
5. **Apply the migration to Neon:**
   ```bash
   ./bin/db-migrate
   ```
6. **Verify everything locally & on Neon:**
   ```bash
   ./bin/neon-inspect table-sizes
   ./bin/ci-check
   ```

---

### Scenario B: Add or Update a Column (Example: adding `bio` or updating `users`)

1. **Edit the existing schema file:** `db/schemas/users.ts`
   - **To add a column:**
     ```ts
     bio: text("bio"),
     ```
     > **Warning for existing data:** If the table already has rows in Neon, adding `.notNull()` without `.default(...)` will fail in PostgreSQL. Either make the column nullable first or supply `.default("...")`.
   - **To update a column** (e.g., change type, default, or nullability): modify the column definition in `db/schemas/users.ts`.
   - *(Also update matching TypeScript DTOs in `types/`, Zod schemas in `lib/validations/`, and tests in `tests/` if the column is part of your API/UI.)*
2. **Generate a named SQL migration:**
   ```bash
   ./bin/db-generate add_bio_to_users
   ```
   > **Note on renaming columns:** If you rename a column in TypeScript, `drizzle-kit generate` may ask whether you want to **create** a new column or **rename** the existing one—choose carefully and inspect the generated `.sql` file.
3. **Review the generated SQL** (`ALTER TABLE "users" ADD COLUMN ...;` or `ALTER COLUMN ...;`) inside `db/migrations/`.
4. **Apply to Neon:**
   ```bash
   ./bin/db-migrate
   ```
5. **Verify:**
   ```bash
   ./bin/db-check
   ./bin/ci-check
   ```

---

### Scenario C: Remove a Column (or Drop a Table)

1. **Remove code references first** so TypeScript stays clean:
   - Remove the field from `types/`, `lib/validations/`, `services/`, `components/`, and `tests/`.
2. **Remove the column (or table export) from the schema:**
   - Delete the column property in `db/schemas/users.ts` (or remove the table file + its export in `db/schema.ts`).
   - Update `tests/unit/setup.test.ts` if it asserts the column list on `users`.
3. **Generate the SQL migration:**
   ```bash
   ./bin/db-generate remove_bio_from_users
   ```
4. **Review the generated SQL** in `db/migrations/` (confirm `ALTER TABLE "users" DROP COLUMN "bio";` — remember dropping a column permanently deletes its data in Neon!).
5. **Apply to Neon:**
   ```bash
   ./bin/db-migrate
   ```
6. **Verify everything builds & passes:**
   ```bash
   ./bin/ci-check
   ```

---

### Scenario D: Safe Branch Testing + Seeding (`db/seeds/`)

Before running destructive or complex migrations on `production`, test on a copy-on-write Neon branch:

```bash
# 1. Create and switch to an isolated Neon dev branch
./bin/neon-branch dev --create

# 2. Generate and apply your migration to the dev branch
./bin/db-generate my_schema_change
./bin/db-migrate

# 3. Run seeds and inspect data in Drizzle Studio
./bin/db-seed
./bin/db-studio

# 4. Run full local checks
./bin/ci-check

# 5. Switch back to production when ready to deploy
./bin/neon-branch production
```
