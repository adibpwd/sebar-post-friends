#!/usr/bin/env bash
# Tampilkan perubahan upstream pada file yang disalin ke custom/ (lihat custom/UPSTREAM.md).
# Exit 0: tidak ada perubahan sejak commit dasar. Exit 1: ada perubahan (diff ditampilkan).
set -euo pipefail

BASE="d2fba95"
FILES=(src/main.tsx src/App.tsx src/components/Layout.tsx)

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$ROOT"

if ! git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null; then
  echo "Commit dasar $BASE tidak ditemukan di repo ini." >&2
  exit 2
fi

if git diff --quiet "$BASE"..HEAD -- "${FILES[@]}"; then
  echo "Tidak ada perubahan upstream sejak $BASE pada: ${FILES[*]}"
  exit 0
fi

echo "Ada perubahan sejak $BASE. Sesuaikan salinan di custom/ (lihat custom/UPSTREAM.md):"
git --no-pager diff --stat "$BASE"..HEAD -- "${FILES[@]}"
git --no-pager diff "$BASE"..HEAD -- "${FILES[@]}"
exit 1
