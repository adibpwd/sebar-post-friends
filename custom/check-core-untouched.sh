#!/usr/bin/env bash
# Gagal kalau ada file di luar custom/ yang berbeda dari upstream: sudah di-commit, staged, belum staged, atau baru.
# Exit 0: bersih. Exit 1: daftar file yang melanggar. Exit 2: commit pembanding tidak ada.
set -euo pipefail

BASE="d2fba95"

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$ROOT"

# Setelah "git merge upstream/main", pembandingnya ikut maju ke commit upstream terakhir yang sudah digabung.
if git rev-parse --verify --quiet "upstream/main^{commit}" >/dev/null; then
  BASE="$(git merge-base HEAD upstream/main)"
elif ! git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null; then
  echo "Commit dasar $BASE tidak ditemukan di repo ini." >&2
  exit 2
fi

g() { git -c core.quotePath=false "$@"; }
changed="$({
  g diff --no-renames --name-only "$BASE" HEAD
  g diff --no-renames --name-only HEAD
  g ls-files --others --exclude-standard
} | sort -u)"
outside="$(grep -v '^custom/' <<<"$changed" | grep . || true)"

if [[ -n "$outside" ]]; then
  echo "Kode di luar custom/ berubah (dibanding $BASE):" >&2
  echo "$outside" >&2
  exit 1
fi
echo "OK: tidak ada perubahan di luar custom/ (dibanding ${BASE:0:7})."
