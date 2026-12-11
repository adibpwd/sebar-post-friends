# File upstream yang disalin ke `custom/`

UI kustom memakai salinan beberapa file dari `src/`. Kalau upstream mengubah file aslinya, salinan di sini perlu disesuaikan manual.

Commit dasar salinan: `d2fba95` (fix(cli): retry HTTP 429 with Retry-After; cache the server version check for 24 h)

| File asli (upstream) | Salinan | Perubahan di salinan |
|---|---|---|
| `src/main.tsx` | `custom/main.tsx` | import `./theme.css` menggantikan `./index.css` |
| `src/App.tsx` | `custom/App.tsx` | import ke `../src/...`, `Layout` dari `./Layout`; route `playbooks`, `playbooks/:id`, `media`, `workspace` → `<Navigate to="/" replace />` |
| `src/components/Layout.tsx` | `custom/Layout.tsx` | import ke `../src/...`; tanpa menu Playbooks, Media, Workspace settings; tanpa link Workspace settings di `WorkspaceSwitcher` |

## Cek perubahan upstream

```bash
custom/check-upstream.sh
```

Exit 0: file asli tidak berubah sejak commit dasar. Exit 1: ada perubahan, diff ditampilkan. Setelah salinan disesuaikan, perbarui commit dasar di file ini dan di `BASE` dalam `check-upstream.sh`.
