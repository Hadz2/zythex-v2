"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { byId, money, products, type Product } from "@/lib/products";

type Line = { id: string; qty: number };
type CartCtx = {
  lines: Line[];
  count: number;
  subtotal: number;
  open: boolean;
  lastAdded: string | null;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  setOpen: (v: boolean) => void;
};

const Ctx = createContext<CartCtx | null>(null);
export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const add = useCallback((id: string) => {
    setLines((ls) => (ls.some((l) => l.id === id) ? ls.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { id, qty: 1 }]));
    setLastAdded(id);
    setOpen(true);
  }, []);
  const setQty = useCallback((id: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))));
  }, []);

  const value = useMemo(() => {
    const count = lines.reduce((a, l) => a + l.qty, 0);
    const subtotal = lines.reduce((a, l) => a + l.qty * byId(l.id).price, 0);
    return { lines, count, subtotal, open, lastAdded, add, setQty, setOpen };
  }, [lines, open, lastAdded, add, setQty]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const FREE_SHIP = 150;

type DrawerProps = {
  title?: string;
  thumb: (p: Product) => ReactNode;
  emptyText?: string;
  checkoutLabel?: string;
  /** Text above the progress bar. Defaults to the original free-shipping wording. */
  progressNote?: (remaining: number, money: (n: number) => string) => ReactNode;
  /** Secondary line under each item name. Defaults to lot and HPLC purity. */
  lineMeta?: (p: Product) => ReactNode;
};

/**
 * Right-side cart drawer. 260 ms ease-out slide, 180 ms backdrop fade.
 * Theme through CSS variables on an ancestor: --cart-bg, --cart-ink, --cart-muted, --cart-line, --cart-accent, --cart-accent-ink, --cart-soft.
 */
export function CartDrawer({ title = "Your cart", thumb, emptyText = "Your cart is empty. Every compound ships with its lot report.", checkoutLabel = "Check out", progressNote, lineMeta }: DrawerProps) {
  const { lines, open, setOpen, setQty, subtotal, add, count } = useCart();
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement;
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button, a[href], input");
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

  const remaining = Math.max(0, FREE_SHIP - subtotal);
  const pct = Math.min(1, subtotal / FREE_SHIP);
  const suggestions = products.filter((p) => !lines.some((l) => l.id === p.id)).slice(0, 3);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100]" style={{ color: "var(--cart-ink)" }}>
          <motion.div
            className="absolute inset-0"
            style={{ background: "var(--cart-scrim, rgba(10,20,22,.42))", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col shadow-2xl sm:right-3 sm:top-3 sm:h-[calc(100%-24px)] sm:rounded-[28px]"
            style={{ background: "var(--cart-bg)" }}
            initial={{ x: reduce ? 0 : "104%", opacity: reduce ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: reduce ? 0 : "104%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: reduce ? 0.01 : 0.26, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between px-6 pb-4 pt-6">
              <p className="text-lg font-bold tracking-tight">
                {title} <span style={{ color: "var(--cart-muted)" }} className="font-medium">({count})</span>
              </p>
              <button data-autofocus onClick={() => setOpen(false)} aria-label="Close cart" className="grid size-10 place-items-center rounded-full transition-colors hover:bg-[var(--cart-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cart-accent)]">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            </div>

            <div className="mx-6 rounded-2xl p-4" style={{ background: "var(--cart-soft)" }}>
              <p className="text-sm font-medium">
                {progressNote ? progressNote(remaining, money) : remaining > 0 ? <>Add <b>{money(remaining)}</b> for free 2-day shipping</> : <>Free 2-day shipping unlocked</>}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full" style={{ background: "var(--cart-line)" }}>
                <motion.div className="h-full rounded-full" style={{ background: "var(--cart-accent)" }} animate={{ width: `${pct * 100}%` }} transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto px-6">
              {lines.length === 0 ? (
                <div className="py-6">
                  <p className="text-sm" style={{ color: "var(--cart-muted)" }}>{emptyText}</p>
                </div>
              ) : (
                <ul className="divide-y" style={{ borderColor: "var(--cart-line)" }}>
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const p = byId(l.id);
                      return (
                        <motion.li key={l.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-4 py-4" style={{ borderColor: "var(--cart-line)" }}>
                          <div className="grid h-20 w-16 shrink-0 place-items-center rounded-2xl" style={{ background: "var(--cart-soft)" }}>
                            <div className="h-16 w-10">{thumb(p)}</div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold">{p.name} <span className="font-normal" style={{ color: "var(--cart-muted)" }}>{p.mg}</span></p>
                            <p className="text-xs" style={{ color: "var(--cart-muted)" }}>{lineMeta ? lineMeta(p) : <>Lot {p.lot} · {p.purity}% HPLC</>}</p>
                            <div className="mt-2 inline-flex items-center rounded-full border" style={{ borderColor: "var(--cart-line)" }}>
                              <button onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Remove one ${p.name}`} className="grid size-8 place-items-center rounded-full hover:bg-[var(--cart-soft)]">−</button>
                              <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{l.qty}</span>
                              <button onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Add one ${p.name}`} className="grid size-8 place-items-center rounded-full hover:bg-[var(--cart-soft)]">+</button>
                            </div>
                          </div>
                          <p className="font-semibold tabular-nums">{money(p.price * l.qty)}</p>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}

              <p className="mb-3 mt-6 text-sm font-semibold">Often added together</p>
              <ul className="mb-6 space-y-2">
                {suggestions.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl p-2 pr-3" style={{ background: "var(--cart-soft)" }}>
                    <div className="h-12 w-8 shrink-0">{thumb(p)}</div>
                    <div className="flex-1 text-sm">
                      <p className="font-semibold">{p.name}</p>
                      <p style={{ color: "var(--cart-muted)" }}>{money(p.price)}</p>
                    </div>
                    <button onClick={() => add(p.id)} className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: "var(--cart-accent)", color: "var(--cart-accent-ink)" }}>
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t px-6 pb-6 pt-4" style={{ borderColor: "var(--cart-line)" }}>
              <div className="mb-4 flex justify-between text-base font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{money(subtotal)}</span>
              </div>
              <button disabled={!lines.length} className="h-13 w-full rounded-full py-4 text-base font-semibold transition-transform active:scale-[.98] disabled:opacity-40" style={{ background: "var(--cart-accent)", color: "var(--cart-accent-ink)" }}>
                {checkoutLabel}
              </button>
              <p className="mt-3 text-center text-[11px]" style={{ color: "var(--cart-muted)" }}>For laboratory research use only. Not for human or veterinary use.</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
