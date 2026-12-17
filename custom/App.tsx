import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router";
import { Gate, InstanceGate } from "../src/components/Gate";
import { Layout } from "./Layout";
import { Logo } from "../src/components/Logo";
import { PostDrawerProvider } from "../src/components/posts/PostDrawer";
import { ConfirmProvider } from "../src/components/ui/Confirm";
import { ToastProvider } from "../src/components/ui/Toast";
import { api, UNAUTHORIZED_EVENT } from "../src/lib/api";
import { AppDataProvider } from "../src/lib/app";
import { BillingProvider } from "../src/lib/billing";
import { SessionProvider, useSession } from "../src/lib/session";
import type { AuthStatus } from "../src/lib/types";
import { AccountsPage } from "../src/pages/AccountsPage";
import { AnalyticsPage } from "../src/pages/AnalyticsPage";
import { BillingAdminPage } from "../src/pages/admin/BillingPage";
import { OverviewPage } from "../src/pages/admin/OverviewPage";
import { RolesPage } from "../src/pages/admin/RolesPage";
import { UsersPage } from "../src/pages/admin/UsersPage";
import { ApplyPage } from "../src/pages/ApplyPage";
import { AuthPage } from "../src/pages/AuthPage";
import { RequestsPage } from "../src/pages/admin/RequestsPage";
import { SupportPage } from "../src/pages/admin/SupportPage";
import { CalendarPage } from "../src/pages/CalendarPage";
import { ComposerProvider } from "../src/pages/composer/ComposerProvider";
import { DashboardPage } from "../src/pages/DashboardPage";
import { InvitePage } from "../src/pages/InvitePage";
import { MagicLinkPage } from "../src/pages/MagicLinkPage";
import { PlatformsPage } from "../src/pages/PlatformsPage";
import { PostsPage } from "../src/pages/PostsPage";
import { SignupPage } from "../src/pages/SignupPage";
import { VerifySignupPage } from "../src/pages/VerifySignupPage";
import { ProfilePage } from "../src/pages/ProfilePage";
import { InstanceSettingsPage } from "../src/pages/SettingsPage";
import { EnvBanner } from "./shell/EnvBanner";
import { SourceLink } from "./shell/SourceLink";

/** Halaman di luar Layout (login, signup, invite, magic link): banner DEV dan tautan Source (AGPL pasal 13, juga untuk yang belum login). */
function Public({ children }: { children: ReactNode }) {
  return (
    <>
      <EnvBanner />
      {children}
      <SourceLink className="pb-6" />
    </>
  );
}

/** Styleguide hanya ada saat DEV; di build produksi import-nya ikut terbuang. */
const Styleguide = import.meta.env.DEV ? lazy(() => import("./dev/Styleguide")) : null;

