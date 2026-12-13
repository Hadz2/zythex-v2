"use client";

// Mix & Match: a frosted tray with three recessed compartments. Three different peptides (any strength)
// earn 15% off the set. The discount is worked out by WooCommerce (inc/mixmatch.php), which checks the set
// server-side and, during the BOGO sale, applies whichever discount is bigger. Lab supplies are excluded.

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, money, type Compound } from "./config";
import { WP, liveVariant } from "./site";
import { useCart } from "./cart";
import { lockScroll } from "./scrollLock";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, T, VialImg, h2 } from "./ui";

type Pick = { id: string; sku: string };
type Slots = (Pick | null)[];
const RATE = 0.15;
const KEY = "zx_mm_tray";
const POOL = CATALOG.filter((c) => c.kind === "peptide");
const find = (id: string) => POOL.find((c) => c.id === id);
const EMPTY: Slots = [null, null, null];
const setId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
const SWAP = "M7 7h11l-3-3M17 17H6l3 3";

/** Live price/stock (WordPress) with the catalogue as the fallback. */
function useLive() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  return useCallback((c: Compound, sku: string) => {
    const v = c.variants.find((x) => x.sku === sku) ?? c.variants[0];
    const l = on ? liveVariant(c.id, v.strength, c.variants.length === 1) : null;
    return { v, price: l?.price || v.price, stock: l ? l.stock : c.inStock };
  }, [on]);
}

