import { isDev } from "../env";

/**
 * Tab "DEV" tipis yang menggantung di tepi atas layar, hanya di environment dev (PLAN-Z D11).
 * Tidak mengubah tata letak (tidak memakai `--banner`) dan `pointer-events: none`, jadi tidak pernah menutup
 * atau menahan tombol di bawahnya. Berada di tengah atas, area yang kosong di top bar. Gaya kaca mengikuti
 * token `--sp-*` (tokens.css); teks mengikuti UI (Inggris, belum ada sistem i18n di aplikasi).
 */
export function EnvBanner() {
  if (!isDev) return null;
  return (
    <div
      role="note"
      aria-label="Development environment"
      className="pointer-events-none fixed left-1/2 z-[35] -translate-x-1/2 select-none print:hidden"
      style={{ top: "env(safe-area-inset-top, 0px)" }}
    >
      <span
        className="flex h-[18px] items-center rounded-b-[10px] px-2.5 text-[10px] font-bold uppercase leading-none tracking-[0.14em]"
        style={{
          color: "#04303b",
          background:
            "linear-gradient(90deg, color-mix(in srgb, var(--sp-brand, #2cd9bd) 62%, transparent), color-mix(in srgb, var(--sp-brand-2, #28b2e3) 62%, transparent))",
          backdropFilter: "var(--sp-blur, blur(20px) saturate(1.8))",
          WebkitBackdropFilter: "var(--sp-blur, blur(20px) saturate(1.8))",
          boxShadow: "inset 0 -1px 0 rgb(255 255 255 / 0.45), 0 4px 12px -6px rgb(0 70 95 / 0.5)",
        }}
      >
        DEV
      </span>
    </div>
  );
}
