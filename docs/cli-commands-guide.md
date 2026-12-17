# CLI Commands Guide (Development, DB Schema, Migrations, Neon & Deployment)

Quick reference of the day-to-day commands used in `my-first-next-app`.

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
| `npm run db:generate -- --name=<name>` | Generate a descriptively named SQL migration in `drizzle/` from `db/schema.ts` | After editing `db/schema.ts` (e.g., `--name=add_password_to_users`) |
| `npm run db:migrate` | Apply pending SQL migrations from `drizzle/` to Neon | Standard workflow for dev branches & production deploys |
| `npm run db:push` | Push `db/schema.ts` directly to Neon without creating SQL files | Quick prototyping on a personal `dev` branch |
| `npm run db:studio` | Launch Drizzle Studio (visual web UI to view/edit rows) | Inspecting or seeding data locally |

### Typical Schema Change Workflow

```bash
# 1. Edit db/schema.ts
# 2. Generate a named SQL migration
npm run db:generate -- --name=describe_your_change

# 3. Inspect generated SQL under drizzle/
# 4. Apply migration to your active Neon branch
npm run db:migrate

# 5. Verify with TypeScript + build
npx tsc --noEmit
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
Set these in your hosting dashboard (never commit `.env.local`):
- `DATABASE_URL` — Neon **pooled** connection string (used at runtime by Next.js)
- `DATABASE_URL_UNPOOLED` — Neon **direct** connection string (used by `drizzle-kit migrate` during deploy/CI)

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
2. Edit `db/schema.ts`, run `npm run db:generate` and `npm run db:migrate` against the isolated `feat-add-posts` DB branch.
3. Test locally with `npm run dev` or `npm run db:studio`.
4. Commit your code and `drizzle/` migration files (never `.env.local` or `.neon`).
5. Run `npm run db:migrate` against `production` when deploying, then switch back locally:
   ```bash
   neon checkout production
   ```