export function MixMatch() {
  const reduce = useSafeReduce();
  const { add } = useCart();
  const live = useLive();
  const [slots, setSlots] = useState<Slots>(EMPTY);
  const [undo, setUndo] = useState<Slots | null>(null);
  const [sheet, setSheet] = useState<number | null>(null);
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const [shine, setShine] = useState(0);
  const tray = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // restore the tray (only compounds that are still valid and in stock)
  useEffect(() => {
    if (ready) return;
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (Array.isArray(raw) && raw.length === 3) {
        const seen = new Set<string>();
        setSlots(raw.map((p: Pick | null) => {
          const c = p && find(p.id);
          if (!c || seen.has(c.id) || !c.variants.some((v) => v.sku === p!.sku) || !live(c, p!.sku).stock) return null;
          seen.add(c.id); return { id: c.id, sku: p!.sku };
        }));
      }
    } catch { /* ignore */ }
    setReady(true);
  }, [live, ready]);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(slots)); } catch { /* ignore */ } }, [slots, ready]);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 5000); return () => clearTimeout(t); }, [undo]);

  const filled = slots.filter(Boolean) as Pick[];
  const n = filled.length, full = n === 3;
  const subtotal = filled.reduce((a, p) => a + live(find(p.id)!, p.sku).price, 0);
  const savings = full ? Math.round(subtotal * RATE * 100) / 100 : 0;

  // a light sweep across the tray when the third compound lands
  const prevN = useRef(n);
  useEffect(() => { if (n === 3 && prevN.current < 3 && !reduce) setShine((k) => k + 1); prevN.current = n; }, [n, reduce]);

  const place = (i: number, c: Compound) => {
    const sku = (c.variants.find((v) => live(c, v.sku).stock) ?? c.variants[0]).sku;
    setSlots((s) => s.map((x, j) => (j === i ? { id: c.id, sku } : x)));
    setSheet(null);
  };
  const remove = (i: number) => setSlots((s) => s.map((x, j) => (j === i ? null : x)));
  const strength = (i: number, sku: string) => setSlots((s) => s.map((x, j) => (j === i && x ? { ...x, sku } : x)));
  const clear = () => { setUndo(slots); setSlots(EMPTY); };

  const addSet = async () => {
    if (!full || state !== "idle") return;
    setState("adding");
    await fly(tray.current, reduce);
    add(filled.map((p) => p.sku), { set: setId() });
    setState("added");
    setTimeout(() => { setState("idle"); setSlots(EMPTY); }, 1600);
  };

  const msg = full ? "✓ 15% discount unlocked" : n === 0 ? "Choose 3 compounds to unlock 15% off." : `${3 - n} more to unlock 15% off.`;
  const cta = state === "adding" ? "Adding to cart…" : state === "added" ? "Added to cart ✓" : full ? "Add set to cart" : n === 0 ? "Choose 3 compounds" : `Choose ${3 - n} more`;

  return (
    <section id="mix" className="mx-auto mt-20 max-w-[760px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="v3-mix">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="v3-mix" className={h2} style={{ color: T.ink }}>Mix &amp; <span style={{ color: T.teal }}>Match</span></h2>
        <span className="rounded-full px-3 py-1.5 text-[13px] font-bold text-white" style={{ background: T.teal }}>Save 15%</span>
      </div>
      <p className="mt-2 text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: T.muted }}>Choose three different compounds and save 15%.</p>

      {/* progress */}
      <div className="mt-5 flex items-center gap-3">
        <div className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-[6px] w-9 overflow-hidden rounded-full sm:w-11" style={{ background: "rgba(11,42,44,.1)" }}>
              <span className="block h-full rounded-full transition-transform duration-300 ease-out" style={{ background: T.teal, transform: `scaleX(${i < n ? 1 : 0})`, transformOrigin: "left" }} />
            </span>
          ))}
        </div>
        <p className="flex-1 text-[14px] tabular-nums" style={{ color: T.ink }} aria-live="polite">{n} of 3 selected</p>
        {undo ? (
          <button onClick={() => { setSlots(undo); setUndo(null); }} className="h-11 rounded-full px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.teal }}>Undo</button>
        ) : n > 0 && (
          <button onClick={clear} className="h-11 rounded-full px-3 text-[14px] font-semibold" style={{ color: T.teal }}>Clear tray</button>
        )}
      </div>
      <p className="mt-1 text-[13.5px] font-semibold" style={{ color: full ? T.teal : T.muted }}>{msg}</p>

      {/* the tray */}
      <div ref={tray} className="relative mt-4 overflow-hidden rounded-[32px] p-3 sm:p-4"
        style={{ background: "linear-gradient(160deg,rgba(255,255,255,.78),rgba(205,234,228,.62))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.95), inset 0 -2px 0 rgba(11,42,44,.05), 0 34px 60px -36px rgba(11,42,44,.5)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
        {shine > 0 && <span key={shine} aria-hidden className="mm-shine pointer-events-none absolute inset-0 z-[2]" />}
        <ol className="grid gap-2.5 sm:gap-3" aria-label="Your three-compound set">
          {slots.map((s, i) => {
            const c = s ? find(s.id)! : null;
            const info = c ? live(c, s!.sku) : null;
            return (
              <li key={i} className="relative min-h-[108px] rounded-[24px] sm:min-h-[124px]"
                style={{ background: "linear-gradient(180deg,rgba(203,226,222,.75) 0%,rgba(234,245,243,.85) 100%)", boxShadow: "inset 0 8px 16px -8px rgba(11,42,44,.32), inset 0 -1px 0 rgba(255,255,255,.9)" }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {c && info ? (
                    <motion.div key={c.id} className="grid h-full min-h-[inherit] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-2 py-2 pl-2 pr-2 sm:pr-3"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, x: -28, scale: 1.06 }} animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, x: 40, transition: { duration: 0.2 } }}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}>
                      {/* vial lying flat, cap to the left */}
                      <div className="relative h-[92px] sm:h-[108px]">
                        <AnimatePresence initial={false}>
                          <motion.div key={info.v.sku} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                            <VialImg src={info.v.image} alt={`${c.name} ${info.v.strength} vial`} sizes="120px" className="mm-vial absolute left-1/2 top-1/2 h-auto w-[min(26vw,104px)] drop-shadow-[0_10px_8px_rgba(11,42,44,.25)] sm:w-[118px]" style={{ transform: "translate(-50%,-50%) rotate(-90deg)" }} />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1">
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-bold leading-tight sm:text-[16.5px]" style={{ color: T.ink }}>{c.name}</p>
                          {c.variants.length > 1 ? (
                            <div className="relative mt-1 inline-block">
                              <label htmlFor={`mm-s-${i}`} className="sr-only">{c.name} strength</label>
                              <select id={`mm-s-${i}`} value={info.v.sku} onChange={(e) => strength(i, e.target.value)} className="h-8 appearance-none rounded-full bg-white/80 pl-2.5 pr-7 text-[16px] font-semibold ring-1 ring-[rgba(11,42,44,.1)] sm:text-[13px]" style={{ color: T.ink }}>
                                {c.variants.map((x) => <option key={x.sku} value={x.sku} disabled={!live(c, x.sku).stock}>{x.strength}</option>)}
                              </select>
                              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rotate-90" style={{ color: T.ink }}><Icon d={I.chev} size={12} /></span>
                            </div>
                          ) : <p className="mt-1 text-[13px]" style={{ color: T.muted }}>{info.v.strength}</p>}
                          <p key={info.v.sku} className="v3-xfade mt-1 text-[16px] font-bold tabular-nums" style={{ color: T.ink }}>{money(info.price)}</p>
                        </div>
                        <div className="flex flex-col items-center">
                          <button onClick={() => setSheet(i)} aria-label={`Swap ${c.name}`} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-white/70" style={{ color: T.teal }}><Icon d={SWAP} size={18} /></button>
                          <button onClick={() => remove(i)} aria-label={`Remove ${c.name}`} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-white/70" style={{ color: T.muted }}><Icon d={I.x} size={17} /></button>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button key={`e-${i}`} onClick={() => setSheet(i)} className="flex h-full min-h-[inherit] w-full items-center gap-3 rounded-[24px] px-4 text-left"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }}>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold tabular-nums" style={{ background: "rgba(255,255,255,.7)", color: T.muted }}>{i + 1}</span>
                      {/* silhouette of a vial lying in the compartment */}
                      <span aria-hidden className="relative h-[44px] w-[96px] shrink-0 sm:w-[120px]">
                        <span className="absolute inset-y-[14%] left-0 w-[18%] rounded-l-[8px]" style={{ background: "rgba(11,42,44,.1)" }} />
                        <span className="absolute inset-y-[22%] left-[17%] w-[9%]" style={{ background: "rgba(11,42,44,.07)" }} />
                        <span className="absolute inset-y-0 left-[25%] right-0 rounded-[10px]" style={{ background: "rgba(11,42,44,.07)", boxShadow: "inset 0 0 0 1.5px rgba(11,42,44,.06)" }} />
                      </span>
                      <span className="ml-auto flex items-center gap-2 text-[14px] font-semibold" style={{ color: T.teal }}>
                        <span className="grid size-8 place-items-center rounded-full bg-white shadow-sm"><Icon d={I.plus} size={15} /></span>Choose compound
                      </span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        {/* breakdown */}
        <dl className="mt-4 grid gap-1.5 border-t px-2 pt-4 text-[14.5px]" style={{ borderColor: "rgba(11,42,44,.08)" }}>
          <div className="flex justify-between"><dt style={{ color: T.muted }}>Subtotal</dt><dd className="tabular-nums" style={{ color: T.ink }}>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt style={{ color: full ? T.teal : T.muted }}>Mix &amp; Match savings</dt><dd className="tabular-nums" style={{ color: full ? T.teal : T.muted }}>{full ? `−${money(savings)}` : "—"}</dd></div>
          <div className="flex items-baseline justify-between"><dt className="font-semibold" style={{ color: T.ink }}>Set total</dt><dd className="text-[22px] font-bold tabular-nums" style={{ color: T.ink }}>{money(subtotal - savings)}</dd></div>
        </dl>
        <button onClick={addSet} disabled={!full || state !== "idle"} aria-live="polite"
          className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full text-[16px] font-bold text-white transition-[background,transform,opacity] duration-200 active:scale-[.98] disabled:cursor-not-allowed"
          style={{ background: state === "added" ? T.teal : full ? "linear-gradient(180deg,#0E4F4E,#0A3D3E)" : "#A9C2BF" }}>
          {state === "idle" && full && <Icon d={I.bag} size={18} />}{cta}
        </button>
      </div>
      <p className="mt-3 text-center text-[12.5px]" style={{ color: T.muted }}>Mix &amp; Match discounts cannot be combined with other product offers.{WP ? " During the sale your cart applies whichever discount is bigger." : ""}</p>

      <Selector slot={sheet} slots={slots} live={live} onPick={place} onClose={() => setSheet(null)} />
    </section>
  );
}

/** Copies of the three vials fly to the cart button; resolves when they land (or at once with reduced motion). */
async function fly(tray: HTMLElement | null, reduce: boolean) {
  const to = document.querySelector<HTMLElement>("[data-cart-target]")?.getBoundingClientRect();
  if (!tray || !to || reduce) return;
  const imgs = Array.from(tray.querySelectorAll<HTMLImageElement>(".mm-vial"));
  await Promise.all(imgs.map((img, k) => {
    const r = img.getBoundingClientRect();
    const c = img.cloneNode() as HTMLImageElement;
    Object.assign(c.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", transform: "none", zIndex: "200", pointerEvents: "none" });
    document.body.appendChild(c);
    const dx = to.left + to.width / 2 - (r.left + r.width / 2), dy = to.top + to.height / 2 - (r.top + r.height / 2);
    const a = c.animate([
      { transform: "translate(0,0) rotate(-90deg) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 60}px) rotate(-40deg) scale(.6)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(.18)`, opacity: 0.2 },
    ], { duration: 560, delay: k * 70, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    return a.finished.catch(() => undefined).then(() => c.remove());
  }));
  const btn = document.querySelector<HTMLElement>("[data-cart-target]");
  btn?.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 260 });
}

/** Compound picker: bottom sheet on phones, modal on desktop. */
function Selector({ slot, slots, live, onPick, onClose }: { slot: number | null; slots: Slots; live: ReturnType<typeof useLive>; onPick: (i: number, c: Compound) => void; onClose: () => void }) {
  const reduce = useSafeReduce();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const open = slot !== null;
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll(); const prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    setTimeout(() => box.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), 60);
    return () => { document.removeEventListener("keydown", k); unlock(); setQ(""); prev?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);
  const taken = useMemo(() => new Set(slots.map((s, i) => (s && i !== slot ? s.id : "")).filter(Boolean)), [slots, slot]);
  const s = q.trim().toLowerCase();
  const list = POOL.filter((c) => !s || c.name.toLowerCase().includes(s));

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[125] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 touch-none bg-[#0B2A2C]/40 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div ref={box} role="dialog" aria-modal="true" aria-label={`Choose a compound for slot ${slot! + 1}`}
            className="relative flex h-[80dvh] w-full flex-col overflow-hidden rounded-t-[30px] bg-[#F4FAF9] sm:h-auto sm:max-h-[min(720px,86dvh)] sm:max-w-[640px] sm:rounded-[30px]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="shrink-0 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
              <span className="mx-auto mb-2 block h-1.5 w-10 rounded-full bg-[rgba(11,42,44,.15)] sm:hidden" aria-hidden />
              <div className="flex items-center justify-between gap-3">
                <p className="text-[18px] font-bold" style={{ color: T.ink }}>Choose compound {slot! + 1} of 3</p>
                <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
              </div>
              <div className="relative mt-3">
                <label htmlFor="mm-q" className="sr-only">Search compounds</label>
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={17} /></span>
                <input id="mm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search compounds" className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[16px] outline-none ring-1 ring-[rgba(11,42,44,.08)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
              </div>
            </div>
            <ul className="grid flex-1 touch-pan-y grid-cols-2 content-start gap-2.5 overflow-y-auto overscroll-contain px-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:grid-cols-3 sm:px-6 sm:pb-6">
              {list.map((c) => {
                const inTray = taken.has(c.id);
                const stock = c.variants.some((v) => live(c, v.sku).stock);
                const from = Math.min(...c.variants.map((v) => live(c, v.sku).price));
                const off = inTray || !stock;
                return (
                  <li key={c.id}>
                    <button disabled={off} onClick={() => onPick(slot!, c)} className="flex h-full w-full flex-col items-center rounded-[22px] bg-white p-3 text-center shadow-[0_10px_24px_-20px_rgba(11,42,44,.6)] transition-transform active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-55">
                      <span className="grid h-[92px] w-full place-items-center rounded-[16px]" style={{ background: "linear-gradient(180deg,#EAF6F4,#CCE9E3)" }}>
                        <VialImg src={c.variants[0].image} alt="" sizes="70px" className="h-[80px] w-auto drop-shadow-[0_6px_6px_rgba(11,42,44,.22)]" />
                      </span>
                      <span className="mt-2 text-[14.5px] font-bold leading-tight" style={{ color: T.ink }}>{c.name}</span>
                      <span className="mt-0.5 text-[12.5px]" style={{ color: T.muted }}>{c.variants.map((v) => v.strength).join(" · ")}</span>
                      <span className="mt-1 text-[13.5px] font-semibold tabular-nums" style={{ color: inTray ? T.teal : stock ? T.ink : T.muted }}>{inTray ? "In your tray" : !stock ? "Sold out" : `${c.variants.length > 1 ? "from " : ""}${money(from)}`}</span>
                    </button>
                  </li>
                );
              })}
              {!list.length && <li className="col-span-full py-10 text-center text-[14.5px]" style={{ color: T.muted }}>No compounds match “{q.trim()}”.</li>}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
