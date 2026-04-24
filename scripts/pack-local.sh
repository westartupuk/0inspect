#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/.packed"

shopt -s nullglob

mkdir -p "$OUT"

rm -f \
  "$OUT"/0inspector-[0-9]*.tgz \
  "$OUT"/0inspector-runtime-*.tgz \
  "$OUT"/0inspector-babel-plugin-*.tgz \
  "$OUT"/0inspector.tgz \
  "$OUT"/0inspector-runtime.tgz \
  "$OUT"/0inspector-babel-plugin.tgz

echo "[0inspector] Building packages..."
(cd "$ROOT" && bun run build)

echo "[0inspector] Packing tarballs into $OUT..."
(cd "$ROOT/packages/server" && bun pm pack --destination "$OUT" --quiet >/dev/null)
(cd "$ROOT/packages/runtime" && bun pm pack --destination "$OUT" --quiet >/dev/null)
(cd "$ROOT/packages/babel-plugin" && bun pm pack --destination "$OUT" --quiet >/dev/null)

link_latest() {
  local pattern="$1"
  local link_name="$2"
  local matches=("$OUT"/$pattern)

  if [ "${#matches[@]}" -eq 0 ]; then
    echo "[0inspector] No tarball matched $pattern" >&2
    exit 1
  fi

  ln -sfn "$(basename "${matches[0]}")" "$OUT/$link_name"
}

link_latest '0inspector-[0-9]*.tgz' '0inspector.tgz'
link_latest '0inspector-runtime-*.tgz' '0inspector-runtime.tgz'
link_latest '0inspector-babel-plugin-*.tgz' '0inspector-babel-plugin.tgz'

echo "[0inspector] Ready:"
printf '  %s\n' \
  "$OUT/0inspector.tgz" \
  "$OUT/0inspector-runtime.tgz" \
  "$OUT/0inspector-babel-plugin.tgz"
