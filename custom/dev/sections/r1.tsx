import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Settings, Sparkles } from "lucide-react";

/** R1: swatch token (terang + gelap), radius, bayangan, tipografi, demo utilitas. Hanya aktif di /__ui (dev). */

type Pair = { light?: string; dark?: string };

/** Membaca token `--sp-*` apa adanya dari stylesheet yang dimuat: :root = terang, @media dark = gelap. */
function readTokens(): Record<string, Pair> {
  const out: Record<string, Pair> = {};
  const visit = (rules: CSSRuleList, dark: boolean) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule) {
        const c = rule.conditionText;
        if (c.includes("prefers-color-scheme") && c.includes("dark")) visit(rule.cssRules, true);
      } else if (rule instanceof CSSLayerBlockRule) {
        visit(rule.cssRules, dark);
      } else if (rule instanceof CSSStyleRule && rule.selectorText === ":root") {
        for (const name of Array.from(rule.style)) {
          if (!name.startsWith("--sp-")) continue;
          (out[name] ??= {})[dark ? "dark" : "light"] = rule.style.getPropertyValue(name).trim();
        }
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      visit(sheet.cssRules, false);
    } catch {
      /* stylesheet lintas origin: lewati */
    }
  }
  return out;
}

const COLORS = [
  "--sp-canvas",
  "--sp-paper",
  "--sp-paper-2",
  "--sp-glass",
  "--sp-glass-strong",
  "--sp-edge",
  "--sp-line",
  "--sp-ink",
  "--sp-ink-2",
  "--sp-ink-3",
  "--sp-brand",
  "--sp-brand-2",
  "--sp-brand-deep",
];
const ZINC = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

function Chip({ color, canvas }: { color?: string; canvas?: string }) {
  return (
    <div className="flex h-12 items-stretch rounded-lg p-1.5 outline outline-1 outline-zinc-500/30" style={{ backgroundColor: canvas }}>
      <div className="w-full rounded-md outline outline-1 outline-zinc-500/30" style={{ backgroundColor: color }} />
    </div>
  );
}

