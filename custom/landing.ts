/**
 * Landing page (/landing/ dan "/" untuk pengunjung belum login): memakai landing upstream (public/landing/index.html)
 * lengkap dengan fitur dan platform, lalu di-rebrand saat build. Upstream tidak diedit.
 *
 * Yang diubah: nama jadi APP_NAME, logo, warna oranye jadi tosca-biru, dan hal yang tidak relevan dihapus
 * (GitHub, Deploy to Cloudflare, Follow on X, open source, hosted/self-host, REST API, MCP).
 * Kalau teks upstream berubah dan salah satu langkah tidak cocok, build gagal (sama seperti REMOVALS di rebrand.ts).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { APP_NAME } from "./brand";

function replaceOnce(html: string, from: string | RegExp, to: string, label: string): string {
  const hit = typeof from === "string" ? html.includes(from) : from.test(html);
  if (!hit) throw new Error(`landing: "${label}" tidak ditemukan di public/landing/index.html (upstream berubah?)`);
  return typeof from === "string" ? html.replace(from, to) : html.replace(from, to);
}

/** Hapus semua kemunculan (minimal satu). */
function removeAll(html: string, re: RegExp, label: string): string {
  if (!re.test(html)) throw new Error(`landing: "${label}" tidak ditemukan di public/landing/index.html (upstream berubah?)`);
  return html.replace(re, "");
}

/** Hapus satu <article> berdasarkan judul <h3>-nya. */
function removeArticle(html: string, h3: string): string {
  const at = html.indexOf(`<h3>${h3}</h3>`);
  if (at < 0) throw new Error(`landing: kartu "${h3}" tidak ditemukan (upstream berubah?)`);
  const start = html.lastIndexOf("<article", at);
  const end = html.indexOf("</article>", at) + "</article>".length;
  return html.slice(0, start) + html.slice(end).replace(/^\n/, "");
}

export function brandLanding(upstream: string, root: string): string {
  let h = upstream;

  // Bagian yang dibuang.
  h = removeAll(h, /<section id="open-source"[\s\S]*?<\/section>\n*/g, "section open-source");
  h = removeAll(h, /<section id="hosted"[\s\S]*?<\/section>\n*/g, "section hosted");
  h = removeArticle(h, "REST API for your own tools");
  h = removeArticle(h, "MCP server for AI assistants");

  // Tombol dan link yang tidak relevan.
  h = removeAll(h, /<span class="(?:soon|fsoon)[^"]*"[^>]*data-launch-href=[\s\S]*?<\/span>\s*/g, "GitHub / Deploy to Cloudflare");
  h = removeAll(h, /<span class="soon" data-signup="btn sec sm su"[\s\S]*?<\/span>\s*/g, "Sign up coming soon (header)");
  h = removeAll(h, /<a [^>]*data-follow[^>]*>[\s\S]*?<\/a>\s*/g, "Follow on X");
  h = replaceOnce(h, '<a href="#open-source">Open source</a>', "", "nav Open source");
  h = replaceOnce(h, "<span>REST API + MCP server</span><span>AGPL-3.0</span>", "", "meta REST API + AGPL");
  h = replaceOnce(
    h,
    /<a class="pill rv" href="#open-source">[\s\S]*?<\/a>/,
    '<a class="pill rv" href="#features"><b>Beta</b>One calendar for every network</a>',
    "pill hero",
  );

  // Teks.
  h = replaceOnce(h, /<title>[^<]*<\/title>/, `<title>${APP_NAME}: schedule once, publish everywhere</title>`, "title");
  h = replaceOnce(
    h,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${APP_NAME} is a social media scheduler. Compose once, schedule on a calendar and publish to 36 networks including Instagram, TikTok, YouTube, X, LinkedIn and Threads.">`,
    "meta description",
  );
  h = replaceOnce(
    h,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${APP_NAME}: schedule and publish to every social network">`,
    "og:title",
  );
  h = replaceOnce(
    h,
    /<meta property="og:description" content="[^"]*">/,
    '<meta property="og:description" content="Compose once, schedule on a calendar and publish to 36 networks.">',
    "og:description",
  );
  // Gambar preview upstream memuat logo Postflare: dibuang.
  h = removeAll(h, /<meta (?:property="og:image[^"]*"|name="twitter:image") content="[^"]*">\n?/g, "og:image");
  h = removeAll(h, /<link rel="apple-touch-icon"[^>]*>\n?/g, "apple-touch-icon");
  h = replaceOnce(h, 'content="summary_large_image"', 'content="summary"', "twitter:card");

  h = replaceOnce(h, " is a social media scheduler you run on your own Cloudflare account.", " is a social media scheduler.", "lead");
  h = replaceOnce(
    h,
    "Postflare replaces a stack of paid scheduling tools with one small app that lives in your Cloudflare account and talks to every network through its official API.",
    "Postflare brings your whole content calendar into one app that talks to every network through its official API.",
    "features sub",
  );
  h = replaceOnce(h, " to your own R2 bucket and reuse", " and reuse", "media library");
  h = replaceOnce(h, "a durable Cloudflare Workflow", "a durable background job", "workflow");
  h = replaceOnce(h, " Or ask your AI assistant to do it over MCP.", "", "MCP step");
  h = replaceOnce(h, "a Cloudflare Workflow publishes the post", "Postflare publishes the post", "step 3");
  h = replaceOnce(h, "Your accounts, your data, your infrastructure", "Your accounts, your data, your control", "data heading");
  h = replaceOnce(
    h,
    "Postflare is self-hosted. Each deployment runs in its owner's own Cloudflare account; there is no central Postflare server that receives your tokens or content.",
    "Postflare only asks for the permissions it needs to publish your scheduled posts. Your tokens are stored encrypted and never used for anything else.",
    "data sub",
  );
  h = replaceOnce(
    h,
    /<p class="sub rv" style="margin-top:24px;font-size:15px">Read the full[\s\S]*?<\/p>/,
    '<p class="sub rv" style="margin-top:24px;font-size:15px">Read the full <a href="/privacy/" style="color:var(--accent)">Privacy Policy</a> and <a href="/terms/" style="color:var(--accent)">Terms of Service</a>.</p>',
    "data footer paragraph",
  );
  h = h.replace(/\bPostflare\b/g, APP_NAME);

  // Pricing tidak dipakai (beta untuk teman): section dan link navnya dikunci tersembunyi, apa pun jawaban /api/billing/plans.
  h = replaceOnce(h, "</head>", "<style>#pricing,[data-pricing]{display:none!important}</style>\n</head>", "head close");

  // Logo.
  const icon = readFileSync(join(root, "custom/assets/sebarpost-icon-128.png")).toString("base64");
  h = replaceOnce(
    h,
    /<symbol id="logo"[\s\S]*?<\/symbol>/,
    `<symbol id="logo" viewBox="0 0 128 128"><image href="data:image/png;base64,${icon}" width="128" height="128"/></symbol>`,
    "symbol logo",
  );

  // Warna: oranye jadi tosca-biru (sama dengan logo).
  const colors: Array<[string, string]> = [
    ["#fb923c", "#2dd4bf"],
    ["#e11d48", "#2563eb"],
    ["#e8590c", "#00808a"],
    ["251,146,60", "45,212,191"],
    ["225,29,72", "37,99,235"],
    ["249,115,22", "20,184,166"],
  ];
  for (const [from, to] of colors) {
    if (!h.includes(from)) throw new Error(`landing: warna ${from} tidak ditemukan (upstream berubah?)`);
    h = h.split(from).join(to);
  }
  return h;
}
