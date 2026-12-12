import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../../src/lib/format";
import { IconButton } from "./Button";
import "./dialog-b.css";

const stack: symbol[] = [];
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Shared overlay behaviour: portal, Escape (topmost only), focus trap, scroll lock, focus restore. */
export function useOverlay(open: boolean, onClose: () => void, panel: React.RefObject<HTMLDivElement | null>) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const id = Symbol();
    stack.push(id);
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      const el = panel.current;
      if (!el || el.contains(document.activeElement)) return;
      (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
    }, 10);
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === "Tab" && panel.current) {
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((x) => x.offsetParent !== null);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      stack.splice(stack.indexOf(id), 1);
      document.removeEventListener("keydown", onKey);
      if (!stack.length) document.body.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open, panel]);
}

/** Tombol tutup: tampil 36 px, area sentuh 44 px. */
function CloseButton({ onClose, className }: { onClose: () => void; className?: string }) {
  return (
    <IconButton label="Close" onClick={onClose} className={cn("relative shrink-0 after:absolute after:-inset-1 after:content-['']", className)}>
      <X className="size-4" />
    </IconButton>
  );
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(open, onClose, panel);
  if (!open) return null;
  // Lebar hanya dibatasi dari `sm`: di ponsel lembar bawah selalu selebar layar.
  const widths = { sm: "sm:max-w-sm", md: "sm:max-w-lg", lg: "sm:max-w-2xl", xl: "sm:max-w-4xl", full: "sm:max-w-[1400px]" };
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="spb-scrim absolute inset-0" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cn(
          "sp-glass-strong spb-panel spb-dialog relative flex w-full flex-col overflow-hidden text-zinc-900 focus:outline-none dark:text-zinc-50",
          widths[size],
          size === "full" && "spb-dialog-full",
          className,
        )}
      >
        <div className="spb-handle" aria-hidden="true" />
        {title && (
          <div className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3 pt-4 sm:px-6 sm:pt-6">
            <div className="min-w-0">
              <h2 id={titleId} className="text-[17px] font-semibold leading-snug tracking-tight">
                {title}
              </h2>
              {description && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{description}</p>}
            </div>
            <CloseButton onClose={onClose} className="-mr-1.5 -mt-1" />
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="spb-footer flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 py-3.5 sm:px-6 sm:py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(open, onClose, panel);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-40 flex justify-end p-0 sm:p-3">
      <div className="spb-scrim absolute inset-0" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          "sp-glass-strong spb-panel spb-drawer relative flex h-full w-full flex-col overflow-hidden text-zinc-900 focus:outline-none dark:text-zinc-50",
          width,
        )}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 px-5 pb-2 pt-4 sm:px-6 sm:pt-5">
          <div id={titleId} className="min-w-0 flex-1 text-base font-semibold tracking-tight">
            {title}
          </div>
          <CloseButton onClose={onClose} className="-mr-1.5" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="spb-footer flex shrink-0 flex-wrap items-center gap-2 px-5 py-3.5 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
