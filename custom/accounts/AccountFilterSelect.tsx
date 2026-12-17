import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { ProviderLogo } from "../../src/components/ProviderLogo";
import { groupFilterValue } from "../../src/lib/accountGroups";
import { useApp } from "../../src/lib/app";
import { cn } from "../../src/lib/format";

/** Filter Posts dan Calendar: panel berisi grup (chip) dan akun berlogo. Nilai sama dengan versi upstream. */
export function AccountFilterSelect({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const { accounts, groups, providerMap } = useApp();
  const box = useRef<HTMLDetailsElement>(null);
  const selected = accounts.find((a) => a.id === value)?.name ?? groups.find((g) => groupFilterValue(g.id) === value)?.name ?? "All accounts";
  const pick = (v: string) => {
    onChange(v);
    if (box.current) box.current.open = false;
  };
  const chip = (v: string) =>
    cn("sp-focus rounded-full px-3 py-1.5 text-sm ring-1", v === value ? "bg-zinc-900 text-white ring-zinc-900 dark:bg-white dark:text-zinc-900" : "ring-zinc-200 dark:ring-zinc-700");
  return (
    <details
      ref={box}
      className={cn("relative", className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") e.currentTarget.open = false;
      }}
    >
      <summary className="sp-focus flex cursor-pointer list-none items-center justify-between gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 ring-zinc-200 dark:ring-zinc-700" aria-label={`Filter: ${selected}`}>
        <span className="truncate">{selected}</span>
        <ChevronDown className="size-4 shrink-0" />
      </summary>
      <div tabIndex={-1} className="absolute left-0 z-30 mt-2 max-h-80 w-64 overflow-y-auto rounded-2xl bg-white p-3 shadow-lg ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip("")} onClick={() => pick("")}>
            All accounts
          </button>
          {groups.map((g) => (
            <button key={g.id} type="button" className={chip(groupFilterValue(g.id))} onClick={() => pick(groupFilterValue(g.id))}>
              {g.name}
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-1">
          {accounts.map((a) => {
            const provider = providerMap.get(a.provider);
            return (
              <li key={a.id}>
                <button type="button" aria-pressed={a.id === value} onClick={() => pick(a.id)} className={cn("sp-focus flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm", a.id === value && "bg-zinc-100 dark:bg-zinc-800")}>
                  {provider && <ProviderLogo provider={provider} size="sm" />}
                  <span className="truncate">{a.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
