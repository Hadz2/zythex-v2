"use client";

import { UpRight } from "./ui";

// Site-wide motion from the owner's picks (Motion Lab, Dec 2026):
//  - MotionFx: magnetic pull on .zb / .zb2 buttons (fine pointers only; the fill rise is CSS), and the
//    shared-vial page transition: clicking a product card names its vial, so the browser morphs it into
//    the product page's hero vial (cross-document view transitions, see globals.css).
//  - CertPeek: the lot certificate beside the product vial, final values with one soft reveal.
// Everything is off under prefers-reduced-motion.

import { useEffect } from "react";
import { liveLot, purityOf } from "./LotReport";

export function MotionFx() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");

    // shared vial: only the clicked card's vial gets the name (names must be unique per page)
    const click = (e: MouseEvent) => {
      if (reduce.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]");
      const card = a?.closest(".group") ?? a?.parentElement;
      const vial = card?.querySelector<HTMLElement>("[data-vt-vial]");
      if (!vial) return;
      document.querySelectorAll<HTMLElement>("[data-vt-vial]").forEach((v) => (v.style.viewTransitionName = ""));
      vial.style.viewTransitionName = "zx-vial";
    };
    // coming back to the page from the bfcache: clear the name so it can't clash
    const show = () => document.querySelectorAll<HTMLElement>("[data-vt-vial]").forEach((v) => (v.style.viewTransitionName = ""));
    document.addEventListener("click", click, true);
    addEventListener("pageshow", show);

    // magnetic buttons: the button leans up to 6px toward the pointer, then springs back
    let cur: HTMLElement | null = null, raf = 0, px = 0, py = 0;
    const release = () => { if (cur) cur.style.translate = ""; cur = null; };
    const apply = () => {
      raf = 0;
      if (!cur) return;
      const r = cur.getBoundingClientRect();
      const dx = (px - (r.left + r.width / 2)) / (r.width / 2), dy = (py - (r.top + r.height / 2)) / (r.height / 2);
      cur.style.translate = `${(Math.max(-1, Math.min(1, dx)) * 6).toFixed(2)}px ${(Math.max(-1, Math.min(1, dy)) * 4).toFixed(2)}px`;
    };
    const move = (e: PointerEvent) => {
      if (reduce.matches || !fine.matches || e.pointerType !== "mouse") return release();
      const b = (e.target as Element).closest?.<HTMLElement>(".zb, .zb2");
      if (b !== cur) release();
      if (!b || (b as HTMLButtonElement).disabled) return;
      cur = b; px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", release);
    return () => {
      document.removeEventListener("click", click, true);
      removeEventListener("pageshow", show);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", release);
      cancelAnimationFrame(raf);
      release();
    };
  }, []);
  return null;
}

/** The lot certificate beside the product vial: the published purity, method, lab and lot, shown as final
 *  values (no counting) with one soft reveal when the gallery comes into view. Links to the lab's own page. */
export function CertPeek({ lot, lab, href }: { lot: string; lab: string; href: string }) {
  const r = liveLot(lot);
  const purity = r ? purityOf(r) : "";
  const method = r?.tests.find((x) => /purity/i.test(x[0]))?.[0].match(/\(([^,)]+)/)?.[1] ?? "";
  // one element whatever the data says, so a re-render never swaps it out (no flash); the entrance is pure CSS and runs once
  return (
    <a href={href} target={purity ? "_blank" : undefined} rel={purity ? "noopener" : undefined}
      aria-label={purity ? `Certificate of analysis: ${purity} purity, lot ${lot}, tested by ${lab}. Open the lab's certificate.` : undefined}
      className="zx-cert block rounded-[20px] p-4 text-left sm:p-5">
      <span className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[.12em] text-[#2357B5] sm:text-[12px]">Certificate<UpRight size={15} /></span>
      {purity ? (
        <>
          <span className="mt-1.5 block text-[clamp(28px,8.4vw,44px)] font-extrabold leading-none tabular-nums tracking-[-0.04em] text-[#0A0A0A]">{purity}</span>
          <span className="mt-1 block text-[12.5px] font-medium text-[#343B48] sm:text-[14px]">Purity{method && ` · ${method}`}</span>
          <span className="mt-3 block border-t border-[#DFE6EF] pt-2.5 text-[12.5px] leading-snug text-[#343B48] sm:text-[14px]"><span className="block font-bold text-[#0A0A0A]">Lot {lot}</span><span className="block">{lab}</span></span>
        </>
      ) : (
        <>
          <span className="mt-1.5 block text-[16px] font-bold leading-snug text-[#0A0A0A]">Report not yet published</span>
          <span className="mt-1 block text-[12.5px] leading-snug text-[#343B48]">See Lab Results for published reports.</span>
        </>
      )}
    </a>
  );
}

/** Honest state when no published report covers this product's current lot. */
export function CertMissing({ name, href }: { name?: string; href: string }) {
  return (
    <a href={href} className="zx-cert block rounded-[20px] p-4 text-left sm:p-5">
      <span className="block text-[11px] font-bold uppercase tracking-[.12em] text-[#687386]">Certificate</span>
      <span className="mt-1.5 block text-[16px] font-bold leading-snug text-[#0A0A0A]">Report not yet published</span>
      <span className="mt-1 block text-[12.5px] leading-snug text-[#343B48]">{name ? `Earlier ${name} reports are in Lab Results.` : "See Lab Results for published reports."}</span>
    </a>
  );
}
