"use client";

// Concept 5 Final cart. Separate from components/cart/Cart.tsx (used by the earlier concepts), because
// this one prices variants and applies the live sale: BOGO on the same compound and strength, and a
// free GHK-Cu 50 mg added automatically once the cart reaches the gift threshold.

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SALE, SHIPPING, bySku, money } from "./config";
import { useSafeReduce } from "./useSafeReduce";

type Line = { sku: string; qty: number };
export type Priced = Line & { name: string; strength: string; image: string; unit: number; free: number; total: number };
type Totals = { lines: Priced[]; count: number; subtotal: number; discount: number; net: number; gift: boolean; shipping: number; total: number };
type CartCtx = Totals & {
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (skus: string | string[]) => void;
  setQty: (sku: string, qty: number) => void;
  notice: string | null;
};

const Ctx = createContext<CartCtx | null>(null);
export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

export const saleLive = (now = Date.now()) => SALE.active && now < Date.parse(SALE.endsAt);

export function price(lines: Line[], now = Date.now()): Totals {
  const live = saleLive(now);
  const priced: Priced[] = lines.map((l) => {
    const { c, v } = bySku(l.sku);
    const free = live && SALE.bogo.kinds.includes(c.kind) ? Math.floor(l.qty / 2) : 0;
    return { ...l, name: c.name, strength: v.strength, image: v.image, unit: v.price, free, total: (l.qty - free) * v.price };
  });
  const subtotal = priced.reduce((a, l) => a + l.qty * l.unit, 0);
  const discount = priced.reduce((a, l) => a + l.free * l.unit, 0);
  const net = subtotal - discount;
  const gift = live && net >= SALE.gift.threshold;
  const shipping = !lines.length || net >= SHIPPING.freeOver ? 0 : SHIPPING.flat;
  return { lines: priced, count: priced.reduce((a, l) => a + l.qty, 0), subtotal, discount, net, gift, shipping, total: net + shipping };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const add = useCallback((skus: string | string[]) => {
    const list = Array.isArray(skus) ? skus : [skus];
    setLines((ls) => {
      let next = ls;
      for (const sku of list) next = next.some((l) => l.sku === sku) ? next.map((l) => (l.sku === sku ? { ...l, qty: l.qty + 1 } : l)) : [...next, { sku, qty: 1 }];
      return next;
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((sku: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.sku !== sku) : ls.map((l) => (l.sku === sku ? { ...l, qty } : l))));
  }, []);

  const totals = useMemo(() => price(lines), [lines]);

  // Announce the gift when it is added or removed.
  const had = useRef(false);
  useEffect(() => {
    if (totals.gift === had.current) return;
    had.current = totals.gift;
    setNotice(totals.gift ? "Free GHK-Cu 50 mg added to your cart" : "Free GHK-Cu removed: your cart is under $200");
    const t = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(t);
  }, [totals.gift]);

  const value = useMemo(() => ({ ...totals, open, setOpen, add, setQty, notice }), [totals, open, add, setQty, notice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ------------------------------------------------------------------ drawer */

const INK = "#0B2A2C", TEAL = "#0E7F7A", AQUA = "#8FD9CF", SOFT = "#EEF6F5", LINE = "rgba(11,42,44,.1)", MUTED = "rgba(11,42,44,.62)";

function Meter({ label, value, goal, done }: { label: ReactNode; value: number; goal: number; done: boolean }) {
  const reduce = useSafeReduce();
  return (
    <div>
      <p className="text-[13px] font-medium">{label}</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: LINE }}>
        <motion.div className="h-full rounded-full" style={{ background: done ? TEAL : "#3AA79E" }} initial={false} animate={{ width: `${Math.min(1, value / goal) * 100}%` }} transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, count, subtotal, discount, net, gift, shipping, total, notice } = useCart();
  const reduce = useSafeReduce();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const live = saleLive();

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement;
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      returnFocus.current?.focus?.();
    };
  }, [open, setOpen]);

  const gifted = gift ? bySku(SALE.gift.sku) : null;

  return (
    <>
      {/* gift toast, visible even with the drawer closed */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex justify-center px-4">
        <AnimatePresence>
          {notice && !open && (
            <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }} className="rounded-full px-5 py-3 text-[14px] font-semibold text-white shadow-xl" style={{ background: INK }}>
              {notice}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[100]" style={{ color: INK }}>
            <motion.div className="absolute inset-0" style={{ background: "rgba(10,20,22,.42)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }} onClick={() => setOpen(false)} />
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Your cart"
              className="absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-white shadow-2xl sm:right-3 sm:top-3 sm:h-[calc(100%-24px)] sm:rounded-[28px]"
              initial={{ x: reduce ? 0 : "104%" }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : "104%" }}
              transition={{ duration: reduce ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between px-6 pb-3 pt-6">
                <p className="text-lg font-bold tracking-tight">Your cart <span className="font-medium" style={{ color: MUTED }}>({count})</span></p>
                <button data-autofocus onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-11 place-items-center rounded-full transition-colors hover:bg-[#EEF6F5]">
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </button>
              </div>

              <div className="mx-6 grid gap-3 rounded-2xl p-4" style={{ background: SOFT }}>
                <Meter value={net} goal={SHIPPING.freeOver} done={net >= SHIPPING.freeOver} label={net >= SHIPPING.freeOver ? <>Free shipping unlocked</> : <>Add <b>{money(Math.ceil((SHIPPING.freeOver - net) * 100) / 100)}</b> for free shipping</>} />
                {live && <Meter value={net} goal={SALE.gift.threshold} done={gift} label={gift ? <>Free GHK-Cu 50 mg added</> : <>Add <b>{money(Math.ceil((SALE.gift.threshold - net) * 100) / 100)}</b> for a free GHK-Cu 50 mg</>} />}
              </div>

              <div className="mt-2 flex-1 overflow-y-auto px-6">
                {lines.length === 0 ? (
                  <p className="py-6 text-sm" style={{ color: MUTED }}>Your cart is empty.{live ? " Buy one, get one free on every peptide, same compound and strength." : ""}</p>
                ) : (
                  <ul>
                    <AnimatePresence initial={false}>
                      {lines.map((l) => (
                        <motion.li key={l.sku} layout={!reduce} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-4 border-b py-4" style={{ borderColor: LINE }}>
                          <Thumb src={l.image} alt={`${l.name} ${l.strength}`} />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold leading-snug">{l.name} <span className="font-normal" style={{ color: MUTED }}>{l.strength}</span></p>
                            {l.free > 0 ? <p className="text-xs font-semibold" style={{ color: TEAL }}>{l.free} free with BOGO</p> : <p className="text-xs" style={{ color: MUTED }}>{money(l.unit)} each</p>}
                            <div className="mt-2 inline-flex items-center rounded-full border" style={{ borderColor: LINE }}>
                              <button onClick={() => setQty(l.sku, l.qty - 1)} aria-label={`Remove one ${l.name} ${l.strength}`} className="grid size-9 place-items-center rounded-full hover:bg-[#EEF6F5]">−</button>
                              <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                              <button onClick={() => setQty(l.sku, l.qty + 1)} aria-label={`Add one ${l.name} ${l.strength}`} className="grid size-9 place-items-center rounded-full hover:bg-[#EEF6F5]">+</button>
                            </div>
                          </div>
                          <p className="text-right font-semibold tabular-nums">
                            {money(l.total)}
                            {l.free > 0 && <span className="block text-xs font-normal line-through" style={{ color: MUTED }}>{money(l.qty * l.unit)}</span>}
                          </p>
                        </motion.li>
                      ))}
                      {gifted && (
                        <motion.li key="gift" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-4 py-4">
                          <Thumb src={gifted.v.image} alt={`${gifted.c.name} ${gifted.v.strength}`} />
                          <div className="flex-1">
                            <p className="font-semibold">{gifted.c.name} <span className="font-normal" style={{ color: MUTED }}>{gifted.v.strength}</span></p>
                            <p className="text-xs font-semibold" style={{ color: TEAL }}>Free gift on orders of {money(SALE.gift.threshold)}+</p>
                          </div>
                          <p className="font-semibold">Free</p>
                        </motion.li>
                      )}
                    </AnimatePresence>
                  </ul>
                )}
              </div>

              <div className="border-t px-6 pb-6 pt-4 text-[14px]" style={{ borderColor: LINE }}>
                <dl className="mb-4 grid gap-1.5">
                  <div className="flex justify-between"><dt style={{ color: MUTED }}>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
                  {discount > 0 && <div className="flex justify-between" style={{ color: TEAL }}><dt>BOGO savings</dt><dd className="tabular-nums">−{money(discount)}</dd></div>}
                  <div className="flex justify-between"><dt style={{ color: MUTED }}>Shipping</dt><dd className="tabular-nums">{!lines.length ? "–" : shipping ? money(shipping) : "Free"}</dd></div>
                  <div className="mt-1 flex justify-between text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
                </dl>
                <button disabled aria-describedby="c5f-preview-note" className="w-full rounded-full py-4 text-base font-semibold disabled:opacity-50" style={{ background: INK, color: "#fff" }}>Check out</button>
                <p id="c5f-preview-note" className="mt-3 text-center text-[11.5px] leading-snug" style={{ color: MUTED }}>Design preview: checkout is not connected. An account is required to order, and buyers must be 21+. For laboratory research use only.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function Thumb({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="grid h-20 w-16 shrink-0 place-items-center rounded-2xl" style={{ background: SOFT }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}-sm.webp`} alt={alt} width={40} height={71} className="h-[68px] w-auto" />
    </div>
  );
}

export { AQUA };
