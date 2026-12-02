#!/usr/bin/env bash
set -euo pipefail

ROUTE="${1:?usage: pr-shot.sh <route> <out.png> [waitSelector] [waitMs]}"
OUT="${2:?usage: pr-shot.sh <route> <out.png> [waitSelector] [waitMs]}"
WAIT_SELECTOR="${3:-canvas}"
WAIT_MS="${4:-2000}"

PRIMARY_PORT="${PR_SHOT_PORT:-5173}"
FALLBACK_PORT="${PR_SHOT_FALLBACK_PORT:-5199}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
NODE_SCRIPT="$ROOT/.kilo/skills/create-pr-visuals/scripts/pr-shot.mjs"
LOG="/tmp/pr-shot-vite.log"
RESULT="/tmp/pr-shot-result.json"

mkdir -p "$(dirname "$OUT")"

PID=""
cleanup() {
  if [ -n "$PID" ]; then
    pkill -P "$PID" 2>/dev/null || true
    kill "$PID" 2>/dev/null || true
    wait "$PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

start_server() {
  local port="$1"
  local base="http://localhost:${port}"

  if curl -sf "$base/" >/dev/null 2>&1; then
    echo "pr-shot: port $port is already in use" >&2
    return 1
  fi

  echo "pr-shot: starting a temporary dev server on port $port (log: $LOG)" >&2
  ( cd "$ROOT" && exec ./node_modules/.bin/vite --port "$port" --strictPort >"$LOG" 2>&1 ) &
  PID=$!

  for _ in $(seq 1 90); do
    if curl -sf "$base/" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done

  echo "pr-shot: temporary dev server did not become ready; see $LOG" >&2
  return 1
}

capture() {
  PR_SHOT_BASE="$1" node "$NODE_SCRIPT" "$ROUTE" "$OUT" "$WAIT_SELECTOR" "$WAIT_MS" >"$RESULT"
}

PRIMARY_BASE="http://localhost:${PRIMARY_PORT}"

if curl -sf "$PRIMARY_BASE/" >/dev/null 2>&1; then
  echo "pr-shot: reusing your dev server on port $PRIMARY_PORT" >&2

  if capture "$PRIMARY_BASE"; then
    cat "$RESULT"
    exit 0
  fi

  cat "$RESULT" >&2 || true
  echo "pr-shot: that server returned a broken page (likely a stale dependency cache after npm install)." >&2
  echo "pr-shot: restart your VS Code dev server to fix it; falling back to a temporary server on port $FALLBACK_PORT." >&2

  start_server "$FALLBACK_PORT"
  if ! capture "http://localhost:${FALLBACK_PORT}"; then
    cat "$RESULT" >&2 || true
    exit 1
  fi

  cat "$RESULT"
  exit 0
fi

start_server "$PRIMARY_PORT"
if ! capture "$PRIMARY_BASE"; then
  cat "$RESULT" >&2 || true
  exit 1
fi

cat "$RESULT"
