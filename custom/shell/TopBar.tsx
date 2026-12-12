import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { needsEmail } from "../../src/lib/session";
import { InitialsAvatar } from "../../src/components/ui/Avatar";
import { Wordmark } from "../../src/components/Logo";
import { AvatarSheet, type AvatarSheetProps } from "./AvatarSheet";
import "./dock.css";

/**
 * Bar atas melayang: wordmark di kiri; titik update dan avatar di kanan. Transparan di puncak halaman,
 * lapisan kaca (blur) baru muncul setelah di-scroll. Offset atas mengikuti `--banner` (banner demo).
 */
export function TopBar(props: Omit<AvatarSheetProps, "open" | "onClose" | "anchorRef">) {
  const { user, update, counts } = props;
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const avatar = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const email = needsEmail(user);
  const queue = counts.requests + counts.support;

  return (
    <header className="sp-topbar" data-scrolled={scrolled || undefined}>
      <div className="sp-topbar-inner">
        <Link to="/" className="sp-topbar-brand">
          <Wordmark />
        </Link>
        <div className="sp-topbar-actions">
          {update?.updateAvailable && (
            <Link to="/admin/settings#updating" className="sp-topbar-btn" aria-label={`Update available: v${update.latest}`} title={`Update available: v${update.latest}`}>
              <span className="sp-topbar-dot" />
            </Link>
          )}
          <button
            ref={avatar}
            type="button"
            className="sp-topbar-btn"
            aria-label="Account menu"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <InitialsAvatar name={user.name} seed={user.id} size="sm" className="sp-topbar-avatar" />
            {email ? (
              <span className="sp-topbar-pip" title="Set your email address" />
            ) : (
              queue > 0 && <span className="sp-topbar-pip" data-tone="brand" title={`${queue} waiting in admin`} />
            )}
          </button>
        </div>
      </div>
      <AvatarSheet {...props} open={open} onClose={() => setOpen(false)} anchorRef={avatar} />
    </header>
  );
}
