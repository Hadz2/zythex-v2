"use client";

// Concept 5 Final cart. Separate from components/cart/Cart.tsx (used by the earlier concepts), because
// this one prices variants and applies the live sale: BOGO on the same compound and strength, and a
// free GHK-Cu 50 mg added automatically once the cart reaches the gift threshold.

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATALOG, LINKS, SALE, SHIPPING, bySku, money } from "./config";
import { WP, sizeKey, wcSlug, wpData } from "./site";
import { dollars, wc, type WCCart } from "./wc";
import { lockScroll } from "./scrollLock";
import { useSafeReduce } from "./useSafeReduce";

type Line = { sku: string; qty: number };
export type Priced = Line & { name: string; strength: string; image: string; unit: number; free: number; total: number; key?: string; set?: boolean };
type Totals = {
  lines: Priced[]; count: number; subtotal: number; discount: number; net: number; gift: boolean; shipping: number; total: number;
  /** free items WooCommerce added (WordPress build) */
  gifts: Priced[];
  /** true while a cart change is being saved */
  busy: boolean;
  /** shipping is an estimate (WooCommerce prices it at checkout) */
  shipEstimate: boolean;
  /** false until a confirmed cart is known (counts, prices and progress show neutral placeholders until then) */
  ready: boolean;
};
type CartCtx = Totals & {
  open: boolean;
  setOpen: (v: boolean) => void;
  /** opts.set: a Mix & Match set id; each sku is added as its own set line (one unit) */
  /** Resolves true once the cart confirms the items were added (false on an error, which the drawer shows). */
  add: (skus: string | string[], opts?: { set?: string }) => Promise<boolean>;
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
  return { lines: priced, count: priced.reduce((a, l) => a + l.qty, 0), subtotal, discount, net, gift, shipping, total: net + shipping, gifts: [], busy: false, shipEstimate: false, ready: true };
}

export function CartProvider({ children }: { children: ReactNode }) {
  return WP ? <WooCartProvider>{children}</WooCartProvider> : <LocalCartProvider>{children}</LocalCartProvider>;
}

/* ------------------------------------------------------------------ WooCommerce cart (WordPress build) */

/** Our variant sku → WooCommerce product/variation id, matched on product slug and size. */
let idCache: Record<string, number> | null = null;
export function wooIds(): Record<string, number> {
  if (idCache) return idCache;
  const list = wpData()?.products ?? [];
  const out: Record<string, number> = {};
  for (const c of CATALOG) for (const v of c.variants) {
    const slug = wcSlug(c.id);
    const hit = list.find((p) => p.slug === slug && sizeKey(p.size) === sizeKey(v.strength)) ?? (c.variants.length === 1 ? list.find((p) => p.slug === slug) : undefined);
    if (hit) out[v.sku] = hit.id;
  }
  return (idCache = list.length ? out : {});
}

const EMPTY: Totals = { lines: [], count: 0, subtotal: 0, discount: 0, net: 0, gift: false, shipping: 0, total: 0, gifts: [], busy: false, shipEstimate: true, ready: false };
/** The last confirmed WooCommerce cart for this tab's session, so a refresh or the next page starts from it. */
const SNAP = "zx-cart-snap";

/** WooCommerce cart → the drawer's shape. Prices, the BOGO fee and gifts all come from WooCommerce. */
function fromWoo(c: WCCart): Totals {
  const ids = wooIds();
  const skuOf = (id: number) => Object.keys(ids).find((k) => ids[k] === id);
  const all: Priced[] = c.items.map((it) => {
    const sku = skuOf(it.id) ?? `wc-${it.id}`;
    const known = CATALOG.some((x) => x.variants.some((v) => v.sku === sku)) ? bySku(sku) : null;
    const unit = dollars(it.prices.price, it.prices.currency_minor_unit) ?? 0;
    return {
      sku, qty: it.quantity, name: known?.c.name ?? it.name, strength: known?.v.strength ?? it.variation.map((v) => v.value).join(" "),
      image: known?.v.image ?? "/c5f/pouch/final", unit, free: 0, total: dollars(it.totals.line_total, it.totals.currency_minor_unit) ?? 0,
      key: it.key, set: (it.item_data ?? []).some((d) => /mix\s*&(amp;)?\s*match/i.test(d.name ?? d.key ?? "")),
    };
  });
  const lines = all.filter((l) => l.unit > 0);
  const gifts = all.filter((l) => l.unit === 0);
  const u = c.totals.currency_minor_unit;
  const subtotal = dollars(c.totals.total_items, u) ?? 0;
  const fees = dollars(c.totals.total_fees, u) ?? 0;
  const coupons = dollars(c.totals.total_discount, u) ?? 0;
  const discount = Math.max(0, -fees) + coupons;
  const net = Math.max(0, subtotal - discount);
  const wooShip = dollars(c.totals.total_shipping, u);
  const shipping = wooShip ?? (!lines.length || net >= (wpData()?.freeShipMin || SHIPPING.freeOver) ? 0 : SHIPPING.flat);
  return { lines, count: c.items_count, subtotal, discount, net, gift: gifts.length > 0, shipping, total: net + shipping, gifts, busy: false, shipEstimate: wooShip == null, ready: true };
}

