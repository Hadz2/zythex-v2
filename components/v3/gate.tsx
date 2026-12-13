"use client";

// Verification gate and overlay coordination for the v3 build.
// The gate keeps one session flag ("1") and nothing else: no date of birth, no answers.

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { FLOW } from "./config";
import { T } from "./ui";

const read = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* private mode: the gate shows again next visit */ } };

export const isVerified = () => read(FLOW.verifiedKey) === "1";
export const markVerified = () => write(FLOW.verifiedKey, "1");
export const wasInvited = () => read(FLOW.invitedKey) === "1";
export const markInvited = () => write(FLOW.invitedKey, "1");

/** True while any overlay (menu, cart, Launch Case) holds the page scroll lock. Overlays never stack. */
export const overlayOpen = () => typeof document !== "undefined" && document.documentElement.style.overflow === "hidden";

/** Wraps every v3 page. Unverified visitors are sent to the verification page; a mist cover prevents a flash of content. */
export function Gate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const free = FLOW.open.includes(path);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (free || isVerified()) { setOk(true); return; }
    const next = path + window.location.search + window.location.hash;
    const to = `${FLOW.open[0]}?next=${encodeURIComponent(next)}`;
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
