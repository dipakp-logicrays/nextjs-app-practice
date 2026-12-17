#!/usr/bin/env bash
# Shared helpers sourced by every bin/ script.
#
# Every script cd's into APP_ROOT first so commands work regardless of the
# caller's current working directory. Caller environment variables take
# precedence over .env.local and .env.

set -euo pipefail

_COMMON_FILE="${BASH_SOURCE[0]}"
while [[ -h "${_COMMON_FILE}" ]]; do
  _COMMON_FILE="$(readlink "${_COMMON_FILE}")"
done
APP_ROOT="$(cd "$(dirname "${_COMMON_FILE}")/.." && pwd)"
export APP_ROOT

cd "${APP_ROOT}"

_caller_env="$(export -p)"

if [[ -f "${APP_ROOT}/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  . "${APP_ROOT}/.env"
  set +a
fi

if [[ -f "${APP_ROOT}/.env.local" ]]; then
  set -a
  # shellcheck disable=SC1091
  . "${APP_ROOT}/.env.local"
  set +a
fi

eval "${_caller_env}" 2>/dev/null || true

: "${APP_PORT:=3000}"
export APP_PORT

log_info()  { printf '▶ %s\n' "$*"; }
log_ok()    { printf '✓ %s\n' "$*"; }
log_warn()  { printf '⚠ %s\n' "$*" >&2; }
log_error() { printf '✗ %s\n' "$*" >&2; }

run_vercel() {
  if command -v vercel >/dev/null 2>&1; then
    vercel "$@"
  else
    npx --yes vercel "$@"
  fi
}
