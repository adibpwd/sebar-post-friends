import { Code } from "lucide-react";
import { APP_NAME } from "../brand";
import { SOURCE_REPO_URL } from "../env";

/**
 * Tautan "Source code" ke repo fork. Kewajiban AGPL-3.0 pasal 13 (PLAN-Z D4): pengguna yang memakai lewat
 * jaringan harus bisa mendapat kode sumber versi yang berjalan. Tampil di dev dan prod, tanpa syarat env.
 * Baris inline di ujung halaman (tidak melayang), jadi tidak menutup tombol atau dock. Area sentuh 44 px.
 */
export function SourceLink({ className = "" }: { className?: string }) {
  return (
    <div className={`mt-10 flex justify-center text-xs ${className}`}>
      <a
        href={SOURCE_REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        title={`${APP_NAME} is open source (AGPL-3.0). View the source code.`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium text-[color:var(--sp-ink-2,#3d5d69)] underline-offset-2 transition hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--sp-brand-deep,#1a63b5)]"
      >
        <Code className="size-3.5" aria-hidden />
        Source code
      </a>
    </div>
  );
}
