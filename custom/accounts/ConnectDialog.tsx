import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, FlaskConical, KeyRound, Lock, Settings2 } from "lucide-react";
import { api, isPlanLimit } from "../../src/lib/api";
import { useApp } from "../../src/lib/app";
import { cn } from "../../src/lib/format";
import { useSession } from "../../src/lib/session";
import type { Provider, ProviderCategory } from "../../src/lib/types";
import { invalidate } from "../../src/lib/useFetch";
import { Markdown } from "../../src/components/Markdown";
import { ProviderLogo } from "../../src/components/ProviderLogo";
import { ProviderStatusBadge } from "../../src/components/ProviderStatusBadge";
import { SettingsForm, defaultValues, fieldErrors } from "../../src/components/SettingsForm";
import { Button } from "../../src/components/ui/Button";
import { Dialog } from "../../src/components/ui/Dialog";
import { useToast } from "../../src/components/ui/Toast";

export const CATEGORY_LABELS: Record<ProviderCategory, string> = {
  social: "Social networks",
  video: "Video",
  community: "Communities",
  blog: "Blogs & articles",
  messaging: "Messaging & automation",
  newsletter: "Newsletters",
};
export const CATEGORY_ORDER: ProviderCategory[] = ["social", "video", "community", "messaging", "blog", "newsletter"];

/** Platform yang ditawarkan; dua id dalam satu keluarga = dua cara menyambungkan. */
const FAMILIES: Array<{ name: string; ids: string[] }> = [
  { name: "Instagram", ids: ["instagram", "instagram_standalone"] },
  { name: "Facebook", ids: ["facebook"] },
  { name: "Threads", ids: ["threads"] },
  { name: "TikTok", ids: ["tiktok"] },
  { name: "YouTube", ids: ["youtube"] },
  { name: "LinkedIn", ids: ["linkedin", "linkedin_page"] },
];

