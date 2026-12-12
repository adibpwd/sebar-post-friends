import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../src/lib/format";
import "./menu-b.css";

/**
 * Small dropdown menu (glass pill popover). `trigger` gets the props to spread on its button;
 * `children` gets `close`. Closes on outside click and Escape, and opens upwards when there is no room below.
 */
export function Menu({
  trigger,
  children,
  align = "right",
  className,
  width = "w-56",
}: {
  trigger: (props: { onClick: () => void; "aria-haspopup": "menu"; "aria-expanded": boolean }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right";
  className?: string;
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !ref.current || !panel.current) return;
    const r = ref.current.getBoundingClientRect();
    const h = panel.current.offsetHeight;
    setUp(r.bottom + h + 12 > window.innerHeight && r.top > h + 12);
    panel.current.querySelector<HTMLElement>("[role^=menuitem]:not(:disabled)")?.focus();
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(panel.current?.querySelectorAll<HTMLElement>("[role^=menuitem]:not(:disabled)") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      {trigger({ onClick: () => setOpen((o) => !o), "aria-haspopup": "menu", "aria-expanded": open })}
      {open && (
        <div
          ref={panel}
          role="menu"
          onKeyDown={onKeyDown}
          className={cn(
            "sp-glass spb-menu absolute z-40 max-h-80 overflow-y-auto overscroll-contain p-1.5 text-zinc-800 dark:text-zinc-100",
            width,
            align === "right" ? "right-0" : "left-0",
            up ? "bottom-full mb-2" : "top-full mt-2",
            up ? (align === "right" ? "origin-bottom-right" : "origin-bottom-left") : align === "right" ? "origin-top-right" : "origin-top-left",
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  icon,
  checked,
  danger,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  icon?: ReactNode;
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={checked}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex min-h-11 w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-10",
        danger
          ? "text-red-700 hover:bg-red-500/10 focus-visible:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-400/15 dark:focus-visible:bg-red-400/15"
          : checked
            ? "bg-brand-100 font-medium text-brand-800 hover:bg-brand-200/80 focus-visible:bg-brand-200/80 dark:bg-brand-400/15 dark:text-brand-100 dark:hover:bg-brand-400/25 dark:focus-visible:bg-brand-400/25"
            : "text-zinc-800 hover:bg-brand-500/10 focus-visible:bg-brand-500/10 dark:text-zinc-100 dark:hover:bg-brand-400/15 dark:focus-visible:bg-brand-400/15",
      )}
    >
      {icon && <span className="flex size-4 shrink-0 items-center justify-center text-zinc-500 dark:text-zinc-400 [&_svg]:size-4">{icon}</span>}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {checked && <Check className="size-4 shrink-0 text-brand-700 dark:text-brand-300" />}
    </button>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return <p className="px-3.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{children}</p>;
}

export function MenuSeparator() {
  return <div className="mx-3 my-1.5 h-px bg-zinc-900/[0.08] dark:bg-white/10" />;
}
