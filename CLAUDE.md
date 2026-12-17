# my-first-next-app

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Neon Postgres + Drizzle ORM application.

## Feature Development

For any feature or change beyond a simple fix, use the `hcf:plan-create` skill to trigger the autonomous development workflow. Never use built-in plan mode. After writing a plan, ask the user if they want to execute it, and provide the command to run it later with the `hcf:plan-orchestrate` skill.

Use this workflow for: new features, multi-file changes, anything requiring multiple steps or tests.

Skip for: quick bug fixes, single-line changes, questions, documentation. When skipped, still ensure appropriate tests exist for any added functionality.

### hcf plan-create — branch from `main` (this project only)

When creating a plan with `hcf:plan-create` in this repository, **override its branch-creation step** so new branches always start from freshly pulled `main` (never from whatever leftover branch HEAD happens to be on):

```bash
git checkout main && git pull origin main
git checkout -b <type>/<short-desc>
```

- Base branch is **`main`** (there is no `develop` branch).
- Default type prefix is `feature/` (e.g., `feature/<plan-name>`), or any standard prefix (`bugfix/`, `bug/`, `hotfix/`, `release/`, `chore/`, `refactor/`, `docs/`, `test/`, `style/`, `perf/`, `build/`, `ci/`, `config/`, `security/`, `spike/`, `experiment/`, `revert/`).
- Plan directory uses plain kebab-case without any ticket prefix: `.claude/plans/<short-desc>/`.

### hcf plan-orchestrate — branch check & per-task commit overrides (this project only)

- **Branch check override:** Accept any branch `<type>/<plan-name>` (not only `feature/<plan-name>`) as valid as long as it ends with `<plan-name>`.
- **Commit per task, not once at the end:** Override `plan-orchestrate`'s single end-of-plan commit step. **Commit each task separately as it completes** once its tests pass, describing what that task changed by component (fall back to one commit per batch only when tasks in that batch touch the same files; **never** use `git stash` to force a split, and never commit failing tests). Push and PR creation still require explicit user approval.
- **Parallel worker git safety:** `tdd-worker` agents share one working tree and must **never** run repository-wide git commands (`git stash`, `git checkout`, `git reset`, `git clean`, or branch operations). Workers run read-only git (`status`, `diff`, `log`) only; the orchestrator handles commits.

## Tech Stack

- **Language**: TypeScript `^5` (Node.js `22.24.0`, `strict: true`)
- **Framework**: Next.js `16.5.3` (App Router, `cacheComponents: true`, Tailwind CSS `4.3.3`)
- **Database & Auth**: Neon Postgres + Drizzle ORM `0.45.4` (`pg`, `drizzle-kit`) + Neon Auth (`@neon/auth` Managed Better Auth)
- **Hosting**: Vercel (GitHub integration + `vercel.json` + `bin/vercel-*` CLI wrappers)
- **Testing**: Vitest + `@testing-library/react` (target 80% coverage)
- **Linting**: ESLint `^10` (`eslint-config-next`)

## Core Principles

- Follow clean separation of concerns: UI (`app/`, `components/`), validation (`lib/validations/`), business logic (`services/`), and persistence (`db/`, `db/migrations/`, `db/seeds/`).
- Wrap dynamic uncached Server Component DB queries in `<Suspense>` for `cacheComponents: true`.
- Never expose sensitive fields (like `users.password`) or `.env*` secrets.
- Always generate named Drizzle migrations (`npm run db:generate -- --name=...`).

## Project Structure

Root-level layout (`@/*` -> `./*`): `app/` (pages, `(dashboard)/`, `auth/`, `api/`, `api/auth/`), `proxy.ts`, `bin/` (`npm-*`, `db-*`, `neon-*`, `vercel-*`, `ci-check`, `list`), `components/` (`ui/`, `auth/`, `layout/`, `users/`), `db/` (`index.ts`, `schema.ts`, `schemas/`, `migrations/`, `seeds/`), `lib/` (`api/`, `auth/`, `utils/`, `validations/`), `services/`, `hooks/`, `types/`, `tests/`, `docs/`, `vercel.json`, and `.env.example`.

## Commands

