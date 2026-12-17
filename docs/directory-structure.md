# Directory Structure & Architecture Conventions

This document defines the finalized folder layout, file placement rules, import conventions, Design System token usage, API response envelope, and feature-module extension guide for `my-first-next-app`.

The project uses a **root-level Next.js App Router layout** (no `src/` directory) with `@/*` mapped to `./*` in `tsconfig.json`.

---

## Core Directories

Every core directory listed below exists in the repository and serves a single, well-defined architectural responsibility:

| Directory | Purpose | Status / Contents |
| :--- | :--- | :--- |
| `app/` | Next.js App Router root entrypoints, global CSS, and root layout | Implemented (`layout.tsx`, `globals.css`) |
| `app/(dashboard)/` | Route group sharing the responsive dashboard shell without adding URL segments | Implemented (`layout.tsx`, `page.tsx`, `users/page.tsx`) |
| `app/api/` | REST Route Handlers delegating business logic to `services/` | Implemented (`health/route.ts`); upcoming (`users/`) |
| `bin/` | Executable CLI wrapper scripts for dev, DB, Neon, and checks | Implemented (`list`, `npm-*`, `db-*`, `neon-*`, `ci-check`, `health`) |
| `components/` | Top-level React component modules grouped by layer/domain | Implemented |
| `components/ui/` | Reusable Design System primitives and barrel export | Implemented (`Button`, `Input`, `Modal`, `Pagination`, `index.ts`); upcoming (`Table`) |
| `components/layout/` | Shared application chrome (sidebar, mobile drawer, shell) | Implemented (`DashboardShell`, `Sidebar`, `MobileNav`, `NavLinks`); upcoming (`PageHeader`) |
| `components/users/` | Feature-specific UI components for the Users domain | Implemented (`UsersToolbar`); upcoming CRUD table, form, and modal components |
| `db/` | Drizzle client singleton, schema barrel, migrations, and seeds | Implemented (`index.ts`, `schema.ts`) |
| `db/schemas/` | Modular Drizzle PostgreSQL table files re-exported by `db/schema.ts` | Implemented (`users.ts` — will expand in Users CRUD phase) |
| `db/migrations/` | Generated SQL migrations (`0000_...`, `0001_...`) and `meta/` snapshots | Implemented |
| `db/seeds/` | Idempotent database seed scripts (`npm run db:seed` / `bin/db-seed`) | Implemented (`index.ts`) |
| `hooks/` | Shared client-side React hooks | Initialized (`.gitkeep`); upcoming (`useDebounce.ts`) |
| `lib/` | Shared helper libraries grouped by concern (`api/`, `utils/`, `validations/`) | Implemented |
| `lib/api/` | Server API response envelope helpers and upcoming client fetchers | Implemented (`response.ts`) |
| `lib/utils/` | Pure utility functions (class merging, date/phone/BAN formatting) | Implemented (`cn.ts`, `formatters.ts`) |
| `lib/validations/` | Zod schemas for query parameters, request payloads, and forms | Implemented (`pagination.ts`); upcoming (`user.ts`) |
| `services/` | Server-side business logic and Drizzle database queries | Implemented (`health.service.ts`); upcoming (`user.service.ts`) |
| `types/` | Shared TypeScript interfaces, DTOs, and API contracts | Implemented (`api.ts`, `user.ts`) |
| `tests/` | Automated Vitest test suites mirroring the source tree | Implemented (`setup.ts`) |
| `tests/unit/` | Node-environment unit tests for `lib/`, `services/`, `types/`, and docs | Implemented |
| `tests/api/` | Node-environment tests for `app/api/` Route Handlers | Implemented (`health.test.ts`) |
| `tests/components/` | jsdom-environment tests using `@testing-library/react` for UI and pages | Implemented |
| `docs/` | Project setup, CLI, and architecture documentation | Implemented |

---

## Implemented vs. Upcoming Files

Distinguishing what is currently in the repository from upcoming feature work (starting with Users CRUD):

### Currently Implemented

