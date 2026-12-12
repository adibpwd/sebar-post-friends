/**
 * Rebrand saat build (lihat docs/PLAN-REBRAND.md). Tidak mengedit src/: semua perubahan terjadi di bundle browser.
 *
 * 1. Teks yang tampil (string literal, template, teks JSX) di src/, shared/ dan custom/:
 *    "Postflare" -> APP_NAME, "workspace(s)" -> WORKSPACE_WORD. Kode tidak tersentuh: string tanpa spasi
 *    (key API, permission "workspace.manage", cache key) dilewati, kecuali label persis "Workspace(s)".
 * 2. Modul di custom/aliases.ts (Logo, primitif UI, DashboardPage) dialihkan ke penggantinya di custom/.
 * 3. Profile: section iPhone, CLI dan API & MCP dihapus (cocok persis; kalau tidak ketemu, build gagal).
 * 4. Judul tab dan favicon di hasil build diganti; ditambah viewport-fit=cover dan theme-color.
 * 5. Hook writeBundle: buildLanding (custom/landing/) dan applyFingerprint (custom/fingerprint/).
 *
 * Hanya environment "client". Worker (Privacy/Terms, email, pesan error API) tidak diubah.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, join } from "node:path";
import ts from "typescript";
import type { Plugin } from "vite";
import { ALIASES } from "./aliases";
import { APP_NAME, WORKSPACE_WORD } from "./brand";
import { applyFingerprint } from "./fingerprint/index";
// "./landing" saja akan mengenai landing.ts lama.
import { buildLanding } from "./landing/index";

const root = fileURLToPath(new URL("..", import.meta.url));
const ALIAS_BY_PATH = new Map(ALIASES.map((a) => [a.from, a.to]));
/** Saringan murah sebelum resolve: hanya import yang nama file-nya ada di tabel alias. */
const ALIAS_NAMES = new Set(ALIASES.map((a) => basename(a.from, ".tsx")));

/** Teks yang sengaja tetap "Postflare": nama workflow GitHub yang memang ada di repo. */
const KEEP_POSTFLARE = [/Postflare update/];

/** Warna bar browser, sama dengan warna dasar body di glass.css. */
const THEME_COLOR = { light: "#d3eef6", dark: "#07181f" };

/** Tag index.html upstream yang diganti: [asli, pengganti]. */
const HTML_EDITS: Array<[string, string]> = [
  ["<title>Postflare</title>", `<title>${APP_NAME}</title>`],
  [
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    [
      '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />',
      ...Object.entries(THEME_COLOR).map(([mode, color]) => `<meta name="theme-color" media="(prefers-color-scheme: ${mode})" content="${color}" />`),
    ].join("\n    "),
  ],
];

/** Penghapusan blok: [akhiran path file, teks persis]. */
const REMOVALS: Array<[string, string]> = [
  ["src/pages/ProfilePage.tsx", "        <IphoneSection />\n"],
  ["src/pages/ProfilePage.tsx", "        <KeysSection onCreated={setToken} />\n"],
  ["src/pages/ProfilePage.tsx", "        <CliSection />\n"],
  ["src/pages/ProfilePage.tsx", "        <DocsSection token={token} />\n"],
  ["src/pages/ProfilePage.tsx", "        <DocsSection token={null} demo />\n"],
  // Dialog "API key baru": contoh CLI dan rujukan ke section "API & MCP" yang sudah dihapus.
  ["src/pages/ProfilePage.tsx", "            <div className=\"space-y-2 border-t border-zinc-100 pt-4 dark:border-zinc-800\">\n              <p className=\"text-sm font-medium\">Use it with the CLI</p>\n              <p className=\"text-xs text-zinc-500\">Log in (asks for the key, paste it there):</p>\n              <CommandLine command={`pf login --url ${base}`} />\n              <p className=\"pt-1 text-xs text-zinc-500\">Or without saving it, e.g. in CI:</p>\n              <CommandLine command={`POSTFLARE_URL=${base} POSTFLARE_API_KEY=${created.token} pf accounts`} />\n            </div>\n            <p className=\"text-xs text-zinc-500\">The snippets in “API & MCP” below now include this key until you leave the page.</p>\n"],
];