/** Same-origin path from `?next=` (used to come back to an invitation after signing in). */
function nextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export function App() {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const check = useCallback(() => {
    api.auth
      .status()
      .then((s) => {
        setStatus(s);
        setError(null);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    check();
    const onUnauthorized = () => setStatus((s) => (s ? { ...s, authenticated: false } : s));
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [check]);

  const onLogout = useCallback(
    () =>
      setStatus((s) => ({
        setup: true,
        authenticated: false,
        ...(s?.magicLink ? { magicLink: true as const } : {}),
        ...(s?.signup ? { signup: true as const } : {}),
        ...(s?.signupMode ? { signupMode: s.signupMode } : {}),
        ...(s?.turnstileSiteKey ? { turnstileSiteKey: s.turnstileSiteKey } : {}),
        ...(s?.appLogin ? { appLogin: true as const } : {}),
        ...(s?.pushLogin ? { pushLogin: true as const } : {}),
        ...(s?.appStoreUrl ? { appStoreUrl: s.appStoreUrl } : {}),
      })),
    [],
  );

  return (
    <ToastProvider>
      <ConfirmProvider>
        {Styleguide && pathname === "/__ui" ? (
          // Tanpa login dan tanpa menunggu API, supaya bisa dipakai iterasi tampilan.
          <Suspense fallback={<Splash />}>
            <Styleguide />
          </Suspense>
        ) : error && !status ? (
          <Splash>
            <p className="text-sm text-zinc-500">Cannot reach the server: {error}</p>
            <button className="mt-3 text-sm font-medium text-brand-600" onClick={check}>
              Try again
            </button>
          </Splash>
        ) : !status ? (
          <Splash />
        ) : (
          <Routes>
            {/* Public: works signed out (create an account) and signed in (join as the current user). */}
            <Route path="/invite/:token" element={<Public><InvitePage authenticated={status.setup && status.authenticated} onLoggedOut={onLogout} /></Public>} />
            {/* Public: opened from a sign-in link email (signed in too: the link may be for another user). */}
            <Route path="/auth/link" element={<Public><MagicLinkPage /></Public>} />
            {/* Public sign-up (hosted mode, off by default): the form, and the email confirmation link. */}
            <Route path="/signup" element={status.setup && !status.authenticated && status.signup ? <Public><SignupPage onDone={() => window.location.assign("/")} turnstileSiteKey={status.turnstileSiteKey} /></Public> : <Navigate to="/" replace />} />
            <Route path="/auth/verify" element={<Public><VerifySignupPage /></Public>} />
            {/* "Request access" (signup_mode apply): the application form; the open mode sends people to /signup instead. */}
            <Route
              path="/apply"
              element={
                status.setup && !status.authenticated && status.signupMode === "apply" ? (
                  <Public><ApplyPage turnstileSiteKey={status.turnstileSiteKey} /></Public>
                ) : (
                  <Navigate to={status.setup && !status.authenticated && status.signup ? "/signup" : "/"} replace />
                )
              }
            />
            <Route
              path="*"
              element={
                !status.setup || !status.authenticated ? (
                  <Public>
                    <AuthPage
                      mode={status.setup ? "login" : "setup"}
                      setupToken={!!status.setupToken}
                      magicLink={!!status.magicLink}
                      signup={!!status.signup}
                      apply={status.signupMode === "apply"}
                      turnstileSiteKey={status.turnstileSiteKey}
                      appLogin={false}
                      pushLogin={!!status.pushLogin}
                      appStoreUrl={status.appStoreUrl}
                      onDone={() => {
                        const next = nextPath();
                        if (window.location.pathname === "/login" || window.location.pathname === "/setup" || next !== "/") navigate(next, { replace: true });
                        setStatus((s) => ({ ...s, setup: true, authenticated: true }));
                      }}
                    />
                  </Public>
                ) : (
                  <SessionProvider
                    onLogout={onLogout}
                    fallback={(err, retry) =>
                      err ? (
                        <Splash>
                          <p className="text-sm text-zinc-500">Could not load your account: {err}</p>
                          <button className="mt-3 text-sm font-medium text-brand-600" onClick={retry}>
                            Try again
                          </button>
                        </Splash>
                      ) : (
                        <Splash />
                      )
                    }
                  >
                    <WorkspaceScope />
                  </SessionProvider>
                )
              }
            />
          </Routes>
        )}
      </ConfirmProvider>
    </ToastProvider>
  );
}

/**
 * Everything below is keyed by the current workspace: switching remounts it, which drops every cached
 * request (useFetch state, account/provider lists, open composer or drawer) and refetches for the new workspace.
 */
function WorkspaceScope() {
  const { workspace, logout } = useSession();
  return (
    <AppDataProvider key={workspace?.id ?? "none"}>
      <BillingProvider>
        <ComposerProvider>
          <PostDrawerProvider>
            <Routes>
              <Route element={<Layout onLogout={logout} />}>
                <Route index element={<Gate>{<DashboardPage />}</Gate>} />
                <Route path="calendar" element={<Gate permission="posts.read">{<CalendarPage />}</Gate>} />
                <Route path="posts" element={<Gate permission="posts.read">{<PostsPage />}</Gate>} />
                <Route path="analytics" element={<Gate permission="posts.read">{<AnalyticsPage />}</Gate>} />
                {/* Disembunyikan di UI kustom (custom/docs/agent-c.md 1.0.7): kembali ke Dashboard. */}
                <Route path="playbooks" element={<Navigate to="/" replace />} />
                <Route path="playbooks/:id" element={<Navigate to="/" replace />} />
                <Route path="accounts" element={<Gate permission="accounts.read">{<AccountsPage />}</Gate>} />
                <Route path="media" element={<Navigate to="/" replace />} />
                <Route path="workspace" element={<Navigate to="/" replace />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="admin" element={<InstanceGate permission="instance.overview.view">{<OverviewPage />}</InstanceGate>} />
                <Route path="admin/users" element={<InstanceGate permission="instance.users.manage">{<UsersPage />}</InstanceGate>} />
                <Route path="admin/requests" element={<InstanceGate permission="instance.users.manage">{<RequestsPage />}</InstanceGate>} />
                <Route path="admin/support" element={<InstanceGate permission="instance.support.manage">{<SupportPage />}</InstanceGate>} />
                <Route path="admin/roles" element={<InstanceGate permission="instance.users.manage">{<RolesPage />}</InstanceGate>} />
                <Route path="admin/settings" element={<InstanceGate permission="instance.settings.manage">{<InstanceSettingsPage />}</InstanceGate>} />
                <Route path="admin/billing" element={<InstanceGate permission="instance.settings.manage">{<BillingAdminPage />}</InstanceGate>} />
                <Route path="platforms" element={<InstanceGate permission="instance.platforms.manage">{<PlatformsPage />}</InstanceGate>} />
                <Route path="platforms/:id" element={<InstanceGate permission="instance.platforms.manage">{<PlatformsPage />}</InstanceGate>} />
                <Route path="settings" element={<SettingsRedirect />} />
                <Route path="login" element={<Navigate to={nextPath()} replace />} />
                <Route path="setup" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </PostDrawerProvider>
        </ComposerProvider>
      </BillingProvider>
    </AppDataProvider>
  );
}

/** Old /settings URL: instance settings for admins, the profile (API keys) for everyone else. */
function SettingsRedirect() {
  const { canInstance } = useSession();
  return <Navigate to={canInstance("instance.settings.manage") ? "/admin/settings" : "/profile"} replace />;
}

export function Splash({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <Logo className="size-10 animate-pulse" />
      {children && <div className="mt-4 text-center">{children}</div>}
    </div>
  );
}