- **App Router & Routes:**
  - `app/layout.tsx` (loads `Geist` and `Geist_Mono`, sets root metadata)
  - `app/globals.css` (Tailwind CSS v4 + Design System tokens and typography utilities)
  - `app/(dashboard)/layout.tsx` (wraps dashboard views in `DashboardShell`)
  - `app/(dashboard)/page.tsx` (Dashboard overview page)
  - `app/(dashboard)/users/page.tsx` (Starter Users page with header, toolbar, and desktop/mobile empty states)
  - `app/api/health/route.ts` (`GET /api/health` database connectivity check)
- **UI Primitives (`components/ui/`):**
  - `Button.tsx`, `Input.tsx`, `Modal.tsx`, `Pagination.tsx`, and barrel `index.ts`
- **Layout Chrome (`components/layout/`):**
  - `DashboardShell.tsx`, `Sidebar.tsx`, `MobileNav.tsx`, `NavLinks.tsx`
- **Feature Components (`components/users/`):**
  - `UsersToolbar.tsx` (search input and Create User trigger)
- **Data, Services, Validations, Utilities & Types:**
  - `db/index.ts`, `db/schema.ts`, `db/schemas/users.ts`, `db/migrations/`, `db/seeds/index.ts`
  - `services/health.service.ts`
  - `lib/api/response.ts`
  - `lib/utils/cn.ts`, `lib/utils/formatters.ts`
  - `lib/validations/pagination.ts`
  - `types/api.ts`, `types/user.ts`

### Upcoming (Users CRUD & Shared Enhancements)

- **UI & Layout:** `components/ui/Table.tsx`, `components/layout/PageHeader.tsx`
- **Users Feature UI (`components/users/`):** user data table, mobile card list, create/edit modal form, delete confirmation dialog
- **Hooks (`hooks/`):** `hooks/useDebounce.ts` (and any feature-specific query hooks)
- **Database & Services:** Extending `db/schemas/users.ts` (`firstName`, `lastName`, `dateOfBirth`, `phoneNumber`, `bankAccountNumber`, `updatedAt`), `services/user.service.ts`, numbered Drizzle migration in `db/migrations/`
- **Validations & API Routes:** `lib/validations/user.ts`, `app/api/users/route.ts`, `app/api/users/[id]/route.ts`, and optional client fetcher module under `lib/api/`

---

## File Placement & Naming Conventions

### Naming Rules

