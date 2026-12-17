import { useState, type ReactNode } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import type { PostStatus } from "../../src/lib/types";
import { cn, copyText } from "../../src/lib/format";
import "./misc-a.css";

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("sp-paper sp-card !rounded-md border-l-4 border-brand-500 !shadow-none p-6", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[color:var(--sp-ink)]">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-[color:var(--sp-ink-2)]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

type Tone = "zinc" | "green" | "red" | "amber" | "blue" | "violet" | "brand";
const tones: Record<Tone, string> = {
  zinc: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  red: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  amber: "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  blue: "bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300",
};

export function Badge({
  tone = "zinc",
  children,
  className,
  dot,
  title,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "sp-pill inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export const STATUS_META: Record<PostStatus, { label: string; tone: Tone; dot: string }> = {
  draft: { label: "Draft", tone: "zinc", dot: "bg-zinc-400" },
  scheduled: { label: "Scheduled", tone: "blue", dot: "bg-sky-500" },
  publishing: { label: "Publishing", tone: "violet", dot: "bg-violet-500" },
  published: { label: "Published", tone: "green", dot: "bg-emerald-500" },
  failed: { label: "Failed", tone: "red", dot: "bg-red-500" },
  cancelled: { label: "Cancelled", tone: "amber", dot: "bg-amber-500" },
  needs_check: { label: "Needs check", tone: "amber", dot: "bg-amber-500" },
};

export function StatusBadge({ status }: { status: PostStatus }) {
  const m = STATUS_META[status];
  return (
    <Badge tone={m.tone} dot>
      {status === "publishing" && <Loader2 className="-ml-0.5 size-3 animate-spin" />}
      {m.label}
    </Badge>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("sp-skeleton", className)} />;
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("size-5 animate-spin text-[color:var(--sp-ink-3)]", className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      {icon && (
        <div className="sp-paper-2 mb-4 flex size-12 items-center justify-center rounded-full text-[color:var(--sp-ink-2)] [&_svg]:size-6">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-[color:var(--sp-ink)]">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-[color:var(--sp-ink-2)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-md bg-zinc-900 px-5 py-4 dark:bg-zinc-800">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-300">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ value: T; label: ReactNode; count?: number }>;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("sp-paper-2 sp-pill inline-flex p-1", className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "sp-pill sp-focus inline-flex items-center gap-1.5 px-3 py-1.5 max-sm:py-3 pointer-coarse:py-3 text-sm font-medium transition-colors",
            value === t.value ? "sp-tab-active" : "sp-tab-inactive",
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="text-xs tabular-nums text-[color:var(--sp-ink-3)]">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="sp-paper-2 sp-pill px-2 py-0.5 font-sans text-[10px] font-medium text-[color:var(--sp-ink-2)]">
      {children}
    </kbd>
  );
}

export function CopyButton({ text, label = "Copy", className, inverted }: { text: string; label?: string; className?: string; inverted?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className={cn(
        "sp-pill sp-focus inline-flex h-8 max-sm:h-11 pointer-coarse:h-11 shrink-0 items-center gap-1.5 px-3 text-xs font-medium transition-colors",
        inverted ? "bg-zinc-800 text-zinc-200 hover:bg-zinc-700" : "sp-paper-2 text-[color:var(--sp-ink-2)] hover:text-[color:var(--sp-ink)]",
        className,
      )}
    >
      {done ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
      {done ? "Copied" : label}
    </button>
  );
}

export function CodeBlock({ code, className }: { code: string; className?: string }) {
  return (
    <div className={cn("group relative", className)}>
      <pre className="sp-card scrollbar-thin overflow-x-auto whitespace-pre-wrap break-all bg-zinc-950 p-4 pr-24 font-mono text-xs leading-relaxed text-zinc-100">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} inverted className="absolute right-2 top-2" />
    </div>
  );
}
