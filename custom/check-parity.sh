#!/usr/bin/env bash
# Cek file upstream yang disalin / di-alias ke custom/ (lihat custom/UPSTREAM.md):
#   1. upstream mengubah file aslinya sejak commit dasar, atau
#   2. export / props salinan tidak lagi cocok dengan aslinya (custom/check-parity.mjs).
# Exit 0: aman. Exit 1: ada yang perlu disamakan. Exit 2: commit dasar tidak ada.
set -euo pipefail

BASE="d2fba95"

# asli=salinan
PAIRS=(
  src/main.tsx=custom/main.tsx
  src/App.tsx=custom/App.tsx
  src/components/Layout.tsx=custom/Layout.tsx
  src/components/Logo.tsx=custom/Logo.tsx
  src/pages/DashboardPage.tsx=custom/pages/DashboardPage.tsx
  src/pages/CalendarPage.tsx=custom/pages/CalendarPage.tsx
  src/components/accounts/AccountFilterSelect.tsx=custom/accounts/AccountFilterSelect.tsx
  src/pages/AccountsPage.tsx=custom/pages/AccountsPage.tsx
  src/components/accounts/ConnectDialog.tsx=custom/accounts/ConnectDialog.tsx
)
for name in Button Misc Form Section Dialog Menu Toast Confirm Avatar; do
  PAIRS+=("src/components/ui/$name.tsx=custom/ui/$name.tsx")
done

ROOT="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
cd "$ROOT"

if ! git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null; then
  echo "Commit dasar $BASE tidak ditemukan di repo ini." >&2
  exit 2
fi

status=0
originals=("${PAIRS[@]%%=*}")
if git diff --quiet "$BASE"..HEAD -- "${originals[@]}"; then
  echo "OK: upstream tidak mengubah ${#originals[@]} file asli sejak $BASE."
else
  echo "Upstream berubah sejak $BASE. Sesuaikan salinan di custom/:"
  git --no-pager diff --stat "$BASE"..HEAD -- "${originals[@]}"
  git --no-pager diff "$BASE"..HEAD -- "${originals[@]}"
  status=1
fi

node custom/check-parity.mjs "${PAIRS[@]}" || status=1
exit "$status"
