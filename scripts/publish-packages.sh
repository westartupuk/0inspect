#!/usr/bin/env bash

set -euo pipefail

if [ "${CONFIRM_PUBLISH:-}" != "1" ]; then
  echo "[0inspect] Refusing to publish without CONFIRM_PUBLISH=1." >&2
  echo "[0inspect] Run: CONFIRM_PUBLISH=1 bun run publish:packages" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "[0inspect] Building packages..."
(cd "$ROOT" && bun run build)

echo "[0inspect] Publishing packages in dependency order..."
for package_dir in babel-plugin runtime server; do
  echo
  echo "[0inspect] packages/$package_dir"
  (cd "$ROOT/packages/$package_dir" && bun publish --access public)
done
