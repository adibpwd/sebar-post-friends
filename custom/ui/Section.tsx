import type { ReactNode } from "react";
import { cn } from "../../src/lib/format";
import { Card } from "./Misc";

/** Settings-style card: round tinted icon, title and description on top, content below (single column). */
export function Section({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("p-5 sm:p-6", className)}>
      <div className="flex items-start gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-400/15 dark:text-brand-300 [&_svg]:size-[18px]">
          {icon}
        </div>
        <div className="min-w-0 pt-0.5">
          <h2 className="text-[15px] font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h2>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
        </div>
      </div>
      <div className="mt-5 min-w-0">{children}</div>
    </Card>
  );
}

/** Shown in place of a page the current role cannot open. */
export function Notice({ tone = "zinc", children, className }: { tone?: "zinc" | "amber" | "red"; children: ReactNode; className?: string }) {
  const tones = {
    zinc: "bg-zinc-900/[0.05] text-zinc-700 dark:bg-white/[0.07] dark:text-zinc-300",
    amber: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
    red: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-200",
  };
  return <div className={cn("rounded-[var(--sp-r-field,14px)] px-4 py-3 text-sm", tones[tone], className)}>{children}</div>;
}
