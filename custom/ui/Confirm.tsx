import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
}

type ConfirmFn = (o: ConfirmOptions) => Promise<boolean>;
const Ctx = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(v: boolean) => void>(undefined);
  const confirm = useCallback<ConfirmFn>(
    (o) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );
  const close = (v: boolean) => {
    resolver.current?.(v);
    resolver.current = undefined;
    setOpts(null);
  };
  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Dialog
        open={!!opts}
        onClose={() => close(false)}
        size="sm"
        footer={
          <>
            <Button onClick={() => close(false)} className="flex-1 sm:flex-none">
              Cancel
            </Button>
            <Button variant={opts?.danger ? "danger" : "primary"} onClick={() => close(true)} data-autofocus className="flex-1 sm:flex-none">
              {opts?.confirmLabel ?? "Confirm"}
            </Button>
          </>
        }
      >
        {opts && (
          <div className="flex gap-4 px-5 pb-5 pt-4 sm:px-6 sm:pt-6">
            {opts.danger && (
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-400/15">
                <AlertTriangle className="size-5 text-red-700 dark:text-red-300" />
              </div>
            )}
            <div className="min-w-0 pt-0.5">
              <h2 className="text-[17px] font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">{opts.title}</h2>
              {opts.message && <div className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">{opts.message}</div>}
            </div>
          </div>
        )}
      </Dialog>
    </Ctx.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useConfirm outside ConfirmProvider");
  return ctx;
}
