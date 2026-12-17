# Deploy dev dan prod

Satu codebase, dua env. Yang membedakan hanya config lokal dan `VITE_APP_ENV`. Aturan branch: `../docs/BRANCHING.md`.

| | dev | prod |
|---|---|---|
| URL | https://sebarpost-friends.example.com | https://sebarpost.example.com |
| Worker | `postflare` | `sebarpost` |
| Config wrangler (root repo) | `wrangler.local.dev.jsonc` | `wrangler.local.prod.jsonc` |
| Env file | `custom/env/dev.env` | `custom/env/prod.env` |
| Sumber deploy | branch `dev` | tag `v*` di `main` |

**Deploy sungguhan hanya oleh PM setelah user setuju.** Agent hanya boleh `--dry-run`. Jangan `npm run deploy` (itu memakai UI upstream dan config lama).

## Persiapan (sekali per mesin)

```bash
cp custom/env/dev.env.example custom/env/dev.env
cp custom/env/prod.env.example custom/env/prod.env
# hanya bila belum ada; lalu isi database_id
cp -n custom/env/wrangler.local.dev.example.jsonc wrangler.local.dev.jsonc
cp -n custom/env/wrangler.local.prod.example.jsonc wrangler.local.prod.jsonc
npm ci
npx wrangler login
```

`wrangler.local*.jsonc` harus ada di `.git/info/exclude` (baris `wrangler.local*.jsonc` atau `wrangler.local.*.jsonc` plus `wrangler.local.jsonc` di `.gitignore`). `*.env` di folder ini sudah diabaikan oleh `.gitignore` setempat.

## Deploy

```bash
custom/deploy.sh dev --dry-run          # cek saja
custom/deploy.sh dev                    # dari branch dev
custom/deploy.sh prod --dry-run
git checkout vX.Y.Z && custom/deploy.sh prod --yes-prod
```

Urutan: cek env dan config, cek kode di luar `custom/`, `tsc -b`, typecheck `custom/`, `vite build`, `wrangler deploy --config dist/<worker>/wrangler.json`. Yang di-deploy adalah config hasil build (memuat aset dan bundle), yang dibuat dari `wrangler.local.<env>.jsonc`.

Skrip berhenti bila:
- env tidak disebut, env file atau config tidak ada, atau nama Worker/D1/R2/Workflow/`PUBLIC_URL` tidak cocok dengan env;
- masih ada placeholder `<...>` di config;
- ada perubahan di luar `custom/` selain pengecualian legal (PLAN-Z D4);
- (deploy sungguhan) config belum punya route untuk host `PUBLIC_URL`;
- (prod sungguhan) tanpa `--yes-prod`, HEAD bukan tag `v*`, HEAD tidak ada di `main` lokal, atau working tree tidak bersih.

Pada `--dry-run`, tiga syarat terakhir hanya dilaporkan sebagai catatan.

Migrasi D1 diterapkan otomatis oleh Worker pada request pertama (`worker/lib/migrate.ts`); tidak ada langkah migrate terpisah.

Setelah deploy: buka URL env, login, cek banner "DEV" (hanya dev) dan satu post terjadwal.

## Rollback (kembali ke versi Worker sebelumnya)

```bash
C=wrangler.local.prod.jsonc                 # atau wrangler.local.dev.jsonc
npx wrangler deployments list --config $C   # deployment terakhir dan Version ID
npx wrangler versions list --config $C
npx wrangler rollback <VERSION_ID> --config $C --message "alasan"
```

Rollback juga butuh persetujuan user. Batasannya:
- Yang kembali adalah kode, aset, dan binding versi itu. Isi D1 dan R2 **tidak** ikut kembali.
- Migrasi D1 tidak dibatalkan. Migrasi upstream bersifat aditif, tetapi cek dulu bila rilis itu membawa migrasi baru.
- Secret yang diubah setelah versi itu perlu dicek ulang.

Setelah rollback, perbaiki lewat `hotfix/*` (prod) atau `fix/*` (dev), lalu deploy tag atau commit baru.
