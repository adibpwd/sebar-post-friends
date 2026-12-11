#!/usr/bin/env bash
# Deploy Postflare dengan UI kustom (custom/).
# Pemakaian: custom/deploy.sh [--dry-run]
set -euo pipefail

usage() {
  echo "Pemakaian: $0 [--dry-run]" >&2
}

wrangler_args=()
for arg in "$@"; do
  case "$arg" in
    --dry-run) wrangler_args+=("--dry-run") ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      echo "Opsi tidak dikenal: $arg" >&2
      usage
      exit 2
      ;;
  esac
done

# Pindah ke root repo berdasarkan lokasi script ini.
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$script_dir/.."

echo "==> [1/4] tsc -b"
npx tsc -b

echo "==> [2/4] typecheck custom/"
npx tsc -p custom/tsconfig.json --noEmit

echo "==> [3/4] vite build (custom)"
npx vite build --config custom/vite.config.ts

echo "==> [4/4] wrangler deploy ${wrangler_args[*]:-}"
npx wrangler deploy ${wrangler_args[@]+"${wrangler_args[@]}"}
