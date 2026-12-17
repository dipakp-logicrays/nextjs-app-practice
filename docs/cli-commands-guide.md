# CLI Commands Guide (Development, DB Schema, Migrations, Neon & Deployment)

Quick reference of the day-to-day commands used in `my-first-next-app` (also available as short `bin/` wrappers—run `bin/list` to view all commands).

---

## 1. Local Development Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js development server (Turbopack) at `http://localhost:3000` |
| `npm run lint` | Run ESLint across the project |
| `npx tsc --noEmit` | Run TypeScript type-checking without emitting files |
| `npm run build` | Build production bundle (validates Server Components, types, and assets) |
| `npm run start` | Run the production Next.js server locally (after `npm run build`) |

---

## 2. Database Schema & Migration Commands (Drizzle)

| Command | Purpose | When to use |
| :--- | :--- | :--- |
| `npm run db:generate -- --name=<name>` | Generate a descriptively named SQL migration in `db/migrations/` from `db/schema.ts` | After editing `db/schemas/*.ts` (or `bin/db-generate <name>`) |
| `npm run db:migrate` | Apply pending SQL migrations from `db/migrations/` to Neon | Standard workflow for dev branches & production deploys (or `bin/db-migrate`) |
| `npm run db:push` | Push `db/schema.ts` directly to Neon without creating SQL files | Quick prototyping on a personal `dev` branch (or `bin/db-push`) |
| `npm run db:seed` | Run database seed script (`db/seeds/index.ts`) | Seeding initial or demo records (or `bin/db-seed`) |
| `npm run db:studio` | Launch Drizzle Studio (visual web UI to view/edit rows) | Inspecting or seeding data locally (or `bin/db-studio`) |

### Typical Schema Change Workflow

```bash
# 1. Edit db/schemas/*.ts
# 2. Generate a named SQL migration
bin/db-generate describe_your_change

# 3. Inspect generated SQL under db/migrations/
# 4. Apply migration to your active Neon branch
bin/db-migrate

# 5. Verify with lint, TypeScript, Drizzle check, and tests
bin/ci-check
```

---

## 3. Neon CLI Commands (Branching, Env, Inspection & Infra)

> **Tip:** If your local machine lacks IPv6 outbound routing and a `neon inspect` command hits `EAFNOSUPPORT`, prefix it with `NODE_OPTIONS=--dns-result-order=ipv4first`.

### Status & Account
| Command | Purpose |
| :--- | :--- |
| `neon me` | Show currently authenticated Neon user & profile |
| `neon login` | Sign in to Neon via browser OAuth |
| `neon status` | Show current linked org, project, branch, and config status |
| `neon projects list` | List your Neon projects |

### Branch-First Development Workflow
| Command | Purpose |
| :--- | :--- |
| `neon branches list` | List all database branches in the linked project |
| `neon checkout dev --create` | Create a `dev` branch (using `neon.ts` policy), pin it in `.neon`, and pull its env vars into `.env.local` |
| `neon checkout production` | Switch `.neon` and `.env.local` back to the `production` branch |
| `neon env pull` | Re-fetch env vars (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, etc.) for the pinned branch |
| `neon diff` | Show SQL schema diff between the current branch and its parent branch |

### Database Inspection & Diagnostics
| Command | Purpose |
| :--- | :--- |
| `neon inspect db table-sizes` | List tables and storage sizes on the active branch |
| `neon inspect db index-sizes` | Check index sizes |
| `neon inspect db unused-indexes` | Find unused indexes |
| `neon inspect db long-running-queries` | Check slow/blocked queries |
| `neon inspect db locks` | Inspect active Postgres locks |

### Neon Infrastructure-as-Code (`neon.ts`)
| Command | Purpose |
| :--- | :--- |
| `neon config plan` | Dry-run preview of changes declared in `neon.ts` |
| `neon deploy` | Apply `neon.ts` service/branch config to the current Neon branch |

### Skills & MCP Maintenance
| Command | Purpose |
| :--- | :--- |
| `neon skills status --global` | Check if user-level Neon agent skills are up to date |
| `neon skills update --global -y` | Update user-level Neon agent skills |

---

## 4. Production Deployment Workflow

### Environment Variables Required in Hosting (e.g., Vercel)
Set these in your hosting dashboard (never commit `.env.local`; see `.env.example`):
- `DATABASE_URL` — Neon **pooled** connection string (used at runtime by Next.js)
- `DATABASE_URL_UNPOOLED` — Neon **direct** connection string (used by `drizzle-kit migrate` during deploy/CI)
- `NEON_AUTH_BASE_URL` — Neon Auth endpoint URL for your target branch
- `NEON_AUTH_JWKS_URL` — Neon Auth JWKS URL
- `NEON_AUTH_COOKIE_SECRET` — 32+ character random secret (`openssl rand -base64 32`) used at build time and runtime

### Standard Pre-Deploy Checklist

```bash
# 1. Switch to or target your production Neon branch when deploying
#    (In CI/Vercel, DATABASE_URL and DATABASE_URL_UNPOOLED point to production)

# 2. Apply pending database migrations before starting the new app version
npm run db:migrate

# 3. Verify lint, types, and production build
npm run lint
npx tsc --noEmit
npm run build

# 4. Start production server (for self-hosted Node environments)
npm run start
```

### Safe Feature-Branch + Preview Flow
1. Create a Git branch and matching Neon branch:
   ```bash
   git checkout -b feat/add-posts
   neon checkout feat-add-posts --create
   ```
2. Edit `db/schemas/*.ts` (re-exported by `db/schema.ts`), run `bin/db-generate` and `bin/db-migrate` against the isolated `feat-add-posts` DB branch.
3. Test locally with `npm run dev` or `npm run db:studio`.
4. Commit your code and `db/migrations/` files (never `.env.local` or `.neon`).
5. Run `bin/db-migrate` against `production` when deploying, then switch back locally:
   ```bash
   neon checkout production
   ```

---

## 5. Vercel CLI Wrapper Commands (`bin/vercel-*`)

See [Vercel Deployment Setup Guide](./vercel-project-setup.md) and [End-to-End Deployment Guide](./deployment.md) for the full setup and release steps.

| Script | Full Underlying Command | Purpose |
| :--- | :--- | :--- |
| `bin/vercel-login` | `vercel login` + `vercel whoami` | Authenticate Vercel CLI and show active user |
| `bin/vercel-link` | `vercel link` | Link local workspace to a Vercel project |
| `bin/vercel-status` | `vercel whoami` + `vercel ls` | Check account, `.vercel` link state, and deployments |
| `bin/vercel-env-pull` | `vercel env pull` (or `vercel env ls` with `--ls`) | Pull remote env vars or list configured keys |
| `bin/vercel-deploy` | `bin/ci-check --build` + `vercel deploy` (`--prod`) | Run checks & build, then deploy Preview or Production |
| `bin/vercel-logs` | `vercel logs <url>` | View runtime logs for a Vercel deployment |
