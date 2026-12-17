# `bin/` CLI Scripts

Short, self-documenting wrapper scripts so you don't have to memorize long `npm`, `drizzle-kit`, or `neon` commands.

Run `bin/list` anytime to see every available command, or `bin/<command> --help` for options and examples.

## Quick Reference

```bash
# Discover all commands
bin/list

# App development & checks
bin/npm-dev
bin/npm-build
bin/npm-start
bin/npm-test
bin/npm-test --coverage
bin/npm-lint --fix
bin/npm-typecheck --typegen
bin/ci-check
bin/ci-check --build
bin/health

# Drizzle ORM (migrations, push & seeds)
bin/db-generate <migration_name>
bin/db-migrate
bin/db-push
bin/db-seed
bin/db-check
bin/db-studio

# Neon Postgres CLI
bin/neon-status
bin/neon-branch
bin/neon-branch dev --create
bin/neon-env-pull
bin/neon-inspect

# Vercel Deployment CLI
bin/vercel-login
bin/vercel-link
bin/vercel-status
bin/vercel-env-pull
bin/vercel-env-pull --ls
bin/vercel-deploy
bin/vercel-deploy --prod
bin/vercel-logs <deployment-url>
```