```bash
# Run tests (parallel)
npx vitest run

# Lint & TypeScript check
npm run lint && npx tsc --noEmit

# Start dev server
npm run dev

# Database migrations
npm run db:generate -- --name=<migration_name>
npm run db:migrate
```

## Key Rules

- Keep `AGENTS.md` Next.js-managed blocks intact; Antigravity workspace rules live in `GEMINI.md`.
- Validate all API request bodies and query params with Zod.
- Keep `db/index.ts` using pooled `DATABASE_URL` and `drizzle.config.ts` using `DATABASE_URL_UNPOOLED`.
- Keep `@neon/auth` client (`createAuthClient()` in `lib/auth/client.ts`) zero-arg, never call `betterAuth()` directly, and enforce `requireAuthenticatedUser()` inside protected `/api/*` handlers independently of `proxy.ts`.
- Wrap `await params` and `useSearchParams()` inside `<Suspense>` (required by `cacheComponents: true`).
- Run `./bin/ci-check --build` (or `npm run lint`, `npx tsc --noEmit`, tests, and build) before committing or deploying.

## Vercel Deployment & Hosting Rules

- **Production build & verification gate:** Always verify with `./bin/ci-check --build` (or `./bin/vercel-deploy --prod`) before deploying to Vercel Production (`vercel.json` runs `npm ci` and `npm run build`).
- **Required Vercel environment variables:** Ensure `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, and `NEON_AUTH_COOKIE_SECRET` (32+ chars — required at both build time and runtime by `createNeonAuth()`) are set in Vercel Environment Variables and match `.env.example`.
- **Database migrations run explicitly:** Vercel builds do not run schema migrations; run `./bin/db-migrate` against the production Neon branch before promoting changes that depend on new tables or columns.
- **Neon Auth trusted domains:** Any new Vercel production or preview domain must be registered on Neon Auth (`neon neon-auth domain add https://<origin>`, scheme included, no trailing slash).
- **Local secrets & state:** Never commit `.env.local`, `.neon`, or `.vercel/` (only non-secret `.env.example` and `vercel.json` are tracked). See `docs/vercel-project-setup.md` and `docs/deployment.md`.

## Git & GitHub Rules

### Branching Model & Naming
- **Single long-lived branch:** `main` (there is no `develop` branch).
- **Always branch from freshly pulled `main`:** `git checkout main && git pull origin main && git checkout -b <type>/<short-desc>`.
- **Branch format:** `<type>/<short-desc>` (lowercase kebab-case, no spaces, no Jira IDs). Allowed `<type>` prefixes: `feature/`, `bugfix/`, `bug/`, `hotfix/`, `release/`, `chore/`, `refactor/`, `docs/`, `test/`, `style/`, `perf/`, `build/`, `ci/`, `config/`, `security/`, `spike/`, `experiment/`, `revert/`.
- **Never** commit feature/plan work directly to `main`, never force-push, never merge PRs, and never delete branches unless explicitly asked.

### Commits & Outward-Facing Artifacts
- **No AI attribution anywhere:** Never add `Co-Authored-By: Claude ...` (or any AI co-author trailer) to commits, and never add `🤖 Generated with ...` or AI-generated footers in commits, PR titles, PR bodies, or any other artifact.
- **No internal tracking IDs:** Never reference internal HCF plan task numbers (`Task 001`, `batch 2`, `001 -> 003`), plan directory names, or `.claude/plans/...` paths in source code, code comments, commit messages, PR titles/bodies, release notes, or CHANGELOG entries. Describe work by **component and outcome** instead. (Only `.claude/plans/` files themselves are exempt.)
- **Review before committing:** Always check current branch, `git status`, and `git diff` before committing. Never commit `.env*` or `.neon` or store/commit git tokens (use configured SSH/credential helpers).

### GitHub Pull Requests
- Only commit, push (`git push -u origin <branch>`), or open/edit a PR when the user explicitly asks.
- **PRs always target `main`:**
  ```bash
  gh pr create --base main --head <branch> \
    --title "<concise summary>" \
    --body "<summary, verification performed, risks>"
  ```
- **Never merge PRs** autonomously.

## Detailed Configuration

Project configuration files are in `.claude/`:
- `architecture.md` - Directory structure and technical patterns
- `testing.md` - Test configuration and TDD commands
- `code-standards.md` - Coding conventions and security rules
