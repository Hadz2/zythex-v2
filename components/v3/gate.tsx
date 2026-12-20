"use client";

// Verification gate and overlay coordination for the v3 build.
// The gate keeps one session flag ("1") and nothing else: no date of birth, no answers.

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { FLOW } from "./config";
import { WP } from "./site";
import { T } from "./ui";
import { startPerf } from "./perf";

const read = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* private mode: the gate shows again next visit */ } };

// The live theme's gate stores the time of the visitor's confirmation in localStorage ("zx_gate") for 30 days.
// The WordPress build shares it, so a visitor confirms once for both designs.
const wpGate = () => { try { const t = Number(localStorage.getItem(FLOW.wpGateKey)); return t > 0 && Date.now() - t < FLOW.wpGateDays * 864e5; } catch { return false; } };
export const isVerified = () => read(FLOW.verifiedKey) === "1" || (WP && wpGate());
export const markVerified = () => {
  write(FLOW.verifiedKey, "1");
  if (WP) try { localStorage.setItem(FLOW.wpGateKey, String(Date.now())); } catch { /* private mode */ }
};
export const wasInvited = () => read(FLOW.invitedKey) === "1";
export const markInvited = () => write(FLOW.invitedKey, "1");

/** True while any overlay (menu, cart, Launch Case) holds the page scroll lock. Overlays never stack. */
export const overlayOpen = () => typeof document !== "undefined" && document.documentElement.style.overflow === "hidden";

/** Wraps every v3 page. Unverified visitors are sent to the verification page; a mist cover prevents a flash of content. */
export function Gate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const bare = (p: string) => p.replace(/\/$/, "") || "/";
  const free = FLOW.open.some((o) => bare(o) === bare(path));
  const [ok, setOk] = useState(false);

  useEffect(() => { startPerf(); }, []);
  useEffect(() => {
    if (free || isVerified()) { setOk(true); return; }
    const next = path + window.location.search + window.location.hash;
    const to = `${FLOW.open[0]}?next=${encodeURIComponent(next)}`;
    // the WordPress build is served page by page by the theme, so leave with a full navigation
    if (WP) { location.replace(to); return; }
    router.replace(to);
    // safety net: if a client-side redirect is ever interrupted, fall back to a full navigation
    const t = setTimeout(() => { if (!location.pathname.startsWith(FLOW.open[0])) location.replace(to); }, 1500);
    return () => clearTimeout(t);
  }, [free, path, router]);

  return (
    <>
      {children}
      {!ok && !free && <div aria-hidden className="fixed inset-0 z-[200]" style={{ background: T.mist }} />}
    </>
  );
}
