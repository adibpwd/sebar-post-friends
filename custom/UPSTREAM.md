# File upstream yang disalin ke `custom/`

UI kustom memakai salinan beberapa file dari `src/`. Kalau upstream mengubah file aslinya, salinan di sini perlu disesuaikan manual.

Commit dasar salinan: `d2fba95` (fix(cli): retry HTTP 429 with Retry-After; cache the server version check for 24 h)

## Entry dan shell (disalin, diimpor langsung)

| File asli (upstream) | Salinan | Perubahan di salinan |
|---|---|---|
| `src/main.tsx` | `custom/main.tsx` | import `./theme.css` menggantikan `./index.css` |
| `src/App.tsx` | `custom/App.tsx` | import ke `../src/...`, `Layout` dari `./Layout`; route `playbooks`, `playbooks/:id`, `media`, `workspace` → `<Navigate to="/" replace />`; styleguide dev-only di `/__ui` |
| `src/components/Layout.tsx` | `custom/Layout.tsx` | import ke `../src/...`; tanpa menu Playbooks, Media, Workspace settings; tanpa link Workspace settings di `WorkspaceSwitcher` |

## Modul yang di-alias (`custom/aliases.ts`)

Import ke file asli dialihkan ke salinan saat build (`resolveId` di `custom/rebrand.ts`), jadi `src/` tidak diedit.

| File asli (upstream) | Salinan | Perubahan di salinan |
|---|---|---|
| `src/components/Logo.tsx` | `custom/Logo.tsx` | logo SebarPost |
| `src/components/ui/Button.tsx` | `custom/ui/Button.tsx` | hanya path import (R2) |
| `src/components/ui/Misc.tsx` | `custom/ui/Misc.tsx` | hanya path import (R2) |
| `src/components/ui/Form.tsx` | `custom/ui/Form.tsx` | hanya path import (R2) |
| `src/components/ui/Avatar.tsx` | `custom/ui/Avatar.tsx` | hanya path import (R2) |
| `src/components/ui/Section.tsx` | `custom/ui/Section.tsx` | hanya path import (R3) |
| `src/components/ui/Dialog.tsx` | `custom/ui/Dialog.tsx` | hanya path import (R3) |
| `src/components/ui/Menu.tsx` | `custom/ui/Menu.tsx` | hanya path import (R3) |
| `src/components/ui/Toast.tsx` | `custom/ui/Toast.tsx` | hanya path import (R3) |
| `src/components/ui/Confirm.tsx` | `custom/ui/Confirm.tsx` | identik (R3) |
| `src/pages/DashboardPage.tsx` | `custom/pages/DashboardPage.tsx` | hanya path import (R7) |

Kolom "Perubahan" diisi pemilik salinan lewat "Butuh dari" ke R0.
| `src/pages/CalendarPage.tsx` | `custom/pages/CalendarPage.tsx` | susunan header dan legenda (DV2) |
| `src/components/accounts/AccountFilterSelect.tsx` | `custom/accounts/AccountFilterSelect.tsx` | panel chip grup dan akun berlogo (DV2) |
| `src/pages/AccountsPage.tsx` | `custom/pages/AccountsPage.tsx` | chip platform + pilihan grup menggantikan tab Platform/Group/All (DV2) |
| `src/components/accounts/ConnectDialog.tsx` | `custom/accounts/ConnectDialog.tsx` | dua panel, hanya 6 keluarga platform (DV2) |

## Cek setelah menarik update upstream

```bash
git fetch upstream && git merge upstream/main
custom/check-parity.sh
custom/check-core-untouched.sh
```

- `check-parity.sh`: exit 1 kalau upstream mengubah file asli sejak commit dasar, atau export/props salinan tidak lagi cocok. Setelah salinan disesuaikan, perbarui commit dasar di file ini dan `BASE` di `check-parity.sh`.
- `check-core-untouched.sh`: exit 1 kalau ada file di luar `custom/` yang berbeda dari upstream. Dijalankan juga oleh `deploy.sh`.
