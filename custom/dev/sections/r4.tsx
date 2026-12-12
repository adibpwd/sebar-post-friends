import { useState, type CSSProperties, type ReactNode } from "react";
import type { MeDTO } from "../../../src/lib/types";
import { AdminStrip } from "../../shell/AdminStrip";
import { DemoBanner } from "../../shell/DemoBanner";
import { Dock } from "../../shell/Dock";
import { ADMIN_NAV, NAV_LEFT, NAV_RIGHT } from "../../shell/nav";
import { TopBar } from "../../shell/TopBar";

/** Bingkai dengan `transform`: elemen `position: fixed` di dalamnya jadi relatif terhadap bingkai, bukan layar. */
function Frame({ children, height = 120, label }: { children: ReactNode; height?: number; label?: string }) {
  return (
    <figure className="m-0">
      {label && <figcaption className="mb-1 text-xs text-zinc-500">{label}</figcaption>}
      <div
        className="relative overflow-hidden rounded-3xl"
        style={
          {
            height,
            transform: "translateZ(0)",
            background: "linear-gradient(135deg, #d6f6ef 0%, #d3eef8 52%, #c8e2f7 100%)",
            "--banner": "0px",
          } as CSSProperties
        }
      >
        <div className="absolute inset-0 flex items-end justify-around px-6 pb-3 text-[11px] text-zinc-600">
          <span className="rounded-md bg-white/70 px-2 py-1">teks di belakang kaca</span>
          <span className="rounded-md bg-sky-500/70 px-2 py-1 text-white">konten berwarna</span>
          <span className="rounded-md bg-emerald-500/70 px-2 py-1 text-white">biar blur terlihat</span>
        </div>
        {children}
      </div>
    </figure>
  );
}

const MOCK_USER = { id: "u_demo", name: "Adib Pratama", email: "adib@example.com", role: { id: "admin", name: "Admin" } } as unknown as MeDTO["user"];
const UPDATE = { current: "1.4.2", latest: "1.5.0", updateAvailable: true };

const PRESETS = [
  { label: "Admin / editor (5 tab + New post)", left: NAV_LEFT, right: NAV_RIGHT, compose: true },
  { label: "Viewer (4 tab, tanpa New post)", left: NAV_LEFT, right: NAV_RIGHT.slice(0, 1), compose: false },
  { label: "Tanpa posts.read: Dashboard + Accounts + New post", left: NAV_LEFT.slice(0, 1), right: NAV_RIGHT.slice(1), compose: true },
  { label: "Hanya Dashboard, tanpa New post", left: NAV_LEFT.slice(0, 1), right: [], compose: false },
];

export default function R4Section() {
  const [path, setPath] = useState("/calendar");
  const [reconnect, setReconnect] = useState(2);
  // Klik tautan di styleguide jangan pindah halaman: dock mengikuti pilihan "Rute aktif" saja (portal sheet ikut tertangkap).
  const stay = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href");
    if (!a || !href?.startsWith("/")) return;
    e.preventDefault();
    const to = href.split("#")[0];
    if (["/", "/calendar", "/posts", "/analytics", "/accounts", "/profile"].includes(to)) setPath(to);
  };
  return (
    <div className="space-y-6" onClickCapture={stay}>
      <h2 className="text-lg font-semibold">R4: shell (dock, top bar, sheet avatar, admin strip, banner demo)</h2>
      <p className="text-sm text-zinc-600">
        Lebar 320/360/390 diuji lewat ukuran jendela (media query berbasis viewport). Dock di sini dibingkai; di app ia menempel di dasar layar.
      </p>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          Rute aktif
          <select className="rounded-lg border px-2 py-1" value={path} onChange={(e) => setPath(e.target.value)}>
            {["/", "/calendar", "/posts", "/analytics", "/accounts", "/profile"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Perlu reconnect
          <input type="number" min={0} max={120} className="w-16 rounded-lg border px-2 py-1" value={reconnect} onChange={(e) => setReconnect(Number(e.target.value))} />
        </label>
        <label className="flex items-center gap-2">
          Uji keyboard (mobile): <input className="rounded-lg border px-2 py-1" placeholder="fokus di sini" />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {PRESETS.map((p) => (
          <Frame key={p.label} label={p.label}>
            <Dock left={p.left} right={p.right} onCompose={p.compose ? () => alert("composer.open({})") : undefined} reconnect={reconnect} activePath={path} />
          </Frame>
        ))}
      </div>

      <h3 className="text-sm font-semibold">Semua jumlah tab (0-5), dengan dan tanpa tombol New post</h3>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3, 4, 5].flatMap((k) =>
          [true, false].map((compose) => (
            <Frame key={`${k}-${compose}`} label={`${k} tab, ${compose ? "dengan" : "tanpa"} (+)${k === 0 && !compose ? " (tidak dirender)" : ""}`}>
              <Dock
                left={NAV_LEFT.slice(0, Math.min(k, 3))}
                right={NAV_RIGHT.slice(0, Math.max(0, k - 3))}
                onCompose={compose ? () => undefined : undefined}
                reconnect={reconnect}
                activePath={path}
              />
            </Frame>
          )),
        )}
      </div>

      <h3 className="text-sm font-semibold">Top bar + sheet avatar (klik avatar)</h3>
      <Frame height={300}>
        <TopBar user={MOCK_USER} admin={ADMIN_NAV} counts={{ requests: 3, support: 120 }} update={UPDATE} onLogout={() => alert("logout")} />
      </Frame>

      <h3 className="text-sm font-semibold">Admin strip</h3>
      <AdminStrip items={ADMIN_NAV} counts={{ requests: 3, support: 120 }} activePath="/admin/support" />

      <h3 className="text-sm font-semibold">Banner demo</h3>
      <Frame height={56}>
        <DemoBanner />
      </Frame>
    </div>
  );
}
