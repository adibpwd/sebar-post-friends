import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Gauge,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Plug,
  Shield,
  SlidersHorizontal,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { InstancePermission, WorkspacePermission } from "../../src/lib/types";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  permission?: WorkspacePermission;
  instance?: InstancePermission;
}

/** Tab dock di kiri tombol New post: Dashboard, Calendar, Posts. */
export const NAV_LEFT: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/calendar", label: "Calendar", icon: CalendarDays, permission: "posts.read" },
  { to: "/posts", label: "Posts", icon: ListChecks, permission: "posts.read" },
];

/** Tab dock di kanan tombol New post: Analytics, Accounts. */
export const NAV_RIGHT: NavItem[] = [
  { to: "/analytics", label: "Analytics", icon: BarChart3, permission: "posts.read" },
  { to: "/accounts", label: "Accounts", icon: Users, permission: "accounts.read" },
];

export const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: "Overview", icon: Gauge, end: true, instance: "instance.overview.view" },
  { to: "/admin/users", label: "Users", icon: UsersRound, instance: "instance.users.manage" },
  { to: "/admin/requests", label: "Requests", icon: Inbox, instance: "instance.users.manage" },
  { to: "/admin/support", label: "Support", icon: LifeBuoy, instance: "instance.support.manage" },
  { to: "/admin/roles", label: "Roles", icon: Shield, instance: "instance.users.manage" },
  { to: "/admin/settings", label: "Instance settings", icon: SlidersHorizontal, instance: "instance.settings.manage" },
  { to: "/admin/billing", label: "Billing", icon: CreditCard, instance: "instance.settings.manage" },
  { to: "/platforms", label: "Platforms", icon: Plug, instance: "instance.platforms.manage" },
];

/** Angka kecil untuk badge: 1-99, lalu "99+". */
export const capCount = (n: number) => (n > 99 ? "99+" : String(n));

/** Badge item admin: jumlah Requests yang menunggu dan chat Support yang belum dibaca. */
export interface AdminCounts {
  requests: number;
  support: number;
}

/** Jumlah badge untuk satu item admin (0 = tidak ada badge). */
export function adminBadge(to: string, counts: AdminCounts): number {
  if (to === "/admin/requests") return counts.requests;
  if (to === "/admin/support") return counts.support;
  return 0;
}

/** Sama dengan aturan NavLink: `end` = harus persis; selain itu juga aktif untuk sub-rute. */
export function isActivePath(pathname: string, to: string, end?: boolean): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (p === to) return true;
  return !end && to !== "/" && p.startsWith(`${to}/`);
}

/** Rute yang memakai AdminStrip: /admin/* dan /platforms/*. */
export const isAdminPath = (pathname: string) =>
  pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/platforms" || pathname.startsWith("/platforms/");
