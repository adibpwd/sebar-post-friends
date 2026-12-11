import { cn } from "../src/lib/format";
import { APP_NAME } from "./brand";
import logoUrl from "./assets/sebarpost-logo.png";
import textUrl from "./assets/sebarpost-text.png";

/**
 * Pengganti src/components/Logo.tsx (dialihkan oleh custom/rebrand.ts saat build).
 * Logo SebarPost dipotong jadi dua gambar terpisah: ikon saja (sebarpost-logo.png)
 * dan teks saja (sebarpost-text.png). Keduanya PNG transparan dari custom/assets/.
 */
export function Logo({ className }: { className?: string }) {
  return <img src={logoUrl} alt="" aria-hidden draggable={false} className={cn("size-8 object-contain", className)} />;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Logo className="size-9" />
      {/* Teks navy kurang terbaca di mode gelap: di sana dijadikan putih. */}
      <img
        src={textUrl}
        alt={APP_NAME}
        draggable={false}
        className="h-[18px] w-auto dark:brightness-0 dark:invert"
      />
    </span>
  );
}