function WooCartProvider({ children }: { children: ReactNode }) {
  const [totals, setTotals] = useState<Totals>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const raw = useRef<WCCart | null>(null);
  const gifts = useRef<string[] | null>(null);

  const say = useCallback((t: string) => { setNotice(t); setTimeout(() => setNotice((n) => (n === t ? null : n)), 3600); }, []);
  const apply = useCallback((c: WCCart) => {
    raw.current = c;
    const t = fromWoo(c);
    // announce gifts WooCommerce added or removed (not on the first load)
    const now = t.gifts.map((g) => g.name);
    if (gifts.current) {
      const added = now.filter((g) => !gifts.current!.includes(g)), gone = gifts.current.filter((g) => !now.includes(g));
      if (added.length) say(`Free ${added.join(" and ")} added to your cart`);
      else if (gone.length) say(`Free ${gone.join(" and ")} removed from your cart`);
    }
    gifts.current = now;
    setTotals(t);
  }, [say]);
  // Each response is a complete cart. Only the newest request's answer is applied, so a slow earlier
  // response (the page-load read racing an add) can never overwrite a newer confirmed cart.
  const seq = useRef(0);
  const run = useCallback(async (job: () => Promise<WCCart>): Promise<boolean> => {
    const id = ++seq.current;
    setBusy(true);
    try {
      const c = await job();
      if (id !== seq.current) return true;
      apply(c);
      try { sessionStorage.setItem(SNAP, JSON.stringify(c)); } catch { /* storage full or blocked: fine */ }
      return true;
    } catch (e) { if (id === seq.current) say(e instanceof Error ? e.message : "Something went wrong. Please try again."); return false; }
    finally { if (id === seq.current) setBusy(false); }
  }, [apply, say]);

  useEffect(() => {
    // start from this session's last confirmed cart (same tab session only), then confirm with WooCommerce;
    // the confirmed answer replaces it, so a changed session (sign-out, expiry) clears stale data at once
    try {
      const snap = sessionStorage.getItem(SNAP);
      if (snap) { const c = JSON.parse(snap) as WCCart; if (c && Array.isArray(c.items)) { gifts.current = null; raw.current = c; setTotals(fromWoo(c)); } }
    } catch { sessionStorage.removeItem(SNAP); }
    run(wc.cart);
  }, [run]);

  const add = useCallback((skus: string | string[], opts?: { set?: string }) => {
    const list = Array.isArray(skus) ? skus : [skus];
    const ids = wooIds();
    setOpen(true);
    return run(async () => {
      let c: WCCart | null = null;
      if (opts?.set) {
        for (const sku of list) {
          if (!ids[sku]) throw new Error("This item can’t be added right now. Please try again later.");
          c = await wc.add(ids[sku], 1, { zx_mm: opts.set });
        }
        return c ?? wc.cart();
      }
      const n = new Map<string, number>();
      for (const sku of list) n.set(sku, (n.get(sku) ?? 0) + 1);
      for (const [sku, q] of n) {
        if (!ids[sku]) throw new Error("This item can’t be added right now. Please try again later.");
        c = await wc.add(ids[sku], q);
      }
      return c ?? wc.cart();
    });
  }, [run]);
  const setQty = useCallback((sku: string, qty: number) => {
    const ids = wooIds();
    const item = raw.current?.items.find((it) => it.key === sku) ?? raw.current?.items.find((it) => it.id === ids[sku] || `wc-${it.id}` === sku);
    if (!item) return;
    run(() => (qty <= 0 ? wc.remove(item.key) : wc.update(item.key, qty)));
  }, [run]);

  const value = useMemo(() => ({ ...totals, busy, open, setOpen, add, setQty, notice }), [totals, busy, open, add, setQty, notice]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ------------------------------------------------------------------ demo cart (preview build) */

function LocalCartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const add = useCallback((skus: string | string[], _opts?: { set?: string }) => {
    const list = Array.isArray(skus) ? skus : [skus];
    setLines((ls) => {
      let next = ls;
      for (const sku of list) next = next.some((l) => l.sku === sku) ? next.map((l) => (l.sku === sku ? { ...l, qty: l.qty + 1 } : l)) : [...next, { sku, qty: 1 }];
      return next;
    });
    setOpen(true);
    return Promise.resolve(true);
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

const INK = "#0A0A0A", TEAL = "#2357B5", AQUA = "#78ABED", SOFT = "#EFF5FD", LINE = "rgba(7,13,24,.1)", MUTED = "rgba(7,13,24,.62)", MINT = "#D9E8FC";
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

/** The real spend tiers: free shipping, plus the sale's free BAC Water and GHK-Cu while it runs. */
export function offerStops(live: boolean) {
  const ship = (WP && wpData()?.freeShipMin) || SHIPPING.freeOver;
  return [
    ...(live && SALE.water ? [{ at: SALE.water.threshold, label: "Free Zythex H2O", img: "/c5f/vials/zythex-h2o-10ml-sm.webp", away: "free Zythex H2O" }] : []),
    { at: ship, label: "Free shipping", img: "/c5f/pouch/final-sm.webp", away: "free shipping" },
    ...(live ? [{ at: SALE.gift.threshold, label: "Free GHK-Cu", img: "/c5f/vials/ghk-cu-50mg-sm.webp", away: "your complimentary GHK-Cu" }] : []),
  ].sort((a, b) => a.at - b.at);
}

/** One tracker, two real stops: free shipping and the free GHK-Cu (while the sale runs). */
function Tracker({ net, live }: { net: number; live: boolean }) {
  const reduce = useSafeReduce();
  const stops = offerStops(live);
  const ship = (WP && wpData()?.freeShipMin) || SHIPPING.freeOver;
  const max = stops[stops.length - 1].at;
  const next = stops.find((s) => net < s.at);
  const left = next ? Math.ceil((next.at - net) * 100) / 100 : 0;
  if (!next) {
    return (
      <div className="mx-5 flex items-center gap-2.5 rounded-2xl px-3.5 py-2" style={{ background: MINT }}>
        <span className="grid size-7 shrink-0 place-items-center rounded-full text-white" style={{ background: TEAL }}><Svg d={P.check} size={16} /></span>
        <p className="text-[13.5px] font-semibold">{live ? (SALE.water ? "Free shipping, Zythex H2O and GHK-Cu unlocked." : "Free shipping + complimentary GHK-Cu unlocked.") : "Free shipping unlocked."}</p>
      </div>
    );
  }
  return (
    <div className="mx-5 rounded-[20px] px-4 pb-3 pt-3" style={{ background: "rgba(255,255,255,.7)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.9)" }}>
      {net >= ship && next.at !== ship && <p className="mb-1 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: TEAL }}><Svg d={P.check} size={14} />Free shipping unlocked.</p>}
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
              <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: "rgba(7,13,24,.08)" }}>
                <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, #6A92E2, ${TEAL})`, transformOrigin: "0 50%" }} initial={false} animate={{ scaleX: f }} transition={{ duration: reduce ? 0 : 0.6, ease }} />
              </div>
              <span className="relative grid size-10 shrink-0 place-items-center overflow-visible rounded-full transition-colors duration-300" style={{ background: done ? MINT : "#fff", boxShadow: done ? "0 0 0 2px " + TEAL : "inset 0 0 0 1.5px rgba(35,87,181,.35)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt="" width={40} height={40} className={`object-contain drop-shadow-[0_3px_3px_rgba(7,13,24,.25)] ${i ? "h-[34px] w-auto" : "h-[30px] w-[30px]"}`} />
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

function Qty({ l, setQty, busy = false }: { l: Priced; setQty: (sku: string, q: number) => void; busy?: boolean }) {
  const reduce = useSafeReduce();
  return (
    <div className="inline-flex h-8 items-center rounded-full bg-white" style={{ boxShadow: `inset 0 0 0 1px ${LINE}` }}>
      <button disabled={busy} onClick={() => setQty(l.key ?? l.sku, l.qty - 1)} aria-label={`Remove one ${l.name} ${l.strength}`} className="grid size-8 place-items-center rounded-full text-base active:bg-[#EFF5FD]">−</button>
      {/* rolling number: the new count slides in from the direction it moved */}
      <span className="relative h-6 w-6 overflow-hidden text-center text-[14px] font-semibold leading-6 tabular-nums" aria-live="polite">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={l.qty} className="block" initial={reduce ? false : { y: "-100%" }} animate={{ y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>{l.qty}</motion.span>
        </AnimatePresence>
      </span>
      <button disabled={busy || l.set} onClick={() => setQty(l.key ?? l.sku, l.qty + 1)} aria-label={`Add one ${l.name} ${l.strength}`} className="grid size-8 place-items-center rounded-full text-base active:bg-[#EFF5FD]">+</button>
    </div>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, count, subtotal, discount, net, gift, shipping, total, notice, gifts, busy, shipEstimate, ready } = useCart();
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
    const unlock = lockScroll();
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      unlock();
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, setOpen]);

  const gifted = gift && !WP ? bySku(SALE.gift.sku) : null;
  // free items: WooCommerce's own gift lines in the WordPress build, the demo GHK-Cu in the preview
  const freebies: Priced[] = WP ? gifts : gifted ? [{ sku: gifted.v.sku, qty: 1, name: gifted.c.name, strength: gifted.v.strength, image: gifted.v.image, unit: 0, free: 0, total: 0 }] : [];
  const listPrice = (g: Priced) => { try { return bySku(g.sku).v.price; } catch { return null; } };
  const paidUnits = lines.reduce((a, l) => a + l.qty, 0);
  const cutoff = `Order by ${SHIPPING.cutoffHour > 12 ? SHIPPING.cutoffHour - 12 : SHIPPING.cutoffHour} PM CT, ${SHIPPING.daysLabel}, and it ships the same day.`;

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
            <motion.div className="absolute inset-0" style={{ background: "rgba(20,26,39,.38)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }} onClick={() => setOpen(false)} />
            <motion.div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Your cart"
              className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col overflow-hidden backdrop-blur-2xl sm:right-3 sm:top-3 sm:h-[calc(100%-24px)] sm:rounded-[30px]"
              style={{ background: "linear-gradient(180deg, rgba(229,237,251,.94) 0%, rgba(240,245,253,.96) 40%, rgba(255,255,255,.98) 100%)", boxShadow: "0 30px 90px -20px rgba(7,13,24,.5), inset 0 1px 0 #fff" }}
              initial={{ x: reduce ? 0 : "104%" }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : "104%" }}
              transition={{ duration: reduce ? 0 : 0.3, ease }}
            >
              <div className="flex items-center gap-3 px-5 pb-3 pt-[max(18px,env(safe-area-inset-top))]">
                <span className="grid size-10 place-items-center rounded-[14px] text-white" style={{ background: INK }}><Svg d={P.bag} size={18} /></span>
                <p className="flex-1 text-[18px] font-extrabold tracking-[-0.02em]">Your cart <span className="ml-1 inline-grid h-6 min-w-6 place-items-center rounded-full px-1.5 align-[2px] text-[12px] font-bold tabular-nums" style={{ background: "#000", color: "#fff" }}>{ready ? count : ""}</span></p>
                <button data-autofocus onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-11 place-items-center rounded-full bg-white/80 shadow-sm"><Svg d={P.x} size={17} /></button>
              </div>

              {!ready ? (
                <div className="grid gap-3 px-1 py-6" aria-busy="true" aria-label="Loading your cart">
                  {[0, 1].map((i) => <div key={i} className="h-[92px] rounded-[20px]" style={{ background: "#EFF5FD" }} />)}
                </div>
              ) : lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-8 pb-10 text-center">
                  <div className="relative mb-6 grid size-40 place-items-center rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #fff 0%, #DAE6FD 60%, #BDD3FD 100%)", boxShadow: "inset 0 -10px 30px rgba(35,87,181,.18)" }}>
                    {/* the empty pouch floats, waiting to be filled */}
                    <div className="v3-float" style={{ ["--amp" as string]: "6px", ["--dur" as string]: "4.6s", ["--delay" as string]: "0s" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/c5v/pouch/closed-empty-sm.webp" alt="" width={320} height={428} className="h-[124px] w-auto drop-shadow-[0_16px_14px_rgba(7,13,24,.28)]" />
                    </div>
                    <div aria-hidden className="v3-shadow absolute bottom-4 left-1/2 h-3 w-20 -translate-x-1/2 rounded-[50%]" style={{ ["--dur" as string]: "4.6s", ["--delay" as string]: "0s", background: "radial-gradient(closest-side, rgba(44,53,71,.3), transparent)" }} />
                  </div>
                  <p className="text-[20px] font-extrabold tracking-[-0.02em]">Your cart is empty</p>
                  <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed" style={{ color: MUTED }}>{live ? (WP ? `Buy one, get one free until ${SALE.endsLabel}: the cheaper vial of every pair is free.` : "Buy one, get one free on every peptide, same compound and strength.") : "Every compound ships with a published lab report."} Free shipping on orders of ${SHIPPING.freeOver}+.</p>
                  <a href={LINKS.shop} onClick={() => setOpen(false)} className="mt-6 inline-flex h-12 items-center rounded-full px-7 text-[15px] font-bold text-white" style={{ background: INK }}>Browse products</a>
                </div>
              ) : (
                <>
                  <Tracker net={net} live={live} />
                  {WP && live && paidUnits % 2 === 1 && <p className="mx-5 mt-1.5 text-[12px] font-semibold" style={{ color: TEAL }}>Add one more vial: the cheaper vial of every pair is free.</p>}
                  <div className={`mt-2 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-5 pb-3 transition-opacity ${busy ? "opacity-60" : ""}`} aria-busy={busy}>
                    <ul className="grid grid-cols-[minmax(0,1fr)] gap-2">
                      <AnimatePresence initial={false}>
                        {lines.map((l) => (
                          <motion.li key={l.key ?? l.sku} layout={!reduce} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: reduce ? 0 : 0.25 }} className="flex min-w-0 items-center gap-3 rounded-[18px] bg-white py-2 pl-2 pr-2.5" style={{ boxShadow: "0 1px 0 rgba(255,255,255,.9), 0 10px 26px -20px rgba(7,13,24,.5)" }}>
                            <Thumb src={l.image} alt={`${l.name} ${l.strength}`} />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-2">
                                <p className="min-w-0 flex-1 truncate text-[14.5px] font-bold leading-tight">{l.name} <span className="text-[12.5px] font-medium" style={{ color: MUTED }}>{l.strength}</span></p>
                                <button onClick={() => setQty(l.key ?? l.sku, 0)} aria-label={`Remove ${l.name} ${l.strength}`} className="-my-1.5 -mr-1 grid size-8 shrink-0 place-items-center rounded-full opacity-55 transition-opacity hover:opacity-100"><Svg d={P.trash} size={15} /></button>
                              </div>
                              {l.set && <p className="mr-1 mt-1 inline-flex items-center rounded-full px-2 py-px text-[11px] font-bold" style={{ background: MINT, color: TEAL }}>Mix &amp; Match set</p>}
                              {l.free > 0 && <p className="mt-1 inline-flex items-center gap-1 rounded-full px-2 py-px text-[11px] font-bold" style={{ background: MINT, color: TEAL }}>BOGO: {l.free} of {l.qty} free · save {money(l.free * l.unit)}</p>}
                              {!WP && l.free === 0 && live && bySku(l.sku).c.kind === "peptide" && <p className="mt-1 text-[11.5px] font-semibold" style={{ color: TEAL }}>Add one more for 1 free</p>}
                              <div className="mt-1.5 flex items-center justify-between gap-2">
                                <Qty l={l} setQty={setQty} busy={busy} />
                                <p className="text-right tabular-nums">
                                  {l.free > 0 && <span className="mr-1.5 text-[12px] line-through" style={{ color: MUTED }}>{money(l.qty * l.unit)}</span>}
                                  <span className="text-[15px] font-extrabold" style={{ color: l.free > 0 ? TEAL : INK }}>{money(l.total)}</span>
                                </p>
                              </div>
                            </div>
                          </motion.li>
                        ))}
                        {freebies.map((g) => (
                          <motion.li key={`gift-${g.sku}`} layout={!reduce} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex min-w-0 items-center gap-3 rounded-[18px] py-2 pl-2 pr-3" style={{ background: MINT, boxShadow: "inset 0 0 0 1px rgba(35,87,181,.18)" }}>
                            <Thumb src={g.image} alt={`${g.name} ${g.strength}`} tint />
                            <div className="min-w-0 flex-1">
                              <p className="flex items-center gap-1.5 text-[11.5px] font-bold" style={{ color: TEAL }}><Svg d={P.gift} size={14} />Free gift</p>
                              <p className="truncate text-[14.5px] font-bold leading-tight">{g.name} <span className="text-[12.5px] font-medium" style={{ color: MUTED }}>{g.strength}</span></p>
                              <p className="text-[11.5px]" style={{ color: MUTED }}>Added automatically{g.qty > 1 ? ` · ${g.qty}` : ""}</p>
                            </div>
                            <p className="text-right tabular-nums">{listPrice(g) != null && <span className="block text-[12px] line-through" style={{ color: MUTED }}>{money(listPrice(g)!)}</span>}<span className="rounded-full px-2 py-0.5 text-[12px] font-extrabold text-white" style={{ background: TEAL }}>FREE</span></p>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>

                  <div className="border-t bg-white/85 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 text-[13.5px] backdrop-blur" style={{ borderColor: LINE }}>
                    <dl className="grid gap-1">
                      <div className="flex justify-between"><dt style={{ color: MUTED }}>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
                      {discount > 0 && <div className="flex justify-between font-semibold" style={{ color: TEAL }}><dt>{WP ? "BOGO and discounts" : "BOGO savings"}</dt><dd className="tabular-nums">−{money(discount)}</dd></div>}
                      {freebies.length > 0 && <div className="flex justify-between font-semibold" style={{ color: TEAL }}><dt>Free gifts</dt><dd>{freebies.length} included</dd></div>}
                      <div className="flex justify-between"><dt style={{ color: MUTED }}>Shipping{WP && shipEstimate ? " (estimate)" : ""}</dt><dd className="tabular-nums">{shipping ? money(shipping) : <span className="font-semibold" style={{ color: TEAL }}>Free</span>}</dd></div>
                      <div className="mt-0.5 flex justify-between text-[16px] font-extrabold"><dt>{WP && shipEstimate ? "Estimated total" : "Total"}</dt><dd className="tabular-nums">{money(total)}</dd></div>
                    </dl>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px]" style={{ color: MUTED }}><Svg d={P.clock} size={13} />{cutoff}</p>
                    {WP ? (
                      <>
                        <a href={wpData()?.checkoutUrl ?? "/checkout/"} aria-disabled={busy} className={`zb mt-2.5 flex w-full items-center justify-center rounded-full py-3.5 text-base font-bold ${busy ? "pointer-events-none opacity-60" : ""}`}>Check out</a>
                        <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 text-center text-[11.5px] leading-snug" style={{ color: MUTED }}><a href={wpData()?.cartUrl ?? "/cart/"} className="py-1 text-[13px] font-semibold underline underline-offset-4" style={{ color: INK }}>View full cart or add a code</a><span>21+ · Research use only</span></p>
                      </>
                    ) : (
                      <>
                        <button disabled aria-describedby="v3-preview-note" className="zb mt-3 w-full rounded-full py-4 text-base font-bold">Check out</button>
                        <p id="v3-preview-note" className="mt-2.5 text-center text-[11.5px] leading-snug" style={{ color: MUTED }}>Design preview: checkout is not connected. An account is required to order, and buyers must be 21+. For laboratory research use only.</p>
                      </>
                    )}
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
    <div className="grid h-[62px] w-[50px] shrink-0 place-items-center rounded-[14px]" style={{ background: tint ? "rgba(255,255,255,.65)" : SOFT }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}-sm.webp`} alt={alt} width={40} height={71} className="h-[54px] w-auto" />
    </div>
  );
}

export { AQUA };
