import { cn } from "../src/lib/format";
import { APP_NAME } from "./brand";

/**
 * Pengganti src/components/Logo.tsx (dialihkan oleh custom/rebrand.ts saat build).
 * Ikon: gelembung pesan sederhana. Kotak latar sengaja tetap `fill="#FF500A"` supaya aturan
 * di glass.css (selector `svg > rect[fill="#FF500A"]`) mengubahnya jadi gradasi toska-biru.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1024 1024" className={cn("size-8", className)} aria-hidden>
      <rect width="1024" height="1024" rx="256" fill="#FF500A" />
      <path
        fill="#FFFBF5"
        d="M300 270h424a62 62 0 0 1 62 62v268a62 62 0 0 1-62 62H560L400 774V662h-100a62 62 0 0 1-62-62V332a62 62 0 0 1 62-62z"
      />
      <circle cx="388" cy="466" r="34" style={{ fill: "var(--color-brand-600, #00808a)" }} />
      <circle cx="512" cy="466" r="34" style={{ fill: "var(--color-brand-600, #00808a)" }} />
      <circle cx="636" cy="466" r="34" style={{ fill: "var(--color-brand-600, #00808a)" }} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo className="size-8" />
      <span className="text-[17px] font-semibold tracking-tight text-zinc-900 dark:text-white">{APP_NAME}</span>
    </span>
  );
}