export function ConnectDialog({ open, onClose, initialProvider }: { open: boolean; onClose: () => void; initialProvider?: string | null }) {
  const { providerMap } = useApp();
  const [family, setFamily] = useState(0);
  const [selected, setSelected] = useState<Provider | null>(null);
  const [redirecting, setRedirecting] = useState<string | null>(null);
  /** Last authorization URL: if the platform's mobile/desktop app hijacks it and fails, it can be pasted into the browser. */
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (!open) return;
    setFamily(0);
    setRedirecting(null);
    setAuthUrl(null);
    setSelected(initialProvider ? (providerMap.get(initialProvider) ?? null) : null);
    if (initialProvider) {
      const p = providerMap.get(initialProvider);
      // Platforms that offer "use a different account" wait on the Continue screen so the choice can be made.
      if (p && p.enabled && p.allowed !== false && p.auth === "oauth2" && p.configured && !p.switchAccount) void startOAuth(p);
    }
  }, [open, initialProvider]); // eslint-disable-line react-hooks/exhaustive-deps

  async function startOAuth(p: Provider, switchAccount = false) {
    setRedirecting(p.id);
    try {
      const { url } = await api.connect.url(p.id, { switchAccount });
      setAuthUrl(url);
      setSelected(p);
      window.location.href = url;
    } catch (err) {
      toast.error(err);
      setRedirecting(null);
    }
  }

  function pick(p: Provider) {
    if (p.auth === "oauth2" && p.configured && !p.switchAccount) void startOAuth(p);
    else setSelected(p);
  }

  const families = FAMILIES.map((f) => ({
    name: f.name,
    items: f.ids.map((id) => providerMap.get(id)).filter((p): p is Provider => !!p && p.enabled && p.allowed !== false),
  })).filter((f) => f.items.length);
  const current = families[family] ?? families[0];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={selected ? <BackTitle provider={selected} onBack={initialProvider ? undefined : () => setSelected(null)} /> : "Connect an account"}
      description={selected ? undefined : "Pick a platform, then choose what to connect."}
    >
      {selected ? (
        selected.allowed === false ? (
          <NotAllowed provider={selected} onClose={onClose} />
        ) : !selected.enabled ? (
          <ExperimentalDisabled provider={selected} onClose={onClose} />
        ) : !selected.configured ? (
          <NeedsSetup provider={selected} onClose={onClose} />
        ) : selected.auth === "credentials" ? (
          <CredentialsForm provider={selected} onDone={onClose} />
        ) : (
          <div className="p-6 text-center">
            <p className="text-sm text-zinc-500">
              {selected.switchAccount && !redirecting ? `Sign in with ${selected.name} to connect your account.` : `Redirecting to ${selected.name}…`}
            </p>
            <Button className="mt-4" variant="primary" loading={redirecting === selected.id} onClick={() => startOAuth(selected)}>
              Continue with {selected.name}
            </Button>
            {selected.switchAccount && (
              <div className="mx-auto mt-4 max-w-md text-xs text-zinc-500">
                <button
                  type="button"
                  className="font-medium text-zinc-700 underline underline-offset-2 hover:text-zinc-900 disabled:opacity-60 dark:text-zinc-300 dark:hover:text-white"
                  disabled={!!redirecting}
                  onClick={() => startOAuth(selected, true)}
                >
                  {selected.switchAccount.label}
                </button>
                <p className="mt-1">{selected.switchAccount.note}</p>
              </div>
            )}
            {authUrl && (
              <div className="mx-auto mt-6 max-w-md rounded-xl bg-zinc-50 p-4 text-left text-xs text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:ring-zinc-800">
                <p>
                  Did the {selected.name} app open and show an error? Copy the login link and paste it into your browser's address bar
                  instead — typed links stay in the browser.
                </p>
                <Button
                  className="mt-3"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(authUrl).then(() => toast.success("Login link copied"), (err) => toast.error(err))}
                >
                  Copy login link
                </Button>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="flex flex-col sm:min-h-80 sm:flex-row">
          <nav aria-label="Platforms" className="flex gap-1 overflow-x-auto p-3 sm:w-48 sm:flex-col sm:border-r sm:border-zinc-200 dark:sm:border-zinc-800">
            {families.map((f, i) => (
              <button
                key={f.name}
                type="button"
                aria-pressed={f === current}
                onClick={() => setFamily(i)}
                className={cn(
                  "sp-focus flex shrink-0 items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium",
                  f === current ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900" : "hover:bg-zinc-100 dark:hover:bg-zinc-800",
                )}
              >
                <ProviderLogo provider={f.items[0]} size="md" />
                {f.name}
              </button>
            ))}
          </nav>
          {current ? (
            <div className="min-w-0 flex-1 space-y-3 p-5">
              <h3 className="text-lg font-semibold">{current.name}</h3>
              {current.items.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-zinc-200 pb-3 last:border-0 dark:border-zinc-800">
                  <span className="flex min-w-0 flex-1 items-center gap-2 text-sm">
                    {p.name}
                    <ProviderStatusBadge provider={p} />
                  </span>
                  <Button variant="primary" size="sm" loading={redirecting === p.id} disabled={!!redirecting} onClick={() => pick(p)}>
                    {p.configured ? "Connect" : "Set up"}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="flex-1 p-8 text-center text-sm text-zinc-500">No platform is available in this workspace. Ask your admin to enable one.</p>
          )}
        </div>
      )}
    </Dialog>
  );
}

function BackTitle({ provider, onBack }: { provider: Provider; onBack?: () => void }) {
  return (
    <span className="flex items-center gap-2.5">
      {onBack && (
        <button type="button" onClick={onBack} className="-ml-1 rounded-md p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Back">
          <ArrowLeft className="size-4" />
        </button>
      )}
      <ProviderLogo provider={provider} size="md" />
      Connect {provider.name}
      <ProviderStatusBadge provider={provider} />
    </span>
  );
}

function NotAllowed({ provider, onClose }: { provider: Provider; onClose: () => void }) {
  return (
    <div className="p-6">
      <div className="flex gap-4 rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200 dark:bg-zinc-800/40 dark:ring-zinc-800">
        <Lock className="mt-0.5 size-5 shrink-0 text-zinc-400" />
        <div className="text-sm">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{provider.name} is not available in this workspace</p>
          <p className="mt-1 text-zinc-500">Ask the instance admin to enable it for this workspace.</p>
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <Button onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}

function ExperimentalDisabled({ provider, onClose }: { provider: Provider; onClose: () => void }) {
  const navigate = useNavigate();
  const canManage = useSession().canInstance("instance.settings.manage");
  return (
    <div className="p-6">
      <div className="flex gap-4 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900">
        <FlaskConical className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div className="text-sm">
          <p className="font-medium text-amber-900 dark:text-amber-200">{provider.name} is an experimental integration</p>
          <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
            {provider.statusNote ? `${provider.statusNote}. ` : ""}
            New connections are off on this instance.{" "}
            {canManage ? "You can turn on experimental integrations in Instance settings." : "Ask an instance admin to turn on experimental integrations."}
          </p>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onClose}>Close</Button>
        {canManage && (
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              navigate("/admin/settings#integrations");
            }}
          >
            Open Instance settings
          </Button>
        )}
      </div>
    </div>
  );
}

