# Neon Local Setup Guide (Step-by-Step)

This document explains how Neon was set up locally in `my-first-next-app`, including the exact commands executed, what each step changed, and how secrets are kept out of Git.

---

## Step 1: Check Prerequisites & Existing CLI State

From the project root (`my-first-next-app`), check if the Neon CLI is already installed and whether any `.env*` files already exist:

```bash
neon --version
```

In our initial check, `neon` was not yet installed and no `.env*` files existed in the project.

---

## Step 2: Install the Neon CLI Globally

Install the official Neon CLI (`neon@latest`) globally with npm:

```bash
npm i -g neon@latest
```

Verify the installed version:

```bash
neon --version
# Output: 9.19.3
```

---

## Step 3: Authenticate with Neon (`neon login`)

Check whether the CLI is already signed in:

```bash
neon me
```

Because no local credential was stored yet for the `DEFAULT` profile, start browser-based OAuth sign-in:

```bash
neon login
```

This prints an OAuth URL (`https://oauth2.neon.tech/oauth2/auth?...`) and waits for browser approval on a local callback port (`127.0.0.1`). After approving in the browser, verify sign-in:

```bash
neon me
```

Expected output confirms your account and profile:

```text
Login           dipakp
Email           <your-email>
Authentication  OAuth (profile DEFAULT)
```

---

## Step 4: Link the Neon Project & Configure Agent Tooling (`neon init`)

Run `neon init` inside the Next.js project root (`my-first-next-app`) targeting your existing Neon organization, project, and coding agent (`antigravity`):

```bash
neon init -y --agent antigravity --org-id org-dark-wave-24070508 --project-id soft-brook-79278345
```

This single command automatically performed five actions:

1. **Installed Neon Agent Skills (User-level):**
   Installed `neon`, `neon-ai-gateway`, `neon-auth`, `neon-functions`, `neon-object-storage`, `neon-postgres`, and `neon-realtime` into `/home/logicrays/.gemini/config/skills/` for `antigravity`.
2. **Configured the Neon MCP Server:**
   Added the `Neon` MCP server (`https://mcp.neon.tech/mcp`) to `/home/logicrays/.gemini/config/mcp_config.json` with a newly minted account API key.
3. **Linked the Project (`.neon`):**
   Created `.neon` pointing to:
   - Organization: `org-dark-wave-24070508`
   - Project: `soft-brook-79278345` (`users`)
   - Branch: `production`
   It also added `.neon` to `.gitignore`.
4. **Created `neon.ts` & Installed Packages:**
   - Generated `neon.ts` using `@neon/config/v1` (later updated to `auth: true` when Managed Better Auth was provisioned on `production`) with a 7-day TTL policy for new non-default branches.
   - Installed `@neon/config`, `@neon/env`, and `@neon/auth` in `package.json` and `package-lock.json`.
5. **Pulled Environment Variables (`.env.local`):**
   Created `.env.local` and populated database & auth variables from the `production` branch:
   - `DATABASE_URL` (pooled Postgres connection string)
   - `DATABASE_URL_UNPOOLED` (direct Postgres connection string)
   - `NEON_BRANCH`
   - `NEON_BRANCH_ID`
   - `NEON_FUNCTION_HOST_SUFFIX`
   - `NEON_AUTH_BASE_URL` (added after provisioning Neon Auth)
   - `NEON_AUTH_JWKS_URL` (added after provisioning Neon Auth)
   - `NEON_AUTH_COOKIE_SECRET` (32+ char local/app secret added for `@neon/auth`)

---

## Step 5: Verify Skills & MCP Configuration

Verify project-level and user-level Neon skills status:

```bash
neon skills status
neon skills status --global
```

`neon skills status --global` confirmed all 7 Neon skills are `up to date`.

*(Note: Restart your Antigravity session after setup so the newly added Neon MCP server loads.)*

---

## Step 6: Verify `.gitignore` & Commit Non-Secret Setup Files

Before committing, confirm that secret/local files (`.env.local` and `.neon`) are ignored by Git:

```bash
git check-ignore -v .env.local .neon
```

Expected output:

```text
.gitignore:34:.env*	.env.local
.gitignore:42:.neon	.neon
```

Stage and commit only the safe configuration and dependency files:

```bash
git add .gitignore neon.ts package.json package-lock.json
git commit -m "Set up Neon project configuration"
git status
```

This produced commit `f9b5820` on `main` with a clean working tree.

---

## Useful Commands for Day-to-Day Work

| Task | Command |
| :--- | :--- |
| Check current Neon status | `neon status` |
| Create & switch to a dev DB branch | `neon checkout dev --create` |
| Re-pull env vars for current branch | `neon env pull` |
| Preview `neon.ts` infrastructure changes | `neon config plan` |
| Apply `neon.ts` changes to current branch | `neon deploy` |
| List Neon Auth trusted redirect domains | `neon neon-auth domain list` |
| Add a trusted Vercel origin to Neon Auth | `neon neon-auth domain add https://<origin>` |
| Check for skill updates | `neon skills status --global` |
| Update global Neon skills | `neon skills update --global -y` |
