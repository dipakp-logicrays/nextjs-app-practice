# Code Standards

## Style Guide
- TypeScript `strict: true` (configured in `tsconfig.json`)
- ESLint flat config with `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`
- Tailwind CSS v4 design tokens defined in `app/globals.css` (`@theme inline`)

## Linting & Typechecking
```bash
# Check lint issues
npm run lint

# Auto-fix lint issues
npm run lint -- --fix

# TypeScript check
npx tsc --noEmit
```

## Pre-commit Checks
- Run `npm run lint` before commits
- Run `npx tsc --noEmit` before commits
- Run `npx drizzle-kit check` when `db/` or `drizzle/` changed
- All tests must pass (`npx vitest run`)
- Never commit `.env*` or `.neon`

## Naming Conventions
- React components & types/interfaces: `PascalCase` (e.g., `CustomerTable.tsx`, `CustomerFormData`)
- Functions, methods, hooks, variables: `camelCase` (`useDebounce.ts`, `getCustomers`)
- Constants & env keys: `SCREAMING_SNAKE_CASE`
- Non-component files & folders: `kebab-case` (e.g., `customer.service.ts`, `date-format.ts`)
- Drizzle migrations: numbered descriptive names via `npm run db:generate -- --name=<snake_case_description>`

## Code & Security Rules
- Keep Server Components as the default; add `"use client"` only for interactive leaves
- Wrap dynamic uncached Server Component DB reads in `<Suspense>` (required by `cacheComponents: true`)
- Never expose sensitive DB columns (e.g., `users.password`) in API responses or serialized RSC props
- Validate all API inputs and form payloads with Zod before calling services
- Use pooled `DATABASE_URL` in `db/index.ts` and direct `DATABASE_URL_UNPOOLED` in `drizzle.config.ts`
