/**
 * Hook build sidik jari non-visual (docs/redesign/CONTRACT.md): menimpa file di hasil build client.
 * Dipanggil custom/rebrand.ts di writeBundle. Pemilik: R6 (docs/redesign/agent-r6.md).
 *
 * Tidak menyentuh public/, worker/ atau src/. Yang diubah hanya salinan di `distDir` (vite sudah menyalin public/
 * ke sana sebelum writeBundle). Semua langkah gagal keras kalau teks yang ditarget tidak ada (upstream berubah)
 * atau kalau sesudah diganti masih ada "postflare", sama seperti REMOVALS di rebrand.ts.
 *
 * 1. /privacy/, /terms/, /data-deletion/: isi hukum tetap, hanya nama (dan kata "workspace") diganti. Tidak ada
 *    klausul ditambah atau dihapus. Daftar perubahan untuk ditinjau: custom/fingerprint/legal-changes.md.
 * 2. support/widget.js: nama global, atribut host dan tautan "Powered by" (ke situs upstream) diganti.
 * 3. brand/postflare-*.png: dihapus (tidak ada aset SebarPost 1024/OG di custom/; OG milik R5 di landing/).
 *
 * CATATAN: di instance yang dideploy, /privacy/, /terms/ dan /data-deletion/ ada di `assets.run_worker_first`,
 * jadi yang tampil adalah HTML buatan worker (worker/lib/legal.ts), bukan file di sini. File di sini hanya
 * cadangan. Menutup halaman worker butuh transform bundle worker (milik R0): lihat status/r6.md "Butuh dari".
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { APP_NAME, WORKSPACE_WORD } from "../brand";

/** Halaman hukum di dist/ yang ditulis ulang. */
const LEGAL_PAGES = ["privacy/index.html", "terms/index.html", "data-deletion/index.html"];

const SLUG = APP_NAME.replace(/\W/g, "");

/** Sama dengan rewriteText di rebrand.ts (tidak diimpor: rebrand.ts mengimpor file ini). */
export function rewriteLegal(text: string): string {
  const caseLike = (word: string, sample: string) => (sample[0] === sample[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word);
  return text
    .replace(/\bPostflare\b/g, APP_NAME)
    .replace(/\b([Ww]orkspace)(s?)\b/g, (_m, w: string, s: string) => caseLike(s ? WORKSPACE_WORD.many : WORKSPACE_WORD.one, w));
}

/** Pengganti persis di support/widget.js: [asli, pengganti]. Urutan penting (yang spesifik dulu). */
const WIDGET_EDITS: Array<[string, string]> = [
  [
    'el("a", { href: "https://postflare.ferdi.app", target: "_blank", rel: "noopener" }, "Postflare")',
    `el("span", {}, ${JSON.stringify(APP_NAME)})`,
  ],
  ["window.PostflareSupport", `window.${SLUG}Support`],
  ['host.setAttribute("data-postflare-support"', `host.setAttribute("data-${SLUG.toLowerCase()}-support"`],
];

function read(distDir: string, rel: string): string {
  const file = join(distDir, rel);
  if (!existsSync(file)) throw new Error(`fingerprint: ${rel} tidak ada di ${distDir} (upstream berubah?)`);
  return readFileSync(file, "utf8");
}

function assertClean(rel: string, text: string) {
  const left = text.match(/postflare/gi);
  if (left) throw new Error(`fingerprint: ${rel} masih memuat "postflare" sebanyak ${left.length}x setelah diganti`);
}

function legalPage(distDir: string, rel: string) {
  const before = read(distDir, rel);
  // Halaman legal sudah ditulis ulang di worker/lib/legal.ts (Z6a): hanya atribusi AGPL (terms) dan URL repo yang
  // boleh memuat "Postflare", jadi halaman tanpa kata itu (privacy, data-deletion, repo tanpa "postflare") wajar.
  // Atribusi AGPL dan URL repo sumber (PLAN-Z D4) harus tetap utuh.
  const kept: string[] = [];
  const masked = before.replace(/https:\/\/github\.com\/adibpwd\/postflare|built on Postflare/g, (m) => `@@${kept.push(m) - 1}@@`);
  const after = rewriteLegal(masked);
  assertClean(rel, after);
  writeFileSync(join(distDir, rel), after.replace(/@@(\d+)@@/g, (_m, i) => kept[Number(i)]));
}

function supportWidget(distDir: string) {
  const rel = "support/widget.js";
  let out = read(distDir, rel);
  for (const [from, to] of WIDGET_EDITS) {
    if (!out.includes(from)) throw new Error(`fingerprint: "${from}" tidak ditemukan di ${rel} (upstream berubah?)`);
    out = out.split(from).join(to);
  }
  // Sisa: kata "Postflare" di komentar kepala (tidak mempengaruhi perilaku).
  out = out.replace(/\bPostflare\b/g, APP_NAME);
  assertClean(rel, out);
  writeFileSync(join(distDir, rel), out);
}

function brandAssets(distDir: string) {
  const dir = join(distDir, "brand");
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) if (/^postflare-/i.test(f)) rmSync(join(dir, f));
  if (readdirSync(dir).length === 0) rmSync(dir, { recursive: true });
}

export function applyFingerprint(distDir: string): void {
  for (const rel of LEGAL_PAGES) legalPage(distDir, rel);
  supportWidget(distDir);
  brandAssets(distDir);
}
