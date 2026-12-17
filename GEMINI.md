# Workspace Rules for Antigravity (`agy`)

This file is the always-on project rule file for Antigravity in `my-first-next-app`.
(`AGENTS.md` contains Next.js-managed blocks updated by `next dev`—do not remove those blocks.)

## Tech Stack & Environment
- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`) + React `19.3.1`
- **Language:** TypeScript (`strict: true`, `@/*` alias mapped to `./*` in `tsconfig.json`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`, design tokens in `app/globals.css`)
- **Database & Auth:** Neon Postgres + Drizzle ORM (`drizzle-orm/node-postgres` + `pg`) + Neon Auth (`@neon/auth` Managed Better Auth)
- **Hosting:** Vercel (`vercel.json`, `bin/vercel-*` CLI scripts)

## Directory Structure & Separation of Concerns
Follow the project layout documented in `.claude/architecture.md`:
- `app/` — App Router pages, `(dashboard)/`, `auth/`, and `app/api/` Route Handlers (including `app/api/auth/[...path]/route.ts`)
- `proxy.ts` — Next.js 16 route protection middleware (`auth.middleware()`)
- `bin/` — Executable CLI wrappers (`npm-*`, `db-*`, `neon-*`, `vercel-*`, `ci-check`, `health`, `list`)
- `components/` — Split into `ui/` (reusable primitives), `auth/` (`AuthViewClient`, `AuthPageContent`), `layout/` (sidebar/nav/session controls/shell), and feature folders (`components/users/`)
- `lib/` — Split into `api/` (fetch/response helpers), `auth/` (`server.ts`, `client.ts`, `session.ts`), `utils/` (formatters, `cn`), and `validations/` (Zod schemas)
- `services/` — Server-side business logic and Drizzle queries (do not put complex DB logic directly inside Route Handlers or React components)
- `db/` — Drizzle client (`db/index.ts`), barrel (`db/schema.ts`), table schemas (`db/schemas/`), SQL migrations (`db/migrations/`), and seed scripts (`db/seeds/`)
- `hooks/` — Client-side React hooks
- `types/` — Shared TypeScript interfaces and DTOs
- `tests/` — Automated tests mirroring source folders (`unit/`, `api/`, `components/`)

## Next.js & Database Rules
1. **Next.js 16 Docs:** Check `node_modules/next/dist/docs/` before using unfamiliar Next.js 16 APIs.
2. **Cache Components & Suspense:** `cacheComponents: true` is enabled in `next.config.ts`. Wrap dynamic uncached Server Component DB reads, `await params`, and `useSearchParams()` inside `<Suspense>` (and do not export `dynamic` or `runtime = 'edge'`).
3. **Server vs Client:** Default to Server Components; add `"use client"` only on interactive leaf components. Keep `createAuthClient()` zero-arg in `lib/auth/client.ts` and enforce `requireAuthenticatedUser()` in protected `/api/*` handlers independently of `proxy.ts`.
4. **Neon Connections:** Use pooled `DATABASE_URL` in `db/index.ts` and direct `DATABASE_URL_UNPOOLED` in `drizzle.config.ts`. Keep `dns.setDefaultResultOrder("ipv4first")` in both so Node avoids IPv6 `EAFNOSUPPORT` errors on hosts without IPv6 routing.
5. **Named Migrations:** Always generate descriptive Drizzle migrations with `npm run db:generate -- --name=<snake_case_name>` (`bin/db-generate`), review the SQL under `db/migrations/`, then run `npm run db:migrate` (`bin/db-migrate`).
6. **Secrets & Sensitive Data:** Never print, log, or commit values from `.env*`, `.neon`, or `.vercel/`. Never return sensitive columns (e.g., `users.password`) in API responses or client props. Only non-secret `.env.example` is tracked.

## Vercel Deployment & Hosting Rules
- **Verify before deploying:** Run `./bin/ci-check --build` (or deploy via `./bin/vercel-deploy --prod`) before releasing to Vercel Production (`vercel.json` builds with `npm ci` and `npm run build`).
- **Required Vercel env vars:** Keep `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_COOKIE_SECRET` (32+ chars required at build & runtime) configured in Vercel Environment Variables matching `.env.example`.
- **Apply migrations before promoting:** Run `./bin/db-migrate` against the target Neon branch before deploying schema-dependent code to production.
- **Neon Auth trusted domains:** Register any new Vercel production or preview origin with `neon neon-auth domain add https://<origin>` (no trailing slash). See `docs/vercel-project-setup.md` and `docs/deployment.md`.

## Quality, Testing & Planning Workflow
- Follow `.claude/code-standards.md` and `.claude/testing.md` (TDD with Vitest, target 80% coverage).
- Before finishing code changes, verify with `npm run lint` and `npx tsc --noEmit` (plus tests once configured).
- For multi-file features, use `hcf:plan-create` and `hcf:plan-orchestrate` (plans stored under `.claude/plans/<short-desc>/`).

## Git, Branching & GitHub Rules
- **Base branch (`main`):** There is no `develop` branch. Always create new feature/topic branches from freshly pulled `main`:
  `git checkout main && git pull origin main && git checkout -b <type>/<short-desc>`
- **Branch naming:** `<type>/<short-desc>` in kebab-case (no Jira IDs). Allowed prefixes: `feature/`, `bugfix/`, `bug/`, `hotfix/`, `release/`, `chore/`, `refactor/`, `docs/`, `test/`, `style/`, `perf/`, `build/`, `ci/`, `config/`, `security/`, `spike/`, `experiment/`, `revert/`.
- **Branch protection & approvals:** Never force-push, never merge PRs, and never delete branches unless explicitly asked. Only commit, push (`git push -u origin <branch>`), or open PRs when the user explicitly asks (always target `--base main`).
- **HCF `plan-create` & `plan-orchestrate` overrides:**
  - `plan-create` branches from freshly pulled `main` (not leftover HEAD) and uses `.claude/plans/<short-desc>/` without Jira prefixes.
  - `plan-orchestrate` accepts any `<type>/<plan-name>` branch ending with `<plan-name>`, commits **per task** (or per batch if tasks touch the same files) once tests pass, never uses `git stash` to split commits, and never commits failing tests.
  - Parallel `tdd-worker` agents must **never** run repo-wide git commands (`git stash`, `git checkout`, `git reset`, `git clean`, or branch ops)—read-only git (`status`, `diff`, `log`) only.
- **Clean commits & PRs (no AI attribution / no internal tracking IDs):**
  - Never add `Co-Authored-By: Claude ...` or any AI co-author/generated footer in commits, PR titles, PR bodies, or other artifacts.
  - Never mention internal HCF tracking (`Task 001`, `batch 2`, `.claude/plans/...`, plan directory names) in source code, comments, commit messages, PRs, or release notes—describe changes by component and outcome.
- **Auth:** Use configured SSH keys/credential helpers; never store or commit git tokens.
