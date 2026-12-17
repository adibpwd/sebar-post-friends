import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { ArrowRight, Mail } from "lucide-react";
import { api } from "../src/lib/api";
import { useApp } from "../src/lib/app";
import { needsEmail, useSession } from "../src/lib/session";
import { useUpdateStatus } from "../src/lib/updates";
import { useVisiblePoll } from "../src/lib/poll";
import { useFetch } from "../src/lib/useFetch";
import { useComposer } from "../src/pages/composer/ComposerProvider";
import { BillingBanner } from "../src/components/billing/BillingBanner";
import { PlanLimitDialog } from "../src/components/billing/PlanLimitDialog";
import { AdminStrip } from "./shell/AdminStrip";
import { DemoBanner } from "./shell/DemoBanner";
import { EnvBanner } from "./shell/EnvBanner";
import { SourceLink } from "./shell/SourceLink";
import { Dock } from "./shell/Dock";
import { TopBar } from "./shell/TopBar";
import { ADMIN_NAV, isAdminPath, NAV_LEFT, NAV_RIGHT } from "./shell/nav";

/**
 * Shell redesign 2.0: tanpa sidebar. Top bar melayang (wordmark, update, avatar), dock pil kaca di bawah,
 * sheet avatar (profil, admin, log out), strip admin di halaman admin. Logika sama dengan src/components/Layout.tsx.
 */
export function Layout({ onLogout }: { onLogout: () => void }) {
  const location = useLocation();
  const composer = useComposer();
  const { accounts } = useApp();
  const { can, canInstance, workspace, user } = useSession();
  const canWrite = can("posts.write");

  // "n" opens the composer from anywhere (outside of inputs).
  useEffect(() => {
    if (!canWrite) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "n" || e.key === "c") {
        e.preventDefault();
        composer.open({});
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [composer, canWrite]);

  const reconnect = accounts.filter((a) => a.status === "reconnect").length;
  const allowed = (items: typeof NAV_LEFT) => (workspace ? items.filter((n) => !n.permission || can(n.permission)) : []);
  const left = allowed(NAV_LEFT);
  const right = allowed(NAV_RIGHT);
  const admin = ADMIN_NAV.filter((n) => n.instance && canInstance(n.instance));
  const { data: update } = useUpdateStatus();
  // Admin → Requests badge: access requests waiting for a review.
  const requests = useFetch(canInstance("instance.users.manage") ? "access-requests:count" : null, api.accessRequests.count, ["requests"]);
  // Admin → Support badge: chats with unread customer messages (rechecked every minute while the tab is visible).
  const support = useFetch(canInstance("instance.support.manage") ? "support:count" : null, api.support.count, ["support"]);
  useVisiblePoll(() => support.refetch(), 60_000, canInstance("instance.support.manage"));
  const counts = { requests: requests.data?.pending ?? 0, support: support.data?.unread ?? 0 };

  const onCompose = canWrite ? () => composer.open({}) : undefined;
  const dock = left.length + right.length > 0 || !!onCompose;
  const demo = !!user.demo;

  return (
    // --banner: height of the live-demo bar above everything (0 otherwise).
    <div className="min-h-screen" style={{ "--banner": demo ? "2.5rem" : "0px" } as React.CSSProperties}>
      {demo && <DemoBanner />}
      <EnvBanner />
      <TopBar user={user} admin={admin} counts={counts} update={update ?? undefined} onLogout={onLogout} />

      {/* Ruang atas: banner + top bar (3.5rem). Ruang bawah: dock + safe-area, supaya isi halaman tidak tertutup. */}
      <main
        style={{
          paddingTop: "calc(var(--banner) + 3.5rem)",
          paddingBottom: dock ? "calc(var(--sp-dock-h, 6.25rem) + env(safe-area-inset-bottom, 0px))" : undefined,
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          {needsEmail(user) && location.pathname !== "/profile" && (
            <Link
              to="/profile"
              className="mb-6 flex items-center gap-3 rounded-[22px] bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200 transition hover:bg-amber-100/70 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900 dark:hover:bg-amber-950/60"
            >
              <Mail className="size-5 shrink-0 text-amber-500" />
              <span className="flex-1">
                <strong className="font-semibold">Set your email address.</strong> You sign in with it; <code className="font-mono text-xs">{user.email}</code> is a placeholder.
              </span>
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          )}
          {isAdminPath(location.pathname) && <AdminStrip items={admin} counts={counts} />}
          <BillingBanner />
          <Outlet />
          <SourceLink />
        </div>
      </main>

      <Dock left={left} right={right} onCompose={onCompose} reconnect={reconnect} />
      <PlanLimitDialog />
    </div>
  );
}
