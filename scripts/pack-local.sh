#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/.packed"

shopt -s nullglob

mkdir -p "$OUT"

rm -f \
  "$OUT"/0inspect-[0-9]*.tgz \
  "$OUT"/0inspect-runtime-*.tgz \
  "$OUT"/0inspect-babel-plugin-*.tgz \
  "$OUT"/0inspect.tgz \
  "$OUT"/0inspect-runtime.tgz \
  "$OUT"/0inspect-babel-plugin.tgz

echo "[0inspect] Building packages..."
(cd "$ROOT" && bun run build)

echo "[0inspect] Packing tarballs into $OUT..."
(cd "$ROOT/packages/server" && bun pm pack --destination "$OUT" --quiet >/dev/null)
(cd "$ROOT/packages/runtime" && bun pm pack --destination "$OUT" --quiet >/dev/null)
(cd "$ROOT/packages/babel-plugin" && bun pm pack --destination "$OUT" --quiet >/dev/null)

link_latest() {
  local pattern="$1"
  local link_name="$2"
  local matches=("$OUT"/$pattern)

  if [ "${#matches[@]}" -eq 0 ]; then
    echo "[0inspect] No tarball matched $pattern" >&2
    exit 1
  fi

  ln -sfn "$(basename "${matches[0]}")" "$OUT/$link_name"
}

link_latest '0inspect-[0-9]*.tgz' '0inspect.tgz'
link_latest '0inspect-runtime-*.tgz' '0inspect-runtime.tgz'
link_latest '0inspect-babel-plugin-*.tgz' '0inspect-babel-plugin.tgz'

echo "[0inspect] Ready:"
printf '  %s\n' \
  "$OUT/0inspect.tgz" \
  "$OUT/0inspect-runtime.tgz" \
  "$OUT/0inspect-babel-plugin.tgz"
