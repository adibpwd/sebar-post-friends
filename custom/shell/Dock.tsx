import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Plus } from "lucide-react";
import { cn } from "../../src/lib/format";
import { capCount, isActivePath, type NavItem } from "./nav";
import { MOBILE_QUERY, useMedia } from "./useMedia";
import "./dock.css";

const REFRACT_ID = "sp-dock-refract";
const FIELD = /^(INPUT|TEXTAREA)$/;
const NON_TEXT = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "file", "color", "image"]);

/** Fokus ada di kolom teks di luar dialog: di layar sentuh itu berarti keyboard virtual terbuka. */
function isTextField(el: Element | null): boolean {
  if (!(el instanceof HTMLElement) || el.closest('[role="dialog"]')) return false;
  if (el.isContentEditable) return true;
  if (!FIELD.test(el.tagName)) return false;
  return !(el instanceof HTMLInputElement && NON_TEXT.has(el.type));
}

/** Dock disembunyikan saat keyboard virtual muncul (hanya layar sentuh/sempit). */
function useHideForKeyboard(): boolean {
  const mobile = useMedia(MOBILE_QUERY);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!mobile) {
      setHidden(false);
      return;
    }
    const check = () => setHidden(isTextField(document.activeElement));
    // focusout lebih dulu daripada focusin berikutnya: tunggu satu tick agar pindah antar kolom tidak berkedip.
    const onOut = () => setTimeout(check, 0);
    check();
    document.addEventListener("focusin", check);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", check);
      document.removeEventListener("focusout", onOut);
    };
  }, [mobile]);
  return hidden;
}

/** Refraksi tepi (filter SVG di backdrop-filter): hanya Chromium dengan kursor presisi, dan tidak saat transparansi dikurangi. */
function useRefraction(): boolean {
  const fine = useMedia("(pointer: fine)");
  const reduced = useMedia("(prefers-reduced-transparency: reduce)");
  return useMemo(() => {
    if (!fine || reduced || typeof CSS === "undefined" || typeof CSS.supports !== "function") return false;
    const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
    const chromium = !!brands?.some((b) => /chromium/i.test(b.brand));
    return chromium && CSS.supports("backdrop-filter", `url(#${REFRACT_ID})`);
  }, [fine, reduced]);
}

/** Peta pergeseran: abu-abu netral di tengah, makin menjauh dari netral ke tepi (R untuk sumbu x, G untuk sumbu y). */
function displacementMap(axis: "x" | "y", w: number, h: number): string {
  const x = axis === "x";
  const ramp = x ? [0.12, 0.88] : [0.3, 0.7];
  const c = (v: number) => (x ? `rgb(${v},128,128)` : `rgb(128,${v},128)`);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" preserveAspectRatio="none">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="${x ? 1 : 0}" y2="${x ? 0 : 1}">` +
    `<stop offset="0" stop-color="${c(0)}"/><stop offset="${ramp[0]}" stop-color="${c(128)}"/>` +
    `<stop offset="${ramp[1]}" stop-color="${c(128)}"/><stop offset="1" stop-color="${c(255)}"/>` +
    `</linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function RefractionDefs({ w, h }: { w: number; h: number }) {
  if (w < 2 || h < 2) return null;
  return (
    <svg className="sp-dock-defs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        <filter id={REFRACT_ID} x="0" y="0" width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage href={displacementMap("x", w, h)} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="mx" />
          <feDisplacementMap in="SourceGraphic" in2="mx" scale="14" xChannelSelector="R" yChannelSelector="G" result="dx" />
          <feImage href={displacementMap("y", w, h)} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="my" />
          <feDisplacementMap in="dx" in2="my" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Pil kaca di bawah tengah. Urutan tab: kiri | (+) | kanan. Tab aktif = gelembung kaca + label di bawah ikon;
 * gelembung bergeser mulus (diukur dengan useLayoutEffect + ResizeObserver). Tanpa pengukuran
 * (ResizeObserver tidak ada) tab aktif menggambar gelembungnya sendiri tanpa animasi.
 */
export function Dock({
  left,
  right,
  onCompose,
  reconnect = 0,
  activePath,
}: {
  left: NavItem[];
  right: NavItem[];
  /** Ada = tombol (+) tampil (hanya untuk yang boleh menulis). */
  onCompose?: () => void;
  /** Jumlah akun yang perlu disambung ulang (badge di tab Accounts). */
  reconnect?: number;
  /** Hanya untuk styleguide: paksa rute aktif (bawaan: lokasi router). */
  activePath?: string;
}) {
  const location = useLocation();
  const pathname = activePath ?? location.pathname;
  const pill = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [glide, setGlide] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const hidden = useHideForKeyboard();
  const refract = useRefraction();
  const count = left.length + right.length;

  // Beri tahu CSS lewat <html> bahwa dock ada (scroll-padding-bottom).
  useEffect(() => {
    document.documentElement.dataset.spDock = "1";
    return () => {
      delete document.documentElement.dataset.spDock;
    };
  }, []);

  useLayoutEffect(() => {
    const p = pill.current;
    const b = bubble.current;
    if (!p || !b || typeof ResizeObserver === "undefined") return;
    const place = () => {
      setSize((s) => (s.w === p.offsetWidth && s.h === p.offsetHeight ? s : { w: p.offsetWidth, h: p.offsetHeight }));
      const a = p.querySelector<HTMLElement>('.sp-dock-tab[aria-current="page"]');
      if (!a) {
        b.dataset.show = "0";
        return;
      }
      b.dataset.show = "1";
      b.style.width = `${a.offsetWidth}px`;
      b.style.height = `${a.offsetHeight}px`;
      b.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    };
    setGlide(true);
    place();
    const ro = new ResizeObserver(place);
    ro.observe(p);
    return () => ro.disconnect();
  }, [pathname, count, !!onCompose]);

  // Posisi pertama tanpa transisi; sesudahnya gelembung meluncur.
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (count === 0 && !onCompose) return null;

  const tab = (item: NavItem) => {
    const { to, label, icon: Icon, end } = item;
    const badge = to === "/accounts" ? reconnect : 0;
    return (
      <Link
        key={to}
        to={to}
        title={label}
        aria-label={badge > 0 ? `${label}, ${badge} need reconnecting` : label}
        aria-current={isActivePath(pathname, to, end) ? "page" : undefined}
        className="sp-dock-tab"
      >
        <span className="sp-dock-icon">
          <Icon aria-hidden />
          {badge > 0 && (
            <span className="sp-dock-badge" title={`${badge} need reconnecting`}>
              {capCount(badge)}
            </span>
          )}
        </span>
        <span className="sp-dock-label" aria-hidden>
          {label}
        </span>
      </Link>
    );
  };

  return (
    <nav aria-label="Main" className={cn("sp-dock", hidden && "sp-dock-away")} data-hidden={hidden || undefined}>
      {refract && <RefractionDefs w={size.w} h={size.h} />}
      <div ref={pill} className="sp-dock-pill" data-glide={glide || undefined} data-animate={animate || undefined} data-refract={refract && size.w > 1 ? "" : undefined}>
        <span ref={bubble} className="sp-dock-bubble" aria-hidden data-show="0" />
        {left.map(tab)}
        {onCompose && (
          <button type="button" className="sp-dock-add" onClick={onCompose} aria-label="New post" title="New post (N)">
            <Plus aria-hidden />
          </button>
        )}
        {right.map(tab)}
      </div>
    </nav>
  );
}
