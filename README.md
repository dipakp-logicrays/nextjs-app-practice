This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Documentation

Project setup, architecture, and reference guides live in `docs/`:

- [Directory Structure & Architecture Conventions](docs/directory-structure.md) — folder layout, naming/import rules, Design System tokens, API response envelope, and feature extension guide.
- [Neon Local Setup Guide](docs/neon-project-setup.md) — Neon CLI authentication, branch workflow, and environment variable setup.
- [Drizzle ORM Setup Guide](docs/drizzle-setup.md) — Drizzle + Neon Postgres configuration, pooled vs. direct connections, and migration workflow.
- [Database Workflow & `bin/` Scripts Guide](docs/database-workflow.md) — step-by-step guide for creating tables, updating/removing columns, seeding, and `bin/` -> full command reference.
- [CLI Commands Guide](docs/cli-commands-guide.md) — day-to-day commands for Next.js development, Drizzle migrations, Neon, and testing.
- [Vercel Deployment Setup Guide](docs/vercel-project-setup.md) — step-by-step Vercel setup, environment variables, Neon Auth trusted domains, and `bin/vercel-*` scripts.
- [End-to-End Deployment Guide](docs/deployment.md) — full release workflow from feature branch to Neon migrations, Vercel production deploy, smoke checks, and rollback.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