| Category | Convention | Examples |
| :--- | :--- | :--- |
| React components & component files | `PascalCase` | `Button.tsx`, `DashboardShell.tsx`, `UsersToolbar.tsx` |
| TypeScript interfaces & type aliases | `PascalCase` | `ApiResponse`, `PaginationMeta`, `UserDto`, `UserInput` |
| Functions, hooks, methods & variables | `camelCase` | `checkDatabaseHealth`, `formatDateDDMMYYYY`, `useDebounce.ts` |
| Constants & environment variables | `SCREAMING_SNAKE_CASE` | `NAV_ITEMS`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED` |
| Non-component files & folders | `kebab-case` | `health.service.ts`, `api-response.test.ts`, `directory-structure.md` |
| Drizzle SQL migrations | Numbered `snake_case` via `--name` | `npm run db:generate -- --name=extend_users_profile_fields` |

### Placement Rules

1. **Server Components by Default:** Keep files in `app/` as Server Components. Add `"use client"` only to interactive leaf components (e.g., `UsersToolbar.tsx`, `Sidebar.tsx`, `MobileNav.tsx`, `Modal.tsx`).
2. **Route Handlers Stay Thin:** Files in `app/api/**/route.ts` parse/validate input with Zod (`lib/validations/`), delegate queries and business logic to `services/`, and return responses using `lib/api/response.ts`.
3. **Modular Schemas:** Define each database table in `db/schemas/<entity>.ts` and re-export it from `db/schema.ts`.
4. **Never Expose Sensitive Columns:** Omit columns such as `users.password` from API responses and serialized Server Component props.
5. **Test Mirroring:** Place tests in `tests/unit/` (mirroring `lib/`, `services/`, `types/`), `tests/api/` (mirroring `app/api/`), and `tests/components/` (mirroring `components/` and `app/(dashboard)/`).

---

## Import Conventions

- **Use `@/*` for cross-directory imports:**
  - `import { Button, Input } from "@/components/ui";`
  - `import { errorResponse, successResponse } from "@/lib/api/response";`
  - `import { cn } from "@/lib/utils/cn";`
  - `import { db } from "@/db";`
  - `import { users } from "@/db/schema";`
- **Use relative imports only within the same module folder:** e.g., `./NavLinks` inside `components/layout/Sidebar.tsx`, or `./schemas/users` inside `db/schema.ts`.
- **Use barrel exports cleanly:** Import UI primitives from `@/components/ui` and database schemas/types from `@/db/schema`.

---

## Design System Token Usage

Design tokens are defined in `app/globals.css` using CSS custom properties in `:root` and mapped to Tailwind CSS v4 utilities via `@theme inline`:

- **Semantic Surfaces:** `bg-background` (`#f8fafc`), `text-foreground` (`#0f172a`), `bg-surface` (`#ffffff`), `border-border` (`#e2e8f0`).
- **Color Scales (`50`–`900`):** `primary-*` (Indigo), `success-*` (Green), `info-*` (Blue), `warning-*` (Amber), `danger-*` (Red), and `neutral-*` (Slate).
- **Fonts:** `--font-sans` (`var(--font-geist-sans)`) and `--font-mono` (`var(--font-geist-mono)`).
- **Typography Classes:** Use `.text-h1` through `.text-h6`, `.text-subtitle-1`, `.text-subtitle-2`, `.text-body-1`, `.text-body-2`, `.text-button`, `.text-caption`, and `.text-overline` instead of ad-hoc font sizes and line heights.
- **Class Merging:** Always use `cn(...)` from `@/lib/utils/cn` when composing conditional or caller-supplied `className` props.

---

## API Response Envelope

All REST endpoints under `app/api/` return the consistent JSON envelope defined in `types/api.ts` and constructed via `lib/api/response.ts`:

```ts
export interface ApiResponse<T, M = Record<string, unknown>> {
  data: T | null;
  meta?: M;
  error: ApiError | null;
}
```

- **Success (`successResponse(data, { status, meta })`):** Sets `data` to the payload, optionally includes `meta` (such as `PaginationMeta`: `{ page, pageSize, total, totalPages }`), and sets `error: null`.
- **Error (`errorResponse({ code, message, details }, status)`):** Sets `data: null` and `error` to a structured `ApiError` (`{ code, message, details? }`) with an appropriate HTTP status code (e.g., `400`, `404`, `422`, `503`).

---

## How Upcoming Feature Modules Plug In (Users CRUD Example)

When adding a new feature module such as **Users CRUD**, follow this end-to-end slice across directories:

1. **Database (`db/`):**
   - Extend `db/schemas/users.ts` (re-exported by `db/schema.ts`), and generate a named migration in `db/migrations/` with `npm run db:generate -- --name=extend_users_profile_fields` (`bin/db-generate`).
2. **Types & Validation (`types/` & `lib/validations/`):**
   - Reuse/extend DTOs in `types/user.ts` and add Zod input schemas in `lib/validations/user.ts` alongside `paginationSchema` in `lib/validations/pagination.ts`.
3. **Service Layer (`services/`):**
   - Implement `services/user.service.ts` for Drizzle queries, pagination, search filtering, sorting, and uniqueness checks (always omitting `users.password` from returned projections).
4. **API Route Handlers (`app/api/`):**
   - Create `app/api/users/route.ts` (`GET`, `POST`) and `app/api/users/[id]/route.ts` (`GET`, `PATCH`, `DELETE`) using Zod validation, `user.service.ts`, and `successResponse` / `errorResponse`.
5. **Hooks & UI Components (`hooks/`, `components/`):**
   - Add `hooks/useDebounce.ts` for search input debouncing.
   - Add `Table.tsx` to `components/ui/` (and export from `components/ui/index.ts`) and `PageHeader.tsx` to `components/layout/`.
   - Expand `components/users/` beyond `UsersToolbar.tsx` with table, mobile card, form modal, and delete confirmation components.
6. **Dashboard Page (`app/(dashboard)/users/page.tsx`):**
   - Wire Server Component data loading (wrapped in `<Suspense>` when performing dynamic uncached DB reads with `cacheComponents: true`) and interactive client leaves.
7. **Tests (`tests/`):**
   - Add unit tests in `tests/unit/`, Route Handler tests in `tests/api/`, and component/page tests in `tests/components/`.
