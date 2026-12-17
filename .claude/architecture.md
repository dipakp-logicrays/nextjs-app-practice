# Architecture

## Directory Structure

Root-level Next.js App Router structure (`@/*` maps to `./*` in `tsconfig.json`, no `src/` directory):

- `app/` — App Router entrypoints, layouts, global CSS tokens (`app/globals.css`)
- `app/(dashboard)/` — Route group sharing the responsive Dashboard/Sidebar shell (`layout.tsx`, `page.tsx`, feature pages like `users/page.tsx`)
- `app/api/` — Next.js Route Handlers (REST endpoints returning consistent JSON `{ data, meta, error }`)
- `bin/` — Executable CLI wrapper scripts (`bin/list`, `bin/npm-*`, `bin/db-*`, `bin/neon-*`, `bin/ci-check`, `bin/health`)
- `components/ui/` — Reusable design-system primitives (`Button`, `Input`, `Modal`, `Table`, `Pagination`)
- `components/layout/` — Shared chrome (`Sidebar`, `MobileNav`, `PageHeader`)
- `components/<feature>/` — Feature-specific UI components (e.g., `components/users/`)
- `db/` — Drizzle client (`db/index.ts`), schema barrel (`db/schema.ts`), table schemas (`db/schemas/`), SQL migrations (`db/migrations/`), and seeds (`db/seeds/`)
- `lib/api/` — Client fetchers and server API response/error helpers
- `lib/utils/` — Pure formatting and helper utilities (`cn`, date/phone/BAN formatting)
- `lib/validations/` — Zod schemas for request payloads, query params, and forms
- `services/` — Server-side business logic and Drizzle database queries
- `hooks/` — Client-side React hooks (e.g., `useDebounce`)
- `types/` — Shared TypeScript interfaces and API DTOs
- `tests/` — Automated tests (`tests/unit/`, `tests/api/`, `tests/components/`)
- `docs/` — Setup and CLI reference guides

## Patterns Used
- **Service Layer (`services/`):** Route Handlers and Server Components call service functions instead of embedding complex Drizzle queries directly in routes/UI.
- **Validation & DTOs (`lib/validations/`, `types/`):** Zod schemas validate input at API/form boundaries and share inferred types across client and server.
- **Repository / ORM Layer (`db/`):** Drizzle ORM (`drizzle-orm/node-postgres`) with `pg` Pool (`globalThis` singleton in dev) and IPv4-first DNS ordering (`dns.setDefaultResultOrder("ipv4first")`).
- **Route Groups (`app/(dashboard)/`):** Group dashboard views under a shared responsive shell without polluting URL paths.

## Conventions
- One primary responsibility per module; keep components small and focused.
- Tests mirror source structure under `tests/`.
- Route Handlers never talk to Drizzle directly if business logic exists—delegate to `services/`.
- Always pass `--name=<description>` to `npm run db:generate` for readable migration filenames.

## Key Integrations
- **Next.js `16.5.3`:** App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`.
- **Neon Postgres (`users` project):** Managed PostgreSQL with `DATABASE_URL` (pooled) for runtime and `DATABASE_URL_UNPOOLED` (direct) for Drizzle migrations.
- **Tailwind CSS v4:** Configured via `@tailwindcss/turbopack` and `@theme inline` tokens in `app/globals.css`.
