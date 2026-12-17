# Vercel Deployment & Project Setup Guide (Step-by-Step)

This guide explains how to host `my-first-next-app` (Next.js 16 App Router + Neon Postgres + Drizzle ORM + `@neon/auth`) on **Vercel** for free on the Hobby plan, configure all required environment variables and trusted domains, and use the `bin/vercel-*` CLI wrapper scripts.

---

## Step 1: Sign Up / Log In to Vercel

1. Open the Vercel login page in your browser:
   - **Login URL:** https://vercel.com/login
   - **Sign-Up URL:** https://vercel.com/signup
2. Choose **Continue with GitHub** (recommended so Vercel can automatically deploy pull requests and merges to `main`).
3. *(Optional)* Install the Vercel CLI globally, or rely on `bin/vercel-*` scripts which automatically fall back to `npx --yes vercel` if global `vercel` is not installed:

```bash
# Option A: Install global CLI
npm i -g vercel

# Option B: Authenticate right away using the repo script
bin/vercel-login
```

Verify your active CLI account anytime:

```bash
vercel whoami
```

---

## Step 2: Create & Import the Project on Vercel

1. Open **New Project**: https://vercel.com/new
2. Under **Import Git Repository**, select `dipakp-logicrays/nextjs-crud-operation-practice` (if not listed, click **Adjust GitHub App Permissions** to grant access to the repository).
3. Keep the detected project settings (matching [`vercel.json`](../vercel.json)):
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `./` (the repository root is already `my-first-next-app`)
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
4. **Pause before clicking Deploy** (or add environment variables first in Step 3) because `createNeonAuth()` checks `NEON_AUTH_COOKIE_SECRET` during `next build`.

> **Tip (Lowest DB Latency):** Your Neon database runs in `aws-ap-southeast-2` (Sydney). In **Project Settings -> Functions -> Function Region**, you can select **Sydney (`syd1`)** so serverless functions run close to your database.

---

## Step 3: Configure Required Environment Variables

In the Vercel project creation screen (or **Project Settings -> Environment Variables**), add all 5 variables from [`.env.example`](../.env.example) for **Production** and **Preview** (or **All Environments**):

| Variable | Value Source | Purpose |
| :--- | :--- | :--- |
| `DATABASE_URL` | From `.env.local` (Neon **pooled** `-pooler` URL) | Runtime Postgres queries in Next.js (`db/index.ts`) |
| `DATABASE_URL_UNPOOLED` | From `.env.local` (Neon **direct** unpooled URL) | Running `drizzle-kit migrate` cleanly (`drizzle.config.ts`) |
| `NEON_AUTH_BASE_URL` | From `.env.local` (`https://.../neondb/auth`) | Neon Auth endpoint URL (`@neon/auth/next/server`) |
| `NEON_AUTH_JWKS_URL` | From `.env.local` (`https://.../neondb/auth/.well-known/jwks.json`) | Public JWKS verification endpoint |
| `NEON_AUTH_COOKIE_SECRET` | Generate a fresh 32+ char secret (see below) | Required at **build time and runtime** by `createNeonAuth()` |

Generate a secure production cookie secret locally (do not commit the value):

```bash
openssl rand -base64 32
```

Click **Deploy** once all 5 variables are saved.

---

## Step 4: Add Your Vercel Domain to Neon Auth Trusted Origins

Neon Auth rejects sign-in/sign-up redirects from origins not in its trusted allowlist (`invalid domain`). After your first Vercel deployment finishes, copy your assigned domain (for example `https://nextjs-app-practice.vercel.app`) and register it on your Neon branch:

```bash
# Add your Vercel URL (exact origin with https://, no trailing slash)
neon neon-auth domain add https://nextjs-crud-operation-practice-demo-pfdzbffie.vercel.app

# Verify trusted domains currently registered
neon neon-auth domain list
```

*(Optional)* For Vercel Preview deployments, register either each preview URL or add the Vercel preview origin pattern in the **Neon Console -> Branch -> Auth -> Domains** settings.

---

## Step 5: Apply Database Migrations Before Production Traffic

Vercel builds run `npm run build` cleanly without altering your database schema automatically. Before releasing schema changes to production, apply pending Drizzle migrations against Neon:

```bash
# Apply db/migrations/*.sql to the configured Neon branch (uses DATABASE_URL_UNPOOLED)
bin/db-migrate
```

*(See [Database Workflow Guide](./database-workflow.md) for creating new schema migrations safely.)*

---

## Step 6: Link & Verify Locally Using `bin/` Scripts

Once the project exists on Vercel, link your local workspace (this writes `.vercel/project.json`, which is already ignored by `.gitignore`):

```bash
# 1. Authenticate CLI (if not done in Step 1)
bin/vercel-login

# 2. Link local repo to your Vercel project
bin/vercel-link

# 3. Inspect account, link status, and deployments
bin/vercel-status

# 4. List remote Vercel environment variable keys
bin/vercel-env-pull --ls
```

Verify `.vercel` and `.env.local` remain ignored by Git:

```bash
git check-ignore -v .vercel .env.local .neon
```

---

## Step 7: Deploy & Inspect Logs from CLI

Use `bin/vercel-deploy` whenever you want to verify locally and deploy directly from your terminal:

```bash
# Runs `bin/ci-check --build`, then creates a Preview deployment
bin/vercel-deploy

# Runs `bin/ci-check --build`, then deploys to Production
bin/vercel-deploy --prod

# Stream runtime logs for a deployment URL
bin/vercel-logs https://<your-deployment-url>.vercel.app
```

---

## `bin/vercel-*` CLI Scripts Reference

| Script | Exact Underlying Command(s) | Description |
| :--- | :--- | :--- |
| `bin/vercel-login` | `vercel login` then `vercel whoami` | Authenticate Vercel CLI and show active user |
| `bin/vercel-link` | `vercel link` | Link local folder to a Vercel project (`.vercel/`) |
| `bin/vercel-status` | `vercel whoami` + `.vercel` check + `vercel ls` | Check account, link status, and recent deployments |
| `bin/vercel-env-pull` | `vercel env pull` (or `vercel env ls` with `--ls`) | Pull remote Vercel env vars or list configured keys |
| `bin/vercel-deploy` | `bin/ci-check --build` + `vercel deploy` (`--prod`) | Run full checks + build, then deploy Preview/Prod |
| `bin/vercel-logs` | `vercel logs <url>` | Inspect runtime logs for a Vercel deployment |

> Run `bin/list` to view every CLI script in `bin/`, or `bin/<script> --help` for flags and examples. See [End-to-End Deployment Guide](./deployment.md) for the complete release checklist.
