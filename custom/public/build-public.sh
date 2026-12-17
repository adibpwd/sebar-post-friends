#!/usr/bin/env bash
# Buat salinan publik dari sebuah branch: tanpa custom/docs (termasuk riwayatnya), README publik di root.
# Pemakaian: custom/public/build-public.sh <folder-tujuan-baru> [branch, default dev]
# REPLACE_FILE (opsional, di luar repo): aturan --replace-text untuk domain/akun yang tidak perlu terbuka.
# Butuh git-filter-repo dan gitleaks di PATH. Tidak melakukan push.
set -euo pipefail
out="${1:?folder tujuan}"; ref="${2:-dev}"
root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
[[ -e "$out" ]] && { echo "$out sudah ada" >&2; exit 1; }
command -v git-filter-repo >/dev/null && command -v gitleaks >/dev/null || { echo "butuh git-filter-repo dan gitleaks" >&2; exit 1; }
git clone -q --no-local --single-branch --no-tags --branch "$ref" "$(git -C "$root" rev-parse --path-format=absolute --git-common-dir)" "$out"
cd "$out"
git branch -M main
git remote remove origin
# Hanya commit fork yang ditulis ulang, supaya hash (dan tanda tangan) commit upstream tetap sama.
base="$(git -C "$root" merge-base "$ref" upstream/main)"
git filter-repo --quiet --force --invert-paths --path custom/docs ${REPLACE_FILE:+--replace-text "$REPLACE_FILE"} --refs "$base..refs/heads/main"
git reflog expire --expire=now --all
git gc -q --prune=now
git merge-base --is-ancestor "$base" main || { echo "riwayat upstream berubah" >&2; exit 1; }
cp custom/public/README.md README.md
cp custom/public/NOTICE NOTICE
git add README.md NOTICE
d="$(git log -1 --format=%cI)"
GIT_AUTHOR_DATE="$d" GIT_COMMITTER_DATE="$d" git commit -qm "docs: public README and NOTICE"
[[ -z "$(git log --all --format=%h -- custom/docs)" ]] || { echo "custom/docs masih ada di riwayat" >&2; exit 1; }
# Temuan yang diketahui: data palsu di test upstream. Temuan lain harus diperiksa.
gitleaks git . --log-opts=--all --redact --no-banner -f json -r /tmp/public-leaks.json --exit-code 0
python3 - <<'PY'
import json, sys
bad = [x for x in json.load(open("/tmp/public-leaks.json")) if not x["File"].startswith("test/")]
for x in bad: print("TEMUAN:", x["RuleID"], x["Commit"][:8], x["File"], x["StartLine"])
sys.exit(1 if bad else 0)
PY
echo "OK: $out siap (branch main)."
