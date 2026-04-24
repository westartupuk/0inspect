#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "[0inspect] Building packages..."
(cd "$ROOT" && bun run build)

echo "[0inspect] Running package dry runs..."
for package_dir in babel-plugin runtime server; do
  echo
  echo "[0inspect] packages/$package_dir"
  (cd "$ROOT/packages/$package_dir" && bun pm pack --dry-run)
done
