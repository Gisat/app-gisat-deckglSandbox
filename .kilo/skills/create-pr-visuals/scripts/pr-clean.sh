#!/usr/bin/env bash
set -euo pipefail

BRANCH="$(git rev-parse --abbrev-ref HEAD)"
OUT="/tmp/pr-visuals/${BRANCH}"

case "$OUT" in
  /tmp/pr-visuals/*) ;;
  *)
    echo "pr-clean: refusing to remove unexpected path: $OUT" >&2
    exit 1
    ;;
esac

if [ -d "$OUT" ]; then
  rm -rf "$OUT"
  echo "pr-clean: removed $OUT"
else
  echo "pr-clean: nothing to remove at $OUT"
fi
