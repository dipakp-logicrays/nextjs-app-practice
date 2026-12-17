# End-to-End Deployment Guide (GitHub + Neon + Vercel)

This guide defines the complete step-by-step release checklist for deploying `my-first-next-app` from a local feature branch to production on **Vercel** with **Neon Postgres** and **Neon Auth (`@neon/auth`)**.

---

## Step 1: Sync `main` & Develop on a Feature Branch

Never commit or deploy unverified work directly from ad-hoc edits on `main`:

```bash
git checkout main && git pull origin main
git checkout -b <type>/<short-desc>
```

*(If your change modifies database tables or columns, switch to an isolated Neon branch first with `./bin/neon-branch dev --create`, generate a named SQL migration with `./bin/db-generate <name>`, and test with `./bin/db-migrate`.)*

---

## Step 2: Run Full Local Verification Before Pushing

Run the complete CI verification suite including production `next build`:

```bash
./bin/ci-check --build
```

This verifies in order:
1. ESLint (`npm run lint`)
2. Next.js route typegen & TypeScript strict check (`npx next typegen && npx tsc --noEmit`)
3. Drizzle schema vs migration snapshot sync (`npx drizzle-kit check`)
4. Full Vitest suite (`npx vitest run`)
5. Next.js production build (`npm run build`)

Confirm no secrets or local state files (`.env*`, `.neon`, `.vercel/`, `.claude/plans/`) are staged (`git status`).

---

## Step 3: Push Branch & Merge PR into `main`

```bash
git push -u origin <type>/<short-desc>
gh pr create --base main --head <type>/<short-desc> --title "<summary>" --body "<details>"
```

After review and CI checks pass, merge the pull request into `main`, then sync locally:

```bash
git checkout main && git pull origin main
```

---

## Step 4: Apply Pending Database Migrations to Neon `production`

Vercel builds run `npm run build` (`vercel.json`) and do **not** run database migrations automatically. If the release includes new `.sql` migrations in `db/migrations/`:

```bash
# Ensure .neon / .env.local target the production Neon branch
./bin/neon-branch production
./bin/db-migrate
```

*(Verify tables cleanly with `./bin/neon-inspect table-sizes` and `./bin/db-check`.)*

---

## Step 5: Verify Vercel Env Vars & Neon Auth Trusted Domains

1. **Vercel Environment Variables** (Production & Preview in Vercel Dashboard, matching [`.env.example`](../.env.example)):
   - `DATABASE_URL` (pooled Neon URL)
   - `DATABASE_URL_UNPOOLED` (direct Neon URL)
   - `NEON_AUTH_BASE_URL`
   - `NEON_AUTH_JWKS_URL`
   - `NEON_AUTH_COOKIE_SECRET` (32+ char secret — required at both build time and runtime)
2. **Neon Auth Trusted Domains:**
   Ensure every Vercel production or preview origin is registered (scheme included, **no trailing slash**):
   ```bash
   neon neon-auth domain list
   # Add a new domain if needed:
   neon neon-auth domain add https://nextjs-crud-operation-practice-demo-pfdzbffie.vercel.app
   ```

---

## Step 6: Deploy to Vercel (Preview or Production)

You can deploy automatically via GitHub integration on push to `main`, or trigger a verified CLI deploy from `main`:

```bash
# One-time CLI login & workspace link (writes gitignored .vercel/project.json)
./bin/vercel-login
./bin/vercel-link

# Check linked account & recent deployments
./bin/vercel-status

# Deploy a Preview build
./bin/vercel-deploy

# Deploy to Production (runs ./bin/ci-check --build first)
./bin/vercel-deploy --prod
```

*(Pass `--skip-check` only if you just ran `./bin/ci-check --build` on the exact same commit.)*

---

## Step 7: Post-Deployment Smoke Checks & Rollback

1. **Health endpoint:** Open `https://<your-vercel-domain>/api/health` (public route) and verify HTTP `200` with Neon Postgres health check passing.
2. **Auth redirect & login:** Visit `https://<your-vercel-domain>/users` while signed out and confirm `proxy.ts` redirects cleanly to `/auth/sign-in`, then sign in and test creating/editing/deleting a record.
3. **Runtime logs:** Inspect server errors or request traces with:
   ```bash
   ./bin/vercel-logs https://<your-vercel-domain>
   ```
4. **Rollback if needed:**
   - **App rollback:** Promote the previous working deployment in **Vercel Dashboard -> Deployments -> Promote to Production** (or `vercel rollback <deployment-url>`).
   - **Database rollback:** Use Neon instant point-in-time restore (`neon branches restore`) or revert with a new forward Drizzle migration rather than editing already-applied migration files.
