/**
 * Hook build landing (docs/redesign/CONTRACT.md), dipanggil custom/rebrand.ts di writeBundle.
 * Menulis semua file landing ke <outDir>/landing/. Pemilik: R5.
 *
 * Template sendiri (template.html, og.svg), tidak membaca landing upstream.
 * og.png dirender dari og.svg dengan Chrome/Chromium headless di mesin build.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PROVIDER_NAMES } from "../../shared/providerNames";
import { APP_NAME } from "../brand";

/** Alamat source code (AGPL pasal 13). Kosong = link disembunyikan. PM yang mengisi, lihat status/r5.md. */
const SOURCE_URL: string = "";

/** Integrasi eksperimental: tersembunyi di app, jadi tidak dipromosikan. */
const HIDDEN_PROVIDERS = new Set(["skool"]);

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`landing: placeholder {{${key}}} tidak dikenal`);
    return values[key];
  });
}

/** "Instagram (Facebook login)" dan "Instagram" tampil sekali; "X (Twitter)" jadi "X". */
function platformItems(): string {
  const names = Object.entries(PROVIDER_NAMES)
    .filter(([id]) => !HIDDEN_PROVIDERS.has(id))
    .map(([, name]) => name.replace(/ \(.*\)$/, ""));
  return [...new Set(names)].map((name) => `<li>${name}</li>`).join("");
}

/** Font milik R1: dipakai otomatis bila sudah ada, selain itu fallback stack. */
function copyFont(root: string, dir: string): string {
  const source = join(root, "custom/assets/fonts");
  const font = existsSync(source) ? readdirSync(source).find((f) => /jakarta.*\.woff2$/i.test(f)) : undefined;
  if (!font) return "";
  copyFileSync(join(source, font), join(dir, "font.woff2"));
  return '@font-face{font-family:"SP Jakarta";src:url(/landing/font.woff2) format("woff2");font-weight:200 800;font-display:swap}';
}

/** Screenshot SVG dengan Chrome/Chromium headless (env CHROME_BIN bisa menimpa). */
function renderPng(svg: string, target: string): void {
  const tmp = mkdtempSync(join(tmpdir(), "landing-og-"));
  const source = join(tmp, "og.svg");
  writeFileSync(source, svg);
  const bins = [process.env.CHROME_BIN, "google-chrome", "chromium", "chromium-browser"].filter((b): b is string => !!b);
  try {
    for (const bin of bins) {
      try {
        execFileSync(
          bin,
          ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,630",
            `--user-data-dir=${join(tmp, "profile")}`, `--screenshot=${target}`, pathToFileURL(source).href],
          { stdio: "ignore", timeout: 60_000 },
        );
        if (!existsSync(target)) throw new Error(`landing: ${bin} tidak menghasilkan og.png`);
        return;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }
    throw new Error("landing: Chrome/Chromium tidak ditemukan, og.png tidak bisa dibuat");
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

export function buildLanding(root: string, outDir: string): void {
  const here = join(root, "custom/landing");
  const dir = join(outDir, "landing");
  mkdirSync(dir, { recursive: true });

  // Dev (teman-teman): tanpa landing dan tanpa harga. Worker menyajikan /landing/ untuk "/" bila belum login,
  // jadi halaman ini hanya meneruskan ke /login. Tanpa og.png (tidak butuh Chrome di mesin build).
  if ((process.env.VITE_APP_ENV ?? "").trim().toLowerCase() === "dev") {
    writeFileSync(
      join(dir, "index.html"),
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${APP_NAME}</title><meta http-equiv="refresh" content="0;url=/login"></head><body><p><a href="/login">Sign in</a></p></body></html>\n`,
    );
    return;
  }

  const html = fill(readFileSync(join(here, "template.html"), "utf8"), {
    APP_NAME,
    PLATFORMS: platformItems(),
    FONT_FACE: copyFont(root, dir),
    YEAR: String(new Date().getFullYear()),
    SOURCE_LINK: SOURCE_URL ? `<a href="${SOURCE_URL}">Source code</a>` : "",
  });
  writeFileSync(join(dir, "index.html"), html);
  const og = fill(readFileSync(join(here, "og.svg"), "utf8"), { APP_NAME });
  // Chrome tetap membuat screenshot (halaman error) untuk SVG rusak, jadi cek dulu di sini.
  if (!og.startsWith("<svg") || !og.trimEnd().endsWith("</svg>")) throw new Error("landing: og.svg rusak");
  renderPng(og, join(dir, "og.png"));
}