function caseLike(word: string, sample: string) {
  return sample[0] === sample[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;
}

export function rewriteText(text: string): string {
  let out = text;
  if (!KEEP_POSTFLARE.some((re) => re.test(out))) out = out.replace(/\bPostflare\b/g, APP_NAME);
  return out.replace(/\b([Ww]orkspace)(s?)\b/g, (_m, w: string, s: string) => caseLike(s ? WORKSPACE_WORD.many : WORKSPACE_WORD.one, w));
}

/** True kalau isi string kemungkinan besar teks untuk manusia, bukan nilai kode. */
function isProse(value: string) {
  return /\s/.test(value) || /^(Workspaces?|Postflare)$/.test(value);
}

export function rewriteSource(code: string, id: string): string {
  const kind = id.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true, kind);
  const edits: Array<{ start: number; end: number; text: string }> = [];
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    let start = -1;
    let value = "";
    if (ts.isJsxText(node)) {
      start = node.pos;
      value = node.text;
    } else if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      start = node.getStart(sf);
      value = node.text;
    }
    if (start >= 0 && isProse(value)) {
      const raw = code.slice(start, node.end);
      const next = rewriteText(raw);
      if (next !== raw) edits.push({ start, end: node.end, text: next });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  let out = code;
  for (const e of edits.sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

export function rebrand(): Plugin {
  const aliased = new Set<string>();
  const removed = new Set<number>();
  return {
    name: "custom-rebrand",
    enforce: "pre",
    applyToEnvironment: (env) => env.name === "client",
    async resolveId(source, importer, options) {
      if (!importer || !ALIAS_NAMES.has(basename(source, ".tsx"))) return null;
      const r = await this.resolve(source, importer, { ...options, skipSelf: true });
      const to = r && ALIAS_BY_PATH.get(r.id);
      if (!to || importer === to) return null;
      aliased.add(r.id);
      return to;
    },
    transform(code, id) {
      const file = id.split("?")[0];
      if (!/\.(tsx?)$/.test(file) || /\.test\.tsx?$/.test(file) || file.includes("/node_modules/")) return null;
      if (!["/src/", "/shared/", "/custom/"].some((d) => file.startsWith(join(root, d)))) return null;
      let out = code;
      REMOVALS.forEach(([suffix, text], i) => {
        if (!file.endsWith(suffix)) return;
        if (!out.includes(text)) this.error(`rebrand: "${text.trim()}" tidak ditemukan di ${suffix} (upstream berubah?)`);
        out = out.replace(text, "");
        removed.add(i);
      });
      out = rewriteSource(out, file);
      return out === code ? null : { code: out, map: null };
    },
    transformIndexHtml(html) {
      return HTML_EDITS.reduce((out, [from, to]) => {
        if (!out.includes(from)) throw new Error(`rebrand: "${from}" tidak ditemukan di index.html (upstream berubah?)`);
        return out.replace(from, to);
      }, html);
    },
    generateBundle() {
      if (this.environment.mode !== "build") return;
      const unused = ALIASES.filter((a) => !aliased.has(a.from)).map((a) => a.from);
      if (unused.length) this.error(`rebrand: alias tidak pernah terpakai: ${unused.join(", ")}`);
      const leaked = [...this.getModuleIds()].filter((id) => ALIAS_BY_PATH.has(id.split("?")[0]));
      if (leaked.length) this.error(`rebrand: modul asli masih ikut ter-bundle: ${leaked.join(", ")}`);
      const missing = REMOVALS.filter((_, i) => !removed.has(i)).map(([f, t]) => `${f}: ${t.trim()}`);
      if (missing.length) this.error(`rebrand: blok tidak dihapus: ${missing.join(", ")}`);
    },
    writeBundle(options) {
      const dir = options.dir!;
      writeFileSync(join(dir, "favicon.svg"), readFileSync(join(root, "custom/favicon.svg")));
      buildLanding(root, dir);
      applyFingerprint(dir);
    },
  };
}
