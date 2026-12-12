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

echo "==> [1/5] pastikan kode di luar custom/ tidak berubah"
custom/check-core-untouched.sh

echo "==> [2/5] tsc -b"
npx tsc -b

echo "==> [3/5] typecheck custom/"
npx tsc -p custom/tsconfig.json --noEmit

echo "==> [4/5] vite build (custom)"
npx vite build --config custom/vite.config.ts

echo "==> [5/5] wrangler deploy ${wrangler_args[*]:-}"
npx wrangler deploy ${wrangler_args[@]+"${wrangler_args[@]}"}
