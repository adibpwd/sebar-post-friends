#!/usr/bin/env bash
# Deploy Sebar Post (UI custom/) ke env dev atau prod. Lihat custom/env/README.md.
# Pemakaian: custom/deploy.sh <dev|prod> [--dry-run] [--yes-prod]
set -euo pipefail

usage() {
  echo "Pemakaian: $0 <dev|prod> [--dry-run] [--yes-prod]" >&2
}
die() {
  echo "GAGAL: $*" >&2
  exit 1
}

target=""
dry_run=0
yes_prod=0
for arg in "$@"; do
  case "$arg" in
    dev | prod)
      [[ -z "$target" ]] || { echo "Env hanya boleh satu." >&2; usage; exit 2; }
      target="$arg"
      ;;
    --dry-run) dry_run=1 ;;
    --yes-prod) yes_prod=1 ;;
    -h | --help) usage; exit 0 ;;
    *) echo "Opsi tidak dikenal: $arg" >&2; usage; exit 2 ;;
  esac
done
[[ -n "$target" ]] || { echo "Env wajib diisi: dev atau prod. Tidak ada default." >&2; usage; exit 2; }

# Nama resource per env (docs/prod/CONFIG.md). Mencegah config tertukar.
case "$target" in
  dev) want_name=postflare want_bucket=postflare-media want_workflow=postflare-publish ;;
  prod) want_name=sebarpost want_bucket=sebarpost-media want_workflow=sebarpost-publish ;;
esac

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$script_dir/.."

env_file="custom/env/$target.env"
config="wrangler.local.$target.jsonc"
[[ -f "$env_file" ]] || die "$env_file tidak ada. Salin dari $env_file.example."
[[ -f "$config" ]] || die "$config tidak ada. Salin dari custom/env/wrangler.local.$target.example.jsonc ke root repo."

# Dibaca sebagai data (tidak di-source), jadi isi file tidak pernah dieksekusi.
env_value() {
  sed -n "s/^$1=//p" "$env_file" | tail -n 1 | tr -d "\"'\r" | sed 's/[[:space:]]*$//'
}
public_url="$(env_value PUBLIC_URL)"
app_env="$(env_value VITE_APP_ENV)"
[[ "$public_url" =~ ^https://[A-Za-z0-9.-]+$ ]] || die "PUBLIC_URL di $env_file harus https://host tanpa slash akhir."
[[ "$app_env" == "$target" ]] || die "VITE_APP_ENV di $env_file harus '$target'."

# Baca config wrangler (JSONC) dan cocokkan dengan env. Tidak mencetak ID.
check_config() {
  node - "$1" "$public_url" "$want_name" "$want_bucket" "$want_workflow" <<'JS'
const fs = require("fs"), ts = require("typescript");
const [file, url, name, bucket, workflow] = process.argv.slice(2);
const { config: c, error } = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, "utf8"));
const bad = [];
if (error || !c) bad.push("JSONC tidak bisa dibaca");
else {
  const expect = (label, got, want) => got === want || bad.push(`${label} = ${got}, seharusnya ${want}`);
  expect("name", c.name, name);
  expect("database_name", c.d1_databases?.[0]?.database_name, name);
  expect("bucket_name", c.r2_buckets?.[0]?.bucket_name, bucket);
  expect("workflow", c.workflows?.[0]?.name, workflow);
  expect("vars.PUBLIC_URL", c.vars?.PUBLIC_URL, url);
  if (/"<[A-Z0-9_]+>"/.test(JSON.stringify(c))) bad.push("masih ada placeholder <...>");
}
if (bad.length) { console.error(`${file}:\n  - ${bad.join("\n  - ")}`); process.exit(1); }
JS
}
check_config "$config" || die "$config tidak cocok dengan env $target."

