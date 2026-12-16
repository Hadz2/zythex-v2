"use client";

// Announcement bar and its promotion details drawer.
// Every fact comes from ./config.ts (SALE, SHIPPING, FAQ), so the bar and the drawer always match the live promotion.
// The drawer: Escape, the close button or a tap on the backdrop closes it; focus stays inside while it is open,
// the page behind does not scroll, and focus returns to the bar on close.

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FAQ, LINKS, SALE, SHIPPING, bySku, money } from "./config";
import { WP } from "./site";
import { lockScroll } from "./scrollLock";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, T } from "./ui";
import { useOffscreenPause } from "./Atmos";

const EASE = [0.16, 1, 0.3, 1] as const;

const faq = (q: string) => FAQ.find(([k]) => k === q)?.[1];

function gifts() {
  const g: { at: number; name: string }[] = [];
  const add = (x: null | { sku: string; threshold: number }) => {
    if (!x) return;
    try { const { c, v } = bySku(x.sku); g.push({ at: x.threshold, name: `${c.name} ${v.strength}` }); } catch { /* unknown sku: leave it out */ }
  };
  add(SALE.water); add(SALE.gift);
  return g.sort((a, b) => a.at - b.at);
}

export function PromoBar() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useOffscreenPause(bar);
  const close = useCallback(() => setOpen(false), []);
  const gift = SALE.gift ? (() => { try { return bySku(SALE.gift.sku).c.name; } catch { return ""; } })() : "";

  if (!SALE.active) {
    return (
      <div ref={bar} className="zx-promo relative z-30 text-white">
        <span className="zx-promo-bg" aria-hidden />
        <a href={LINKS.shop} className="relative mx-auto flex h-10 max-w-[1320px] items-center justify-center px-4 text-[13px] font-semibold sm:h-11">
          Free shipping on orders ${SHIPPING.freeOver}+
        </a>
      </div>
    );
  }

  return (
    <div ref={bar} className="zx-promo relative z-30 text-white">
      <span className="zx-promo-bg" aria-hidden />
      <span className="zx-promo-sweep" aria-hidden />
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-controls="zx-promo-drawer"
        className="zx-promo-btn group relative mx-auto flex h-10 w-full max-w-[1320px] items-center justify-center gap-2.5 px-4 text-[13px] sm:h-11 sm:text-[13.5px]">
        <span className="zx-promo-badge shrink-0 rounded-full px-2 py-[3px] text-[11px] font-bold leading-none tracking-[.02em]" style={{ color: T.deep }}>BOGO</span>
        <span className="min-w-0 truncate font-semibold">
          {WP ? "Buy one, get one free on every vial" : "Buy one, get one free on every peptide"}
          {gift && <span className="hidden min-[430px]:inline text-white/75"> · free {gift} at ${SALE.gift.threshold}</span>}
          <span className="hidden text-white/60 md:inline"> · ends {SALE.endsLabel}</span>
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden className="zx-promo-chev shrink-0 opacity-80"><path d={I.chev} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span className="sr-only">Show offer details</span>
      </button>
      <PromoDrawer open={open} onClose={close} />
    </div>
  );
}

function PromoDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useSafeReduce();
  const panel = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const m = matchMedia("(min-width: 640px)");
    const on = () => setWide(m.matches); on();
    m.addEventListener("change", on); return () => m.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockScroll();
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); unlock(); back?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);

  const g = gifts();
  const how = faq("How does the BOGO offer work?");
  const giftText = faq("How do I get the free GHK-Cu?");
  const combine = faq("Do offers combine with each other?");
  const from = wide ? { x: "100%" } : { y: "100%" };
  const t = reduce ? { duration: 0 } : { duration: 0.45, ease: EASE };

  if (!mounted) return null;
  // rendered on <body>: the bar is its own stacking context, which would keep the drawer under the sticky nav
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] font-[family-name:var(--font-jakarta)]" role="presentation">
          <motion.div className="absolute inset-0" style={{ background: "rgba(3,32,33,.38)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.3 }} onClick={onClose} aria-hidden />
          <motion.div
            ref={panel} id="zx-promo-drawer" role="dialog" aria-modal="true" aria-labelledby="zx-promo-title"
            initial={from} animate={{ x: 0, y: 0 }} exit={from} transition={t}
            className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-4 text-left shadow-[0_-30px_80px_-30px_rgba(3,32,33,.45)] sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[420px] sm:rounded-l-[28px] sm:rounded-tr-none sm:px-7 sm:pt-6"
            style={{ color: T.ink }}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full sm:hidden" style={{ background: "rgba(11,42,44,.15)" }} aria-hidden />
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="zx-promo-badge inline-block rounded-full px-2 py-[3px] text-[11px] font-bold leading-none" style={{ color: T.deep }}>BOGO</span>
                <h2 id="zx-promo-title" className="mt-3 text-[26px] font-extrabold leading-[1.05] tracking-[-0.035em]">Buy one, get one free</h2>
                <p className="mt-1.5 text-[14px] font-semibold" style={{ color: T.teal }}>{WP ? `Until ${SALE.endsLabel}, Central time` : `Until ${SALE.endsLabel}`}</p>
              </div>
              <button type="button" data-autofocus onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-[rgba(11,42,44,.06)]" aria-label="Close offer details">
                <Icon d={I.x} size={18} />
              </button>
            </div>

            <ul className="mt-6 space-y-2.5">
              <li className="zx-promo-row"><span className="zx-promo-ic"><Icon d={I.tag} size={16} /></span><span><b className="block text-[14.5px]">BOGO on {WP ? "every vial" : "every peptide"}</b><span className="text-[13.5px]" style={{ color: T.muted }}>{SALE.rule.charAt(0).toUpperCase() + SALE.rule.slice(1)}, worked out in your cart.</span></span></li>
              {g.map((x) => (
                <li key={x.name} className="zx-promo-row"><span className="zx-promo-ic"><Icon d={I.gift} size={16} /></span><span><b className="block text-[14.5px]">Free {x.name}</b><span className="text-[13.5px]" style={{ color: T.muted }}>Added automatically at {money(x.at)}</span></span></li>
              ))}
              <li className="zx-promo-row"><span className="zx-promo-ic"><Icon d={I.truck} size={16} /></span><span><b className="block text-[14.5px]">Free shipping over {money(SHIPPING.freeOver)}</b><span className="text-[13.5px]" style={{ color: T.muted }}>United States only</span></span></li>
            </ul>

            <div className="mt-6 space-y-4 border-t pt-5 text-[14px] leading-relaxed" style={{ borderColor: T.line, color: T.muted }}>
              {how && <div><h3 className="text-[14px] font-bold" style={{ color: T.ink }}>How it works</h3><p className="mt-1">{how}</p></div>}
              {giftText && <div><h3 className="text-[14px] font-bold" style={{ color: T.ink }}>Free gifts</h3><p className="mt-1">{giftText}</p></div>}
              {combine && <div><h3 className="text-[14px] font-bold" style={{ color: T.ink }}>Other offers</h3><p className="mt-1">{combine}</p></div>}
            </div>

            <a href={LINKS.shop} className="zb mt-7 flex h-14 items-center justify-between rounded-full pl-7 pr-2 text-[15px] font-bold">
              Shop the sale
              <span className="grid size-10 place-items-center rounded-full" style={{ background: T.aqua, color: T.ink }}><Icon d={I.arrow} size={15} /></span>
            </a>
            <p className="mt-4 text-center text-[12px]" style={{ color: T.muted }}>For laboratory research use only. Not for human or veterinary use.</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
