import { useEffect, useState } from "react";

/** Mengikuti media query; nilai awal diambil sinkron supaya tidak berkedip. */
export function useMedia(query: string): boolean {
  const get = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/** Layar sentuh atau sempit: tempat keyboard virtual memakan layar. */
export const MOBILE_QUERY = "(pointer: coarse), (max-width: 767px)";
