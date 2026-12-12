import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import { adminBadge, capCount, isActivePath, type AdminCounts, type NavItem } from "./nav";
import "./dock.css";

/**
 * Strip pil horizontal (bisa digeser) di atas konten halaman admin dan Platforms, supaya admin
 * pindah antar halaman admin tanpa membuka menu avatar. Item aktif digulir ke tengah.
 */
export function AdminStrip({ items, counts, activePath }: { items: NavItem[]; counts: AdminCounts; /** Hanya untuk styleguide. */ activePath?: string }) {
  const location = useLocation();
  const pathname = activePath ?? location.pathname;
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = box.current?.querySelector<HTMLElement>('[aria-current="page"]');
    // Hanya menggulir strip itu sendiri (scrollLeft), bukan halaman.
    if (el && box.current) box.current.scrollTo({ left: el.offsetLeft - (box.current.clientWidth - el.offsetWidth) / 2, behavior: "auto" });
  }, [pathname]);

  if (items.length < 2) return null;
  return (
    <nav ref={box} aria-label="Admin" className="sp-strip">
      {items.map(({ to, label, icon: Icon, end }) => {
        const n = adminBadge(to, counts);
        return (
          <Link key={to} to={to} aria-current={isActivePath(pathname, to, end) ? "page" : undefined} className="sp-strip-item">
            <Icon aria-hidden />
            {label}
            {n > 0 && (
              <span className="sp-strip-count" title={to === "/admin/support" ? `${n} unread` : `${n} waiting for review`}>
                {capCount(n)}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