function NeedsSetup({ provider, onClose }: { provider: Provider; onClose: () => void }) {
  const navigate = useNavigate();
  const canConfigure = useSession().canInstance("instance.platforms.manage");
  if (!canConfigure) {
    return (
      <div className="p-6">
        <div className="flex gap-4 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900">
          <Settings2 className="mt-0.5 size-5 shrink-0 text-amber-600" />
          <div className="text-sm">
            <p className="font-medium text-amber-900 dark:text-amber-200">Ask an admin to configure {provider.name}</p>
            <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
              {provider.name} needs a developer app that an instance admin sets up once on the Platforms page. After that, you can connect your accounts here.
            </p>
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="p-6">
      <div className="flex gap-4 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 dark:bg-amber-950/30 dark:ring-amber-900">
        <Settings2 className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <div className="text-sm">
          <p className="font-medium text-amber-900 dark:text-amber-200">{provider.name} needs a developer app first</p>
          <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
            Create an app on {provider.name}'s developer portal and paste its credentials on the Platforms page. It takes a few minutes and is only needed once.
          </p>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onClose}>Not now</Button>
        <Button
          variant="primary"
          onClick={() => {
            onClose();
            navigate(`/platforms/${provider.id}`);
          }}
        >
          Set up {provider.name}
        </Button>
      </div>
    </div>
  );
}

function CredentialsForm({ provider, onDone }: { provider: Provider; onDone: () => void }) {
  const [values, setValues] = useState<Record<string, unknown>>(() => defaultValues(provider.credentialFields));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const toast = useToast();
  const errors = fieldErrors(provider.credentialFields, values);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError(null);
    try {
      const strValues = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : v === undefined ? "" : String(v)]));
      const { ids } = await api.connect.credentials(provider.id, strValues);
      toast.success(`${provider.name} connected`, ids.length > 1 ? `${ids.length} accounts added` : undefined);
      invalidate("accounts");
      onDone();
    } catch (err) {
      if (!isPlanLimit(err)) setError((err as Error).message); // plan limits: PlanLimitDialog
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="space-y-5 p-6">
        {provider.setupNotes && (
          <div className="rounded-xl bg-zinc-50 p-4 ring-1 ring-zinc-200 dark:bg-zinc-800/40 dark:ring-zinc-800">
            <Markdown source={provider.setupNotes} vars={{ redirectUri: provider.redirectUri, baseUrl: new URL(provider.redirectUri).origin }} />
          </div>
        )}
        <SettingsForm
          className="!grid-cols-1"
          fields={provider.credentialFields}
          values={values}
          onChange={(k, v) => setValues((s) => ({ ...s, [k]: v }))}
          errors={errors}
          showErrors={touched}
        />
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900">{error}</p>}
        <p className="flex items-center gap-1.5 text-xs text-zinc-500">
          <KeyRound className="size-3.5" /> Credentials are verified with {provider.name} and stored encrypted.
        </p>
      </div>
      <div className={cn("flex justify-end gap-2 border-t border-zinc-200 bg-zinc-50/60 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900")}>
        <Button onClick={onDone}>Cancel</Button>
        <Button type="submit" variant="primary" loading={busy}>
          Connect
        </Button>
      </div>
    </form>
  );
}
