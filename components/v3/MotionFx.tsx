"use client";

// Site-wide motion from the owner's picks (Motion Lab, Dec 2026):
//  - MotionFx: magnetic pull on .zb / .zb2 buttons (fine pointers only; the fill rise is CSS), and the
//    shared-vial page transition: clicking a product card names its vial, so the browser morphs it into
//    the product page's hero vial (cross-document view transitions, see globals.css).
//  - CertPeek: the lot certificate slides out from behind the product vial, purity counting up.
// Everything is off under prefers-reduced-motion.

import { useEffect, useRef, useState } from "react";
import { liveLot, purityOf } from "./LotReport";
import { useSafeReduce } from "./useSafeReduce";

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

/** Certificate card that slides out from behind the vial once the image is in view; purity counts up. */
export function CertPeek({ lot, lab, href }: { lot: string; lab: string; href: string }) {
  const r = liveLot(lot);
  const purity = r ? purityOf(r) : "";
  const method = r?.tests.find((x) => /purity/i.test(x[0]))?.[0].match(/\(([^,)]+)/)?.[1] ?? "";
  const target = parseFloat(purity);
  const reduce = useSafeReduce();
  const ref = useRef<HTMLAnchorElement>(null);
  const [out, setOut] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isFinite(target)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOut(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el.parentElement ?? el);
    return () => io.disconnect();
  }, [target]);

  useEffect(() => {
    if (!out || !isFinite(target)) return;
    if (reduce) { setN(target); return; }
    let raf = 0;
    const t0 = performance.now() + 450, dur = 1100;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / dur));
      setN(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [out, target, reduce]);

  if (!isFinite(target)) return null;
  const digits = (purity.split(".")[1] || "").replace(/\D/g, "").length;
  return (
    <a ref={ref} href={href} target="_blank" rel="noopener" data-out={out || undefined} aria-label={`Certificate of analysis: ${purity} purity, lot ${lot}. Open the lab's certificate.`}
      className="zx-cert absolute bottom-3.5 right-3.5 z-0 w-[146px] rounded-[18px] p-3 text-left sm:bottom-5 sm:right-5 sm:w-[184px] sm:p-4">
      <span className="block text-[10.5px] font-bold uppercase tracking-[.12em] text-[#0E7F7A]">Certificate</span>
      <span className="mt-1 block text-[26px] font-extrabold leading-none tabular-nums tracking-[-0.04em] text-[#0B2A2C] sm:text-[32px]">{n.toFixed(digits)}%</span>
      <span className="mt-0.5 block text-[11.5px] font-semibold text-[rgba(11,42,44,.64)]">purity{method && ` · ${method}`}</span>
      <span className="mt-2 block border-t border-[rgba(14,127,122,.16)] pt-2 text-[10.5px] leading-snug text-[rgba(11,42,44,.64)]"><span className="block font-mono">Lot {lot}</span><span className="block truncate">{lab}</span></span>
    </a>
  );
}