# true bila config punya route untuk host PUBLIC_URL.
has_route() {
  node - "$config" "${public_url#https://}" <<'JS'
const fs = require("fs"), ts = require("typescript");
const [file, host] = process.argv.slice(2);
const c = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, "utf8")).config;
const routes = [...(c.routes ?? []), ...(c.route ? [c.route] : [])];
process.exit(routes.some((r) => (typeof r === "string" ? r : r.pattern).split("/")[0] === host) ? 0 : 1);
JS
}

# Syarat deploy sungguhan. Pada --dry-run hanya dilaporkan.
blockers=()
if ! has_route; then
  blockers+=("$config belum punya route ${public_url#https://} (menunggu sinyal domain-$target)")
fi
if [[ "$target" == prod ]]; then
  ((yes_prod)) || blockers+=("tidak ada --yes-prod")
  tag="$(git tag --points-at HEAD --list 'v*' | head -n 1)"
  [[ -n "$tag" ]] || blockers+=("HEAD bukan tag v*")
  git merge-base --is-ancestor HEAD refs/heads/main 2>/dev/null || blockers+=("HEAD tidak ada di main")
  [[ -z "$(git status --porcelain)" ]] || blockers+=("working tree tidak bersih")
fi
if ((${#blockers[@]})); then
  if ((dry_run)); then
    echo "CATATAN [dry-run]: deploy sungguhan akan DITOLAK karena:"
    printf '  - %s\n' "${blockers[@]}"
  else
    printf 'Ditolak:\n' >&2
    printf '  - %s\n' "${blockers[@]}" >&2
    exit 1
  fi
fi

echo "==> env=$target worker=$want_name url=$public_url dry_run=$dry_run"

echo "==> [1/5] pastikan kode di luar custom/ tidak berubah"
# Pengecualian resmi: teks legal (PLAN-Z D4), cabut token + cek YouTube (dv9), Instagram Unified Login (rg4b).
allowed='^(worker/lib/legal\.ts|public/(privacy|terms|data-deletion)/.*|test/(workers/)?legal\.test\.ts|worker/index\.ts|worker/lib/(accounts|revoke|users|youtube-auth)\.ts|worker/providers/(gmb|google-shared|tiktok|tiktok_business|types|youtube|instagram_standalone)\.ts|worker/routes/accounts\.ts|test/(workers/)?revoke\.test\.ts|test/providers/(revoke|instagram_standalone)\.test\.ts)$'
if core_out="$(custom/check-core-untouched.sh 2>&1)"; then
  echo "$core_out"
else
  status=$?
  ((status == 1)) || die "$core_out"
  outside="$(tail -n +2 <<<"$core_out" | grep -Ev "$allowed" || true)"
  [[ -z "$outside" ]] || die $'kode di luar custom/ berubah:\n'"$outside"
  echo "OK: di luar custom/ hanya pengecualian yang disetujui."
fi

echo "==> [2/5] tsc -b"
npx tsc -b

echo "==> [3/5] typecheck custom/"
npx tsc -p custom/tsconfig.json --noEmit

echo "==> [4/5] vite build (custom, $config)"
rm -f .wrangler/deploy/config.json
WRANGLER_CONFIG="./$config" VITE_APP_ENV="$app_env" npx vite build --config custom/vite.config.ts

# Vite menulis config hasil build (assets, bundle Worker) di dist/; itu yang di-deploy.
[[ -f .wrangler/deploy/config.json ]] || die "build tidak menghasilkan .wrangler/deploy/config.json."
built="$(node -e 'const p=require("path");console.log(p.resolve(".wrangler/deploy",require("./.wrangler/deploy/config.json").configPath))')"
check_config "$built" || die "hasil build tidak cocok dengan env $target."

wrangler_args=(--config "$built" --var "PUBLIC_URL:$public_url")
if ((dry_run)); then
  wrangler_args+=(--dry-run)
else
  wrangler_args+=(--message "$target $(git rev-parse --short HEAD)")
fi

echo "==> [5/5] wrangler deploy (${built#"$PWD"/})"
npx wrangler deploy "${wrangler_args[@]}"
echo "==> selesai: env=$target dry_run=$dry_run"
