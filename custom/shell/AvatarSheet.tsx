import { useLayoutEffect, useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink } from "react-router";
import { ArrowUpCircle, LogOut, UserRound } from "lucide-react";
import type { MeDTO, UpdateStatusDTO } from "../../src/lib/types";
import { needsEmail } from "../../src/lib/session";
import { InitialsAvatar } from "../../src/components/ui/Avatar";
import { useOverlay } from "../ui/Dialog";
import { APP_NAME } from "../brand";
import { adminBadge, capCount, type AdminCounts, type NavItem } from "./nav";
import { useMedia } from "./useMedia";
import "./dock.css";

/**
 * Alamat source code untuk kewajiban AGPL-3.0 pasal 13 (pengguna lewat jaringan harus bisa mendapat source).
 * PLACEHOLDER: ini alamat remote `origin` saat ini. Alamat final dikonfirmasi PM (lihat status/r4.md, "Butuh dari").
 */
export const SOURCE_CODE_URL = "https://github.com/adibpwd/postflare";

export interface AvatarSheetProps {
  open: boolean;
  onClose: () => void;
  /** Tombol avatar: jangkar popover (desktop) dan target fokus saat ditutup. */
  anchorRef: RefObject<HTMLElement | null>;
  user: MeDTO["user"];
  /** Item admin yang sudah disaring izin (kosong = bagian Admin tidak tampil). */
  admin: NavItem[];
  counts: AdminCounts;
  /** Hanya ada untuk admin instance. */
  update?: Pick<UpdateStatusDTO, "current" | "latest" | "updateAvailable">;
  onLogout: () => void;
}

/** Popover di bawah avatar (>= 768 px) atau bottom sheet (layar sempit). */
export function AvatarSheet({ open, onClose, anchorRef, user, admin, counts, update, onLogout }: AvatarSheetProps) {
  const popover = useMedia("(min-width: 768px)");
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  // Sheet: perilaku overlay penuh (fokus terkunci, Escape, scroll terkunci, fokus kembali ke avatar).
  useOverlay(open && !popover, onClose, panel);

  // Popover: letakkan di bawah avatar, rata kanan.
  useLayoutEffect(() => {
    if (!open || !popover) return;
    const place = () => {
      const r = anchorRef.current?.getBoundingClientRect();
      if (r) setPos({ top: r.bottom + 8, right: Math.max(12, window.innerWidth - r.right) });
    };
    place();
    panel.current?.focus();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open, popover, anchorRef]);

  // Popover: klik di luar dan Escape menutup; fokus kembali ke avatar.
  useEffect(() => {
    if (!open || !popover) return;
    const anchor = anchorRef.current;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !anchor?.contains(t)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
      anchor?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, popover, anchorRef, onClose]);

  if (!open) return null;

  const subtitle = user.demo ? "Live demo" : needsEmail(user) ? "Set your email address" : user.email;
  const content = (
    <>
      <span className="sp-sheet-handle" aria-hidden />
      <div className="sp-sheet-head">
        <InitialsAvatar name={user.name} seed={user.id} size="lg" />
        <span className="sp-sheet-who">
          <span className="sp-sheet-name">{user.name}</span>
          <span className="sp-sheet-sub">{subtitle}</span>
        </span>
      </div>

      <NavLink to="/profile" className="sp-sheet-row" onClick={onClose}>
        <UserRound aria-hidden />
        <span className="sp-sheet-text">Profile</span>
        {needsEmail(user) && <span className="sp-sheet-dot" title="Set your email address" />}
      </NavLink>

      {admin.length > 0 && (
        <>
          <p className="sp-sheet-label">Admin</p>
          <div className="sp-sheet-grid">
            {admin.map(({ to, label, icon: Icon, end }) => {
              const n = adminBadge(to, counts);
              return (
                <NavLink key={to} to={to} end={end} title={label} className="sp-sheet-tile" onClick={onClose}>
                  <Icon aria-hidden />
                  <span className="sp-sheet-text">{label}</span>
                  {n > 0 && (
                    <span className="sp-sheet-count" title={to === "/admin/support" ? `${n} unread` : `${n} waiting for review`}>
                      {capCount(n)}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </>
      )}

      {update?.updateAvailable && (
        <Link to="/admin/settings#updating" className="sp-sheet-row" data-tone="accent" style={{ marginTop: "0.5rem" }} onClick={onClose}>
          <ArrowUpCircle aria-hidden />
          <span className="sp-sheet-text">Update available: v{update.latest}</span>
        </Link>
      )}

      <div className="sp-sheet-meta">
        {update ? (
          <Link to="/admin/settings#about" onClick={onClose}>
            {APP_NAME} v{update.current}
          </Link>
        ) : (
          <span />
        )}
        <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer">
          Source code
        </a>
      </div>

      <button
        type="button"
        className="sp-sheet-row"
        data-tone="danger"
        style={{ marginTop: "0.25rem" }}
        onClick={() => {
          onClose();
          onLogout();
        }}
      >
        <LogOut aria-hidden />
        <span className="sp-sheet-text">Log out</span>
      </button>
    </>
  );

  return createPortal(
    <>
      {!popover && <div className="sp-sheet sp-sheet-scrim" onClick={onClose} />}
      <div
        ref={panel}
        role="dialog"
        aria-modal={!popover}
        aria-label="Account"
        tabIndex={-1}
        data-mode={popover ? "popover" : "sheet"}
        className="sp-sheet sp-sheet-panel"
        style={popover && pos ? { top: pos.top, right: pos.right, maxHeight: `calc(100dvh - ${pos.top}px - 1rem)` } : undefined}
      >
        {content}
      </div>
    </>,
    document.body,
  );
}
