import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { errorMessage, isPlanLimit } from "../../src/lib/api";
import { cn } from "../../src/lib/format";
import "./toast-b.css";

type Kind = "success" | "error" | "info";
const TONES = {
  success: { Icon: CheckCircle2, chip: "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300" },
  error: { Icon: XCircle, chip: "bg-red-500/15 text-red-700 dark:bg-red-400/15 dark:text-red-300" },
  info: { Icon: Info, chip: "bg-sky-500/15 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300" },
} as const;
interface Toast {
  id: number;
  kind: Kind;
  title: string;
  description?: string;
}

interface ToastApi {
  success: (title: string, description?: string) => void;
  error: (titleOrError: unknown, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const Ctx = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (kind: Kind, title: string, description?: string) => {
      const id = nextId++;
      setToasts((t) => [...t.slice(-4), { id, kind, title, description }]);
      setTimeout(() => dismiss(id), kind === "error" ? 7000 : 4000);
    },
    [dismiss],
  );
  const api = useMemo<ToastApi>(
    () => ({
      success: (t, d) => push("success", t, d),
      info: (t, d) => push("info", t, d),
      // Plan limits (402) get the upgrade dialog of the layout instead (PlanLimitDialog).
      error: (e, d) => void (isPlanLimit(e) || push("error", typeof e === "string" ? e : errorMessage(e), d)),
    }),
    [push],
  );
  return (
    <Ctx.Provider value={api}>
      {children}
      {/* Atas kanan (desktop) / atas tengah (ponsel, jauh dari dock di bawah). z-60 sesuai kontrak. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end sm:px-0"
      >
        {toasts.map((t) => {
          const tone = TONES[t.kind];
          return (
            <div
              key={t.id}
              className="sp-glass spb-toast pointer-events-auto flex w-[min(380px,calc(100vw-2rem))] items-start gap-3 py-3 pl-3.5 pr-2.5 text-zinc-900 dark:text-zinc-50"
            >
              <span className={cn("mt-px flex size-8 shrink-0 items-center justify-center rounded-full", tone.chip)}>
                <tone.Icon className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1 pt-1">
                <p className="whitespace-pre-line break-words text-sm font-medium leading-snug">{t.title}</p>
                {t.description && <p className="mt-0.5 break-words text-sm text-zinc-600 dark:text-zinc-300">{t.description}</p>}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                className="relative flex size-8 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-900/[0.07] hover:text-zinc-900 after:absolute after:-inset-1.5 after:content-[''] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-100"
                aria-label="Dismiss"
              >
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast outside ToastProvider");
  return ctx;
}
