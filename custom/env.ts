/**
 * Penanda environment build (PLAN-Z D11). `VITE_APP_ENV` diisi oleh `custom/deploy.sh <env>` (dev atau prod).
 * Nilai kosong atau tidak dikenal dianggap "prod", jadi banner DEV tidak pernah muncul karena salah ketik.
 */
export type AppEnv = "dev" | "prod";

const raw = String(import.meta.env.VITE_APP_ENV ?? "").trim().toLowerCase();

export const APP_ENV: AppEnv = raw === "dev" ? "dev" : "prod";
export const isDev: boolean = APP_ENV === "dev";

/**
 * Repo kode sumber fork (kewajiban AGPL-3.0 pasal 13, PLAN-Z D4). Nilai dari `docs/prod/CONFIG.md`
 * ("Repo kode sumber"); ganti di sini saja bila nama repo berubah.
 */
export const SOURCE_REPO_URL = "https://github.com/adibpwd/sebar-post-friends";
