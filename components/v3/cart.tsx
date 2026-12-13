"use client";

// Concept 5 Final cart. Separate from components/cart/Cart.tsx (used by the earlier concepts), because
// this one prices variants and applies the live sale: BOGO on the same compound and strength, and a
// free GHK-Cu 50 mg added automatically once the cart reaches the gift threshold.

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LINKS, SALE, SHIPPING, bySku, money } from "./config";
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

const INK = "#0B2A2C", TEAL = "#0E7F7A", AQUA = "#8FD9CF", SOFT = "#EEF6F5", LINE = "rgba(11,42,44,.1)", MUTED = "rgba(11,42,44,.62)", MINT = "#DDF5EF";
const ease = [0.16, 1, 0.3, 1] as const;

function Svg({ d, size = 18 }: { d: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden><path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
const P = {
  bag: "M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z M9 7a3 3 0 0 1 6 0",
  truck: "M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
};

/** One tracker, two real stops: free shipping and the free GHK-Cu (while the sale runs). */
function Tracker({ net, live }: { net: number; live: boolean }) {
  const reduce = useSafeReduce();
  const stops = [
    { at: SHIPPING.freeOver, label: "Free shipping", img: "/c5f/pouch/final-sm.webp", away: "free shipping" },
    ...(live ? [{ at: SALE.gift.threshold, label: "Free GHK-Cu", img: "/c5f/vials/ghk-cu-50mg-sm.webp", away: "your complimentary GHK-Cu" }] : []),
  ];
  const max = stops[stops.length - 1].at;
  const next = stops.find((s) => net < s.at);
  const left = next ? Math.ceil((next.at - net) * 100) / 100 : 0;
  if (!next) {
    return (
      <div className="mx-5 flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: MINT }}>
        <span className="grid size-8 place-items-center rounded-full text-white" style={{ background: TEAL }}><Svg d={P.check} size={16} /></span>
        <p className="text-[13.5px] font-semibold">{live ? "Free shipping + complimentary GHK-Cu unlocked." : "Free shipping unlocked."}</p>
      </div>
    );
  }
  return (
    <div className="mx-5 rounded-[20px] px-4 pb-4 pt-3.5" style={{ background: "rgba(255,255,255,.7)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.9)" }}>
      {net >= SHIPPING.freeOver && <p className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: TEAL }}><Svg d={P.check} size={14} />Free shipping unlocked.</p>}
      <p className="text-[13.5px] leading-snug">
        <b className="text-[17px] font-extrabold tabular-nums" style={{ color: TEAL }}>{money(left)}</b> away from <b>{next.away}</b>.
      </p>
      {/* equal-width segments, one per stop, so labels never collide; each fills toward its own threshold */}
      <div className="mt-3.5 flex items-center gap-1.5" role="progressbar" aria-label="Progress to rewards" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(net, max)}>
        {stops.map((s, i) => {
          const from = i ? stops[i - 1].at : 0, done = net >= s.at;
          const f = Math.max(0, Math.min(1, (net - from) / (s.at - from)));
          return (
            <div key={s.at} className="flex flex-1 items-center gap-1.5">
              <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: "rgba(11,42,44,.08)" }}>
                <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, #3AA79E, ${TEAL})`, transformOrigin: "0 50%" }} initial={false} animate={{ scaleX: f }} transition={{ duration: reduce ? 0 : 0.6, ease }} />
              </div>
              <span className="relative grid size-10 shrink-0 place-items-center overflow-visible rounded-full transition-colors duration-300" style={{ background: done ? MINT : "#fff", boxShadow: done ? "0 0 0 2px " + TEAL : "inset 0 0 0 1.5px rgba(14,127,122,.35)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt="" width={40} height={40} className={`object-contain drop-shadow-[0_3px_3px_rgba(11,42,44,.25)] ${i ? "h-[34px] w-auto" : "h-[30px] w-[30px]"}`} />
                {done && <span className="absolute -right-1 -top-1 grid size-[18px] place-items-center rounded-full text-white" style={{ background: TEAL }}><Svg d={P.check} size={11} /></span>}
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex gap-1.5 text-[11.5px] leading-tight">
        {stops.map((s) => (
          <p key={s.at} className="flex-1 text-right" style={{ color: net >= s.at ? TEAL : MUTED }}>
            <b className="tabular-nums" style={{ color: INK }}>${s.at}</b> · {s.label}
          </p>
        ))}
      </div>
    </div>
  );
}

function Qty({ l, setQty }: { l: Priced; setQty: (sku: string, q: number) => void }) {
  return (
    <div className="inline-flex h-10 items-center rounded-full bg-white" style={{ boxShadow: `inset 0 0 0 1px ${LINE}` }}>
      <button onClick={() => setQty(l.sku, l.qty - 1)} aria-label={`Remove one ${l.name} ${l.strength}`} className="grid size-10 place-items-center rounded-full text-lg active:bg-[#EEF6F5]">−</button>
      <span className="w-6 text-center text-[14px] font-semibold tabular-nums" aria-live="polite">{l.qty}</span>
      <button onClick={() => setQty(l.sku, l.qty + 1)} aria-label={`Add one ${l.name} ${l.strength}`} className="grid size-10 place-items-center rounded-full text-lg active:bg-[#EEF6F5]">+</button>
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
  const cutoff = `Order by ${SHIPPING.cutoffHour > 12 ? SHIPPING.cutoffHour - 12 : SHIPPING.cutoffHour} PM CT, Monday to Friday, and it ships the same day.`;

  return (
    <>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[110] flex justify-center px-4">
        <AnimatePresence>
          {notice && !open && (
            <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }} className="flex items-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold text-white shadow-xl" style={{ background: INK }}>
              <Svg d={P.gift} size={16} />{notice}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[100]" style={{ color: INK }}>
            <motion.div className="absolute inset-0" style={{ background: "rgba(10,30,32,.38)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }} onClick={() => setOpen(false)} />
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Your cart"
              className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col overflow-hidden backdrop-blur-2xl sm:right-3 sm:top-3 sm:h-[calc(100%-24px)] sm:rounded-[30px]"
              style={{ background: "linear-gradient(180deg, rgba(232,248,245,.94) 0%, rgba(242,250,249,.96) 40%, rgba(255,255,255,.98) 100%)", boxShadow: "0 30px 90px -20px rgba(11,42,44,.5), inset 0 1px 0 #fff" }}
              initial={{ x: reduce ? 0 : "104%" }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : "104%" }}
              transition={{ duration: reduce ? 0 : 0.3, ease }}
            >
              <div className="flex items-center gap-3 px-5 pb-3 pt-[max(18px,env(safe-area-inset-top))]">
                <span className="grid size-10 place-items-center rounded-[14px] text-white" style={{ background: INK }}><Svg d={P.bag} size={18} /></span>
                <p className="flex-1 text-[18px] font-extrabold tracking-[-0.02em]">Your cart <span className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 align-[2px] text-[12px] font-bold tabular-nums" style={{ background: AQUA, color: INK }}>{count}</span></p>
                <button data-autofocus onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-11 place-items-center rounded-full bg-white/80 shadow-sm"><Svg d={P.x} size={17} /></button>
              </div>

              {lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-8 pb-10 text-center">
                  <div className="relative mb-6 grid size-40 place-items-center rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #fff 0%, #CDEEE8 60%, #A6E0D6 100%)", boxShadow: "inset 0 -10px 30px rgba(14,127,122,.18)" }}>
                    {/* the empty pouch floats, waiting to be filled */}
                    <div className="v3-float" style={{ ["--amp" as string]: "6px", ["--dur" as string]: "4.6s", ["--delay" as string]: "0s" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/c5f/pouch/front-open-sm.webp" alt="" width={140} height={140} className="h-[124px] w-auto drop-shadow-[0_16px_14px_rgba(11,42,44,.28)]" />
                    </div>
                    <div aria-hidden className="v3-shadow absolute bottom-4 left-1/2 h-3 w-20 -translate-x-1/2 rounded-[50%]" style={{ ["--dur" as string]: "4.6s", ["--delay" as string]: "0s", background: "radial-gradient(closest-side, rgba(10,61,62,.3), transparent)" }} />
                  </div>
                  <p className="text-[20px] font-extrabold tracking-[-0.02em]">Your cart is empty</p>
                  <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed" style={{ color: MUTED }}>{live ? "Buy one, get one free on every peptide, same compound and strength." : "Every compound ships with a published lab report."} Free shipping on orders of ${SHIPPING.freeOver}+.</p>
                  <a href={LINKS.shop} onClick={() => setOpen(false)} className="mt-6 inline-flex h-12 items-center rounded-full px-7 text-[15px] font-bold text-white" style={{ background: INK }}>Browse products</a>
                </div>
              ) : (
                <>
                  <Tracker net={net} live={live} />
                  <div className="mt-3 flex-1 overflow-y-auto overscroll-contain px-5 pb-3">
                    <ul className="grid gap-2.5">
                      <AnimatePresence initial={false}>
                        {lines.map((l) => (
                          <motion.li key={l.sku} layout={!reduce} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: reduce ? 0 : 0.25 }} className="flex gap-3.5 rounded-[20px] bg-white p-3" style={{ boxShadow: "0 1px 0 rgba(255,255,255,.9), 0 10px 26px -20px rgba(11,42,44,.5)" }}>
                            <Thumb src={l.image} alt={`${l.name} ${l.strength}`} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-2">
                                <p className="min-w-0 flex-1 text-[15px] font-bold leading-snug">{l.name}<span className="block text-[13px] font-medium" style={{ color: MUTED }}>{l.strength}</span></p>
                                <button onClick={() => setQty(l.sku, 0)} aria-label={`Remove ${l.name} ${l.strength}`} className="-mr-1 -mt-1 grid size-9 shrink-0 place-items-center rounded-full opacity-55 transition-opacity hover:opacity-100"><Svg d={P.trash} size={16} /></button>
                              </div>
                              {l.free > 0 && <p className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-bold" style={{ background: MINT, color: TEAL }}>BOGO: {l.free} of {l.qty} free · save {money(l.free * l.unit)}</p>}
                              {l.free === 0 && live && bySku(l.sku).c.kind === "peptide" && <p className="mt-1 text-[11.5px] font-semibold" style={{ color: TEAL }}>Add one more for 1 free</p>}
                              <div className="mt-2 flex items-end justify-between gap-2">
                                <Qty l={l} setQty={setQty} />
                                <p className="text-right tabular-nums">
                                  {l.free > 0 && <span className="block text-[12px] line-through" style={{ color: MUTED }}>{money(l.qty * l.unit)}</span>}
                                  <span className="text-[16px] font-extrabold" style={{ color: l.free > 0 ? TEAL : INK }}>{money(l.total)}</span>
                                </p>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                        {gifted && (
                          <motion.li key="gift" layout={!reduce} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3.5 rounded-[20px] p-3" style={{ background: MINT, boxShadow: "inset 0 0 0 1px rgba(14,127,122,.18)" }}>
                            <Thumb src={gifted.v.image} alt={`${gifted.c.name} ${gifted.v.strength}`} tint />
                            <div className="min-w-0 flex-1">
                              <p className="flex items-center gap-1.5 text-[11.5px] font-bold" style={{ color: TEAL }}><Svg d={P.gift} size={14} />Free gift</p>
                              <p className="text-[15px] font-bold leading-snug">{gifted.c.name} <span className="font-medium" style={{ color: MUTED }}>{gifted.v.strength}</span></p>
                              <p className="text-[12px]" style={{ color: MUTED }}>Added automatically on orders of {money(SALE.gift.threshold)}+</p>
                            </div>
                            <p className="text-right tabular-nums"><span className="block text-[12px] line-through" style={{ color: MUTED }}>{money(gifted.v.price)}</span><span className="rounded-full px-2 py-0.5 text-[12px] font-extrabold text-white" style={{ background: TEAL }}>FREE</span></p>
                          </motion.li>
                        )}
                      </AnimatePresence>
                    </ul>
                  </div>

                  <div className="border-t bg-white/85 px-5 pb-[max(18px,env(safe-area-inset-bottom))] pt-4 text-[14px] backdrop-blur" style={{ borderColor: LINE }}>
                    <dl className="grid gap-1.5">
                      <div className="flex justify-between"><dt style={{ color: MUTED }}>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
                      {discount > 0 && <div className="flex justify-between font-semibold" style={{ color: TEAL }}><dt>BOGO savings</dt><dd className="tabular-nums">−{money(discount)}</dd></div>}
                      {gifted && <div className="flex justify-between font-semibold" style={{ color: TEAL }}><dt>Free GHK-Cu 50 mg</dt><dd>Free</dd></div>}
                      <div className="flex justify-between"><dt style={{ color: MUTED }}>Shipping</dt><dd className="tabular-nums">{shipping ? money(shipping) : <span className="font-semibold" style={{ color: TEAL }}>Free</span>}</dd></div>
                      <div className="mt-1 flex justify-between text-[17px] font-extrabold"><dt>Total</dt><dd className="tabular-nums">{money(total)}</dd></div>
                    </dl>
                    <p className="mt-2.5 flex items-center gap-1.5 text-[12px]" style={{ color: MUTED }}><Svg d={P.clock} size={14} />{cutoff}</p>
                    <button disabled aria-describedby="v3-preview-note" className="mt-3 w-full rounded-full py-4 text-base font-bold disabled:opacity-50" style={{ background: INK, color: "#fff" }}>Check out</button>
                    <p id="v3-preview-note" className="mt-2.5 text-center text-[11.5px] leading-snug" style={{ color: MUTED }}>Design preview: checkout is not connected. An account is required to order, and buyers must be 21+. For laboratory research use only.</p>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function Thumb({ src, alt, tint = false }: { src: string; alt: string; tint?: boolean }) {
  return (
    <div className="grid h-[84px] w-[66px] shrink-0 place-items-center rounded-2xl" style={{ background: tint ? "rgba(255,255,255,.65)" : SOFT }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}-sm.webp`} alt={alt} width={40} height={71} className="h-[72px] w-auto" />
    </div>
  );
}

export { AQUA };