function useFontStatus() {
  const [s, set] = useState<{ loaded: boolean; src: string } | null>(null);
  useEffect(() => {
    let live = true;
    document.fonts.load('700 16px "Plus Jakarta Sans"', "Aa 0123").then(() => {
      if (!live) return;
      const face = Array.from(document.fonts).find((f) => f.family.replace(/"/g, "") === "Plus Jakarta Sans");
      const res = performance.getEntriesByType("resource").find((e) => e.name.includes("plus-jakarta-sans"));
      set({ loaded: face?.status === "loaded", src: res ? new URL(res.name).origin + new URL(res.name).pathname : "(belum ada entri resource)" });
    });
    return () => {
      live = false;
    };
  }, []);
  return s;
}

export default function R1Section() {
  const tokens = useMemo(readTokens, []);
  const font = useFontStatus();
  const [replay, setReplay] = useState(0);
  const canvas = { light: tokens["--sp-canvas"]?.light, dark: tokens["--sp-canvas"]?.dark };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-lg font-bold">R1: token dan tema</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Warna di bawah dibaca langsung dari stylesheet (terang dari <code>:root</code>, gelap dari <code>prefers-color-scheme</code>), jadi
          keduanya tampil sekaligus. Demo utilitas mengikuti mode sistem; ganti lewat DevTools &gt; Rendering.
        </p>
      </header>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Token warna kontrak</h3>
        <div className="grid grid-cols-[9rem_1fr_1fr] items-center gap-x-3 gap-y-1.5 text-xs">
          <span />
          <span className="font-semibold">terang</span>
          <span className="font-semibold">gelap</span>
          {COLORS.map((name) => (
            <FragmentRow key={name} name={name} pair={tokens[name] ?? {}} canvas={canvas} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Tinta (skala zinc di @theme)</h3>
        <div className="grid grid-cols-11 gap-1 text-center text-[10px]">
          {ZINC.map((n) => (
            <div key={n}>
              <div className="h-10 rounded-md outline outline-1 outline-zinc-500/30" style={{ backgroundColor: `var(--color-zinc-${n})` }} />
              {n}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Radius</h3>
        <div className="flex flex-wrap items-end gap-3 text-center text-[11px]">
          {(["pill", "field", "card", "sheet"] as const).map((k) => (
            <div key={k}>
              <div className="mb-1 h-16 w-24 bg-brand-500/25 outline outline-1 outline-brand-500" style={{ borderRadius: `var(--sp-r-${k})` }} />
              --sp-r-{k}
            </div>
          ))}
          {(["rounded-lg", "rounded-xl", "rounded-2xl"] as const).map((c) => (
            <div key={c}>
              <div className={`mb-1 h-16 w-24 bg-brand-500/25 outline outline-1 outline-brand-500 ${c}`} />
              {c}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Bayangan</h3>
        <div className="flex flex-wrap gap-4 text-center text-[11px]">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex h-20 w-32 items-center justify-center rounded-xl" style={{ background: "var(--sp-paper-2)", boxShadow: `var(--sp-shadow-${n})` }}>
              --sp-shadow-{n}
            </div>
          ))}
          {(["shadow-sm", "shadow-md", "shadow-xl"] as const).map((c) => (
            <div key={c} className={`flex h-20 w-32 items-center justify-center rounded-xl ${c}`} style={{ background: "var(--sp-paper-2)" }}>
              {c}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Tipografi</h3>
        <p className="mb-2 text-xs">
          Plus Jakarta Sans:{" "}
          {font ? (
            <b className={font.loaded ? "text-brand-700 dark:text-brand-400" : "text-red-600"}>{font.loaded ? "termuat" : "TIDAK termuat"}</b>
          ) : (
            "memeriksa..."
          )}{" "}
          <span className="text-zinc-500">sumber: {font?.src}</span>
        </p>
        <div className="sp-paper rounded-xl p-4">
          <h1 className="text-2xl font-extrabold">Jadwalkan sekali, tayang di mana-mana</h1>
          <h2 className="mt-1 text-lg font-bold">Heading rapat (tracking -0.02em)</h2>
          <p className="mt-2 text-sm">Teks isi 400. Pindah ke mode gelap lewat pengaturan sistem untuk membandingkan keterbacaan.</p>
          <p className="mt-2 text-sm">
            {[200, 300, 400, 500, 600, 700, 800].map((w) => (
              <span key={w} className="mr-3" style={{ fontWeight: w }}>
                {w}
              </span>
            ))}
          </p>
          <p className="mt-2 text-sm">
            <span className="tabular-nums">1111 0000 8888</span> <span className="text-zinc-500">(tabular-nums; tiga baris sama lebar jika fitur tnum ada)</span>
          </p>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Ikon (svg.lucide, stroke 1.6)</h3>
        <div className="flex items-center gap-4">
          <Sparkles className="size-6" />
          <CalendarDays className="size-8" />
          <Settings className="size-10" />
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Utilitas kontrak (di atas kanvas dan gradasi agar blur terlihat)</h3>
        <div
          className="grid gap-4 rounded-2xl p-5 sm:grid-cols-2"
          style={{ backgroundImage: "linear-gradient(120deg, #2cd9bd 0%, #28b2e3 45%, #1a63b5 100%)" }}
        >
          <div className="sp-glass rounded-xl p-4 text-sm" style={{ color: "var(--sp-ink)" }}>
            <b>sp-glass</b>
            <br />
            fill + blur + edge + shadow-2
          </div>
          <div className="sp-glass-strong rounded-xl p-4 text-sm" style={{ color: "var(--sp-ink)" }}>
            <b>sp-glass-strong</b>
            <br />
            lebih pekat, shadow-3
          </div>
          <div className="sp-paper rounded-xl p-4 text-sm" style={{ color: "var(--sp-ink)" }}>
            <b>sp-paper</b>
            <br />
            opak, tanpa blur, shadow-1
          </div>
          <div className="sp-paper-2 rounded-xl p-4 text-sm" style={{ color: "var(--sp-ink)" }}>
            <b>sp-paper-2</b>
            <br />
            lebih terangkat
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="sp-pill sp-paper px-4 py-2 text-sm font-semibold">sp-pill</span>
          <input
            className="sp-pill sp-focus sp-paper-2 px-4 py-2 text-sm outline-none"
            style={{ color: "var(--sp-ink)" }}
            placeholder="sp-focus: klik atau Tab ke sini"
            aria-label="Demo fokus"
          />
          <button
            type="button"
            className="sp-pill sp-focus sp-paper px-4 py-2 text-sm font-semibold"
            style={{ color: "var(--sp-ink)" }}
            onClick={() => setReplay((n) => n + 1)}
          >
            Putar ulang animate-pop
          </button>
          <div key={replay} className="animate-pop sp-pill sp-glass px-4 py-2 text-sm" style={{ color: "var(--sp-ink)" }}>
            animate-pop ({tokens["--sp-dur"]?.light}, spring)
          </div>
        </div>
      </section>
    </div>
  );
}

function FragmentRow({ name, pair, canvas }: { name: string; pair: Pair; canvas: Pair }) {
  return (
    <>
      <code className="text-[11px]">{name}</code>
      <div>
        <Chip color={pair.light} canvas={canvas.light} />
        <code className="text-[10px] text-zinc-500">{pair.light}</code>
      </div>
      <div>
        <Chip color={pair.dark ?? pair.light} canvas={canvas.dark ?? canvas.light} />
        <code className="text-[10px] text-zinc-500">{pair.dark ?? `${pair.light} (sama)`}</code>
      </div>
    </>
  );
}
