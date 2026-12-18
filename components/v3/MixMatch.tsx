"use client";

// Mix & Match: a white tray with three upright, recessed compartments side by side (phones included).
// Three different peptides (any strength) earn 15% off the set. WooCommerce works the discount out
// (parent theme inc/mixmatch.php): it checks the set server-side and, while the launch BOGO runs, the cart
// takes whichever saves more. The tray shows the same comparison for the set on its own, so it never shows
// a saving the cart won't give. Lab supplies are excluded.
// Motion: tray entrance (once, under 800 ms), vial insertion (550 ms), removal (320 ms), set completion
// (under 800 ms), add-to-cart feedback only after the cart confirms. Reduced motion: no movement, same states.

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, SALE, money, type Compound } from "./config";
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
const BLUE = "#2357B5", BRIGHT = "#2563EB", GLACIER = "#78ABED", LINE = "#DFE6EF";
const r2 = (n: number) => Math.round(n * 100) / 100;

/** The offer the cart applies to this set on its own (inc/mixmatch.php): 15% off, unless the launch BOGO
 *  (cheaper vial of every pair free) saves more while it runs. Offers never stack. */
function setOffer(prices: number[]): { kind: "mm" | "bogo"; off: number } {
  const mm = r2(prices.reduce((a, p) => a + p, 0) * RATE);
  let bogo = 0;
  if (WP && SALE.active && Date.now() < Date.parse(SALE.endsAt) && SALE.bogo.kinds.includes("peptide")) {
    const u = [...prices].sort((a, b) => b - a);
    for (let i = 1; i < u.length; i += 2) bogo += u[i];
  }
  return mm > bogo + 0.004 ? { kind: "mm", off: mm } : { kind: "bogo", off: r2(bogo) };
}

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

/** A dollar amount that eases to its new value (no layout shift: tabular figures). */
function Money({ value, reduce }: { value: number; reduce: boolean }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => money(r2(v)));
  useEffect(() => {
    if (reduce) { mv.set(value); return; }
    const a = animate(mv, value, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

export function MixMatch() {
  const reduce = useSafeReduce();
  const { add } = useCart();
  const live = useLive();
  const [slots, setSlots] = useState<Slots>(EMPTY);
  const [undo, setUndo] = useState<Slots | null>(null);
  const [sheet, setSheet] = useState<number | null>(null);
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const [done, setDone] = useState(0); // bumps when the third compound lands: drives the completion sequence
  const [entered, setEntered] = useState(false);
  const [ready, setReady] = useState(false);
  const busy = useRef(false);
  const opener = useRef<HTMLElement | null>(null);

  // restore the tray (only compounds that are still valid and in stock); no animation for a restore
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
  const prices = filled.map((p) => live(find(p.id)!, p.sku).price);
  const subtotal = r2(prices.reduce((a, p) => a + p, 0));
  const offer = full ? setOffer(prices) : null;
  const savings = offer?.off ?? 0;

  // the completion sequence plays when the third compound is placed (not when a full tray is restored)
  const prevN = useRef<number | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (prevN.current !== null && n === 3 && prevN.current < 3 && !reduce) setDone((k) => k + 1);
    prevN.current = n;
  }, [n, ready, reduce]);

  const open = (i: number, el?: HTMLElement | null) => { if (state !== "idle") return; opener.current = el ?? null; setSheet(i); };
  const place = (i: number, c: Compound, sku: string) => {
    setSlots((s) => (s.some((x, j) => j !== i && x?.id === c.id) ? s : s.map((x, j) => (j === i ? { id: c.id, sku } : x))));
    setSheet(null);
  };
  const remove = (i: number) => { if (state === "idle") setSlots((s) => s.map((x, j) => (j === i ? null : x))); };
  const strength = (i: number, sku: string) => setSlots((s) => s.map((x, j) => (j === i && x ? { ...x, sku } : x)));
  const clear = () => { setUndo(slots); setSlots(EMPTY); };

  const addSet = async () => {
    if (!full || busy.current) return;
    busy.current = true;
    setState("adding");
    const ok = await add(filled.map((p) => p.sku), { set: setId() });
    if (!ok) { setState("idle"); busy.current = false; return; }
    setState("added");
    setTimeout(() => { setState("idle"); setSlots(EMPTY); busy.current = false; }, 1800);
  };

  const cta = state === "adding" ? "Adding to cart…" : state === "added" ? "Added to cart" : full ? "Add set to cart" : n === 0 ? "Choose 3 compounds" : n === 1 ? "Choose 2 more compounds" : "Choose 1 more compound";
  const mmOn = offer?.kind === "mm";

  return (
    <section id="mix" className="mx-auto mt-20 max-w-[760px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="v3-mix">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="v3-mix" className={h2} style={{ color: T.ink }}>Mix &amp; <span style={{ color: T.teal }}>Match</span></h2>
        <motion.span key={mmOn ? `on-${done}` : "off"} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold text-white" style={{ background: T.teal }}
          initial={false} animate={mmOn && !reduce ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: 0.45, delay: 0.35, ease: "easeOut" }}>
          {mmOn ? <><Icon d={I.check} size={13} sw={2.4} />15% unlocked</> : "Save 15%"}
        </motion.span>
      </div>
      <p className="mt-2 text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: T.muted }}>Choose three different compounds and save 15%.</p>

      {/* progress: three slim vertical bars beside the counter */}
      <div className="mt-5 flex min-h-11 items-center gap-3">
        <div className="flex items-end gap-[5px]" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="relative block h-[26px] w-[6px] overflow-hidden rounded-full" style={{ background: LINE }}>
              <motion.span className="absolute inset-0 block origin-bottom rounded-full" style={{ background: `linear-gradient(0deg, ${BLUE} 0%, ${BRIGHT} 65%, ${GLACIER} 100%)` }}
                initial={false} animate={{ scaleY: i < n ? 1 : 0 }} transition={reduce ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }} />
              {/* brightens once when this bar fills, and all three together when the set completes */}
              <motion.span key={`${i < n ? "f" : "e"}-${done}`} className="absolute inset-0 block rounded-full bg-white"
                initial={{ opacity: 0 }} animate={i < n && !reduce ? { opacity: [0, 0.55, 0] } : { opacity: 0 }} transition={{ duration: 0.5, delay: 0.22 }} />
            </span>
          ))}
        </div>
        <p className="relative h-6 flex-1 overflow-hidden text-[14.5px] font-semibold tabular-nums" style={{ color: T.ink }} aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={n} className="absolute inset-0 leading-6" initial={reduce ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { y: -10, opacity: 0 }} transition={{ duration: 0.22 }}>
              {n} of 3 selected
            </motion.span>
          </AnimatePresence>
        </p>
        {undo ? (
          <button onClick={() => { setSlots(undo); setUndo(null); }} className="h-11 rounded-full px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.teal }}>Undo</button>
        ) : n > 0 && state === "idle" && (
          <button onClick={clear} className="h-11 rounded-full px-3 text-[14px] font-semibold" style={{ color: T.teal }}>Clear tray</button>
        )}
      </div>

      {/* the tray */}
      <motion.div className="relative mt-3 overflow-hidden rounded-[30px] p-2.5 sm:rounded-[34px] sm:p-4"
        style={{ background: "#FFFFFF", boxShadow: state === "added" ? `inset 0 0 0 2px ${GLACIER}, 0 30px 60px -40px rgba(7,13,24,.4)` : "inset 0 0 0 1px rgba(7,13,24,.06), 0 30px 60px -40px rgba(7,13,24,.4)", transition: "box-shadow .3s" }}
        initial={reduce ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} onViewportEnter={() => setEntered(true)}>
        {entered && !reduce && <span aria-hidden className="mm-shine mm-shine-in pointer-events-none absolute inset-0 z-[3]" />}
        {done > 0 && full && <span key={done} aria-hidden className="mm-shine pointer-events-none absolute inset-0 z-[3]" />}
        <ol className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Your three-compound set">
          {slots.map((s, i) => (
            <Compartment key={i} i={i} pick={s} live={live} reduce={reduce} entered={entered} done={full ? done : 0}
              locked={state !== "idle"} onOpen={open} onRemove={remove} onStrength={strength} />
          ))}
        </ol>

        {/* breakdown */}
        <dl className="mt-4 grid gap-2 border-t px-2 pt-4 text-[14.5px]" style={{ borderColor: LINE }}>
          <div className="flex justify-between"><dt style={{ color: T.muted }}>Subtotal</dt><dd className="tabular-nums" style={{ color: T.muted }}><Money value={subtotal} reduce={reduce} /></dd></div>
          <div className="flex justify-between">
            <dt style={{ color: full ? BLUE : T.muted }}>{offer?.kind === "bogo" ? "Sale savings (BOGO)" : "Mix & Match savings"}</dt>
            <dd className="tabular-nums" style={{ color: full ? BLUE : T.muted }}>
              {full ? <motion.span key={`${offer!.kind}-${done}`} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: done ? 0.3 : 0 }}>−<Money value={savings} reduce={reduce} /></motion.span> : "—"}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t pt-2" style={{ borderColor: LINE }}>
            <dt className="font-semibold" style={{ color: T.ink }}>Set total</dt>
            <dd className="text-[22px] font-extrabold tabular-nums" style={{ color: "#000" }}><Money value={r2(subtotal - savings)} reduce={reduce} /></dd>
          </div>
        </dl>
        <p className="mt-2 flex min-h-[20px] items-start gap-1.5 px-2 text-[13px] font-semibold leading-snug" style={{ color: full ? BLUE : T.muted }} aria-live="polite">
          {full ? (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden className="mt-px shrink-0"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {offer!.kind === "mm" ? "15% unlocked on this set." : "Set complete. The sale's BOGO saves more on these three, so your cart applies BOGO instead of 15% (offers don't stack)."}
            </>
          ) : n === 0 ? "Choose 3 compounds to unlock 15% off." : `${3 - n} more to unlock 15% off.`}
        </p>
        <motion.button onClick={addSet} disabled={!full} aria-disabled={!full || state !== "idle"} data-state={state === "added" ? "ok" : undefined}
          className="zb mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-full text-[16px] font-bold"
          animate={state === "adding" && !reduce ? { scale: [1, 0.97, 1] } : { scale: 1 }} transition={{ duration: 0.25 }}>
          {full && (state === "added" ? (
            <span className="zb-tick grid"><Icon d={I.check} size={18} sw={2.4} /></span>
          ) : state === "adding" ? (
            <span className="zb-spin" />
          ) : (
            <span className="grid"><Icon d={I.bag} size={18} /></span>
          ))}
          {cta}
        </motion.button>
      </motion.div>
      <p className="mt-3 text-center text-[12.5px]" style={{ color: T.muted }}>Mix &amp; Match discounts cannot be combined with other product offers.{WP ? " During the sale your cart applies whichever discount is bigger, and confirms the final amount." : ""}</p>

      <Selector slot={sheet} slots={slots} live={live} onPick={place} onClose={() => { setSheet(null); setTimeout(() => opener.current?.focus({ preventScroll: true }), 40); }} />
    </section>
  );
}

/* ------------------------------------------------------------------ one compartment */

function Compartment({ i, pick, live, reduce, entered, done, locked, onOpen, onRemove, onStrength }: {
  i: number; pick: Pick | null; live: ReturnType<typeof useLive>; reduce: boolean; entered: boolean; done: number; locked: boolean;
  onOpen: (i: number, el?: HTMLElement | null) => void; onRemove: (i: number) => void; onStrength: (i: number, sku: string) => void;
}) {
  const c = pick ? find(pick.id)! : null;
  const info = c ? live(c, pick!.sku) : null;
  const ease = [0.22, 1, 0.36, 1] as const;
  const show = entered || reduce;
  return (
    <motion.li className="mm-slot relative h-[262px] min-w-0 rounded-[22px] sm:h-[330px] sm:rounded-[26px]" data-filled={c ? "" : undefined}
      initial={reduce ? false : { opacity: 0, y: 14 }} animate={show ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.3, delay: reduce ? 0 : 0.1 + i * 0.08, ease }}>
      {/* edge light: after a vial settles, and in sequence when the set completes */}
      <motion.span key={`${pick?.id ?? "e"}-${done}`} aria-hidden className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit]" style={{ boxShadow: `inset 0 0 0 2px ${BRIGHT}, 0 0 18px -4px rgba(37,99,235,.55)` }}
        initial={{ opacity: 0 }} animate={c && !reduce ? { opacity: [0, 1, 0] } : { opacity: 0 }} transition={{ duration: done ? 0.42 : 0.55, delay: done ? 0.12 + i * 0.12 : 0.5 }} />

      {/* empty: slot number, translucent upright vial, plus button and "Choose"; the whole compartment opens the picker */}
      <motion.button type="button" onClick={(e) => onOpen(i, e.currentTarget)} disabled={!!c || locked} aria-label={`Choose compound ${i + 1} of 3`} tabIndex={c ? -1 : 0} aria-hidden={c ? true : undefined}
        className="mm-empty absolute inset-0 z-[1] flex flex-col items-center rounded-[inherit] px-1 pb-4 pt-3 outline-none focus-visible:ring-2 focus-visible:ring-[#2357B5]"
        initial={false} animate={{ opacity: c ? 0 : 1 }} transition={{ duration: reduce ? 0 : c ? 0.15 : 0.25, delay: c || reduce ? 0 : 0.15 }} style={{ pointerEvents: c ? "none" : "auto" }}>
        <span className="text-[12px] font-bold tabular-nums tracking-[.08em]" style={{ color: "#5B6478" }}>{String(i + 1).padStart(2, "0")}</span>
        <motion.span aria-hidden className="mm-sil relative mt-2 block w-[42%] max-w-[66px] flex-1"
          initial={reduce ? false : { opacity: 0 }} animate={show ? { opacity: 1 } : undefined} transition={{ duration: 0.3, delay: reduce ? 0 : 0.2 + i * 0.08 }}>
          <VialSilhouette />
        </motion.span>
        <motion.span className="mm-plus mt-3 grid size-11 place-items-center rounded-full bg-white" style={{ color: BLUE, boxShadow: "0 6px 14px -8px rgba(7,13,24,.45), inset 0 0 0 1px rgba(7,13,24,.06)" }}
          initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={show ? { scale: 1, opacity: 1 } : undefined} transition={{ duration: 0.3, delay: reduce ? 0 : 0.28 + i * 0.08, ease }}>
          <span className="mm-plus-i grid"><Icon d={I.plus} size={18} sw={2.2} /></span>
        </motion.span>
        <span className="mt-1.5 text-[13px] font-semibold" style={{ color: T.ink }}>Choose</span>
      </motion.button>

      {/* filled: the vial drops into the molded slot and settles; lifts out when removed */}
      <AnimatePresence initial={false}>
        {c && info && (
          <motion.div key={c.id} className="absolute inset-0 z-[1] flex flex-col items-center px-1.5 pb-3 pt-2 sm:px-3"
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}>
            <div className="relative z-[2] flex w-full items-center justify-between">
              <motion.span className="grid size-6 place-items-center rounded-full text-white" style={{ background: BLUE }}
                initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25, delay: reduce ? 0 : 0.55 }} aria-hidden>
                <Icon d={I.check} size={12} sw={2.8} />
              </motion.span>
              <span className="flex">
                <button onClick={(e) => onOpen(i, e.currentTarget)} disabled={locked} aria-label={`Replace ${c.name}`} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-[#EFF5FD] focus-visible:ring-2 focus-visible:ring-[#2357B5]" style={{ color: BLUE }}><Icon d={SWAP} size={15} /></button>
                <button onClick={() => onRemove(i)} disabled={locked} aria-label={`Remove ${c.name}`} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-[#EFF5FD] focus-visible:ring-2 focus-visible:ring-[#2357B5]" style={{ color: T.muted }}><Icon d={I.x} size={15} /></button>
              </span>
            </div>
            <div className="pointer-events-none relative mt-0.5 w-full flex-1">
              {/* contact shadow under the vial, stronger as it settles */}
              <motion.span aria-hidden className="absolute bottom-[1%] left-[21%] h-[8%] w-[58%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(7,13,24,.34), transparent)" }}
                initial={reduce ? false : { opacity: 0, scaleX: 0.6 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ duration: 0.4, delay: reduce ? 0 : 0.3 }} />
              <motion.div className="absolute inset-0"
                initial={reduce ? false : { y: "-42%", rotate: 7, opacity: 0 }}
                animate={reduce ? { y: "0%", rotate: 0, opacity: 1 } : { y: ["-42%", "2%", "0%"], rotate: [7, -0.6, 0], opacity: [0, 1, 1] }}
                exit={reduce ? undefined : { y: "-30%", opacity: 0, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
                transition={reduce ? { duration: 0 } : { duration: 0.55, times: [0, 0.8, 1], ease: [0.3, 0, 0.25, 1], delay: 0.12 }}>
                <AnimatePresence initial={false}>
                  <motion.div key={info.v.sku} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <VialImg src={info.v.image} alt={`${c.name} ${info.v.strength} vial`} sizes="(min-width: 640px) 120px, 22vw" className="absolute bottom-[1%] left-1/2 pointer-events-none h-[106%] w-auto max-w-none sm:h-[100%] -translate-x-1/2 object-contain drop-shadow-[0_6px_5px_rgba(7,13,24,.22)]" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
            <p className="mt-1.5 line-clamp-2 w-full break-words text-center text-[13px] font-bold leading-tight sm:text-[15px]" style={{ color: T.ink }}>{c.name}</p>
            {c.variants.length > 1 ? (
              <div className="relative mt-1 w-full max-w-[120px]">
                <label htmlFor={`mm-s-${i}`} className="sr-only">{c.name} strength</label>
                <select id={`mm-s-${i}`} value={info.v.sku} onChange={(e) => onStrength(i, e.target.value)} disabled={locked}
                  className="h-8 w-full appearance-none rounded-full bg-white pl-1 pr-4 text-center text-[16px] font-semibold max-[359px]:tracking-[-0.02em] sm:pl-2 sm:pr-5 ring-1 ring-[rgba(7,13,24,.1)] sm:text-[13px]" style={{ color: T.ink }}>
                  {c.variants.map((x) => <option key={x.sku} value={x.sku} disabled={!live(c, x.sku).stock}>{x.strength}</option>)}
                </select>
                <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 rotate-90 sm:right-2" style={{ color: T.ink }}><Icon d={I.chev} size={10} /></span>
              </div>
            ) : <p className="mt-1 flex h-8 items-center text-[13px]" style={{ color: T.muted }}>{info.v.strength}</p>}
            <p key={info.v.sku} className="v3-xfade mt-1 text-[14.5px] font-bold tabular-nums" style={{ color: T.ink }}>{money(info.price)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

/** Upright vial outline for an empty compartment: cap, crimp, shoulder, body. */
function VialSilhouette() {
  return (
    <svg viewBox="0 0 64 120" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet">
      <rect x="15" y="4" width="34" height="16" rx="5" fill="rgba(35,87,181,.13)" />
      <rect x="18" y="20" width="28" height="9" rx="2" fill="rgba(7,13,24,.07)" />
      <path d="M20 29h24v6c0 3 9 5 9 12v62a7 7 0 0 1-7 7H18a7 7 0 0 1-7-7V47c0-7 9-9 9-12z" fill="rgba(7,13,24,.05)" stroke="rgba(7,13,24,.08)" strokeWidth="1.2" />
      <rect x="15" y="58" width="34" height="34" rx="3" fill="rgba(255,255,255,.55)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ picker */

/** Compound picker: bottom sheet on phones, modal on desktop. Pick a compound and strength, then confirm. */
function Selector({ slot, slots, live, onPick, onClose }: { slot: number | null; slots: Slots; live: ReturnType<typeof useLive>; onPick: (i: number, c: Compound, sku: string) => void; onClose: () => void }) {
  const reduce = useSafeReduce();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<{ id: string; sku: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const open = slot !== null;
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && box.current) { // keep focus inside the dialog
        const f = Array.from(box.current.querySelectorAll<HTMLElement>("button:not(:disabled),input")).filter((x) => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", k);
    setTimeout(() => box.current?.querySelector<HTMLElement>("input")?.focus({ preventScroll: true }), 60);
    return () => { document.removeEventListener("keydown", k); unlock(); setQ(""); setSel(null); };
  }, [open, onClose]);
  const taken = useMemo(() => new Set(slots.map((s, i) => (s && i !== slot ? s.id : "")).filter(Boolean)), [slots, slot]);
  const current = slot !== null ? slots[slot]?.id : undefined;
  const s = q.trim().toLowerCase();
  const list = POOL.filter((c) => !s || c.name.toLowerCase().includes(s) || c.id.includes(s));
  const chosen = sel ? find(sel.id) : null;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[125] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 touch-none bg-[#0A0A0A]/35 backdrop-blur-[6px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div ref={box} role="dialog" aria-modal="true" aria-label={`Choose compound ${slot! + 1} of 3`}
            className="relative flex h-[82dvh] w-full flex-col overflow-hidden rounded-t-[30px] bg-[#F6F9FE] sm:h-auto sm:max-h-[min(740px,88dvh)] sm:max-w-[640px] sm:rounded-[30px]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
            <div className="shrink-0 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
              <span className="mx-auto mb-2 block h-1.5 w-10 rounded-full bg-[rgba(7,13,24,.15)] sm:hidden" aria-hidden />
              <div className="flex items-center justify-between gap-3">
                <p className="text-[18px] font-bold" style={{ color: T.ink }}>Choose compound {slot! + 1} of 3</p>
                <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
              </div>
              <div className="relative mt-3">
                <label htmlFor="mm-q" className="sr-only">Search compounds</label>
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={17} /></span>
                <input id="mm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search compounds" className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[16px] outline-none ring-1 ring-[rgba(7,13,24,.08)] focus:ring-2 focus:ring-[#2357B5]" style={{ color: T.ink }} />
              </div>
            </div>
            <ul className="grid flex-1 touch-pan-y grid-cols-2 content-start gap-2.5 overflow-y-auto overscroll-contain px-4 pb-4 sm:grid-cols-3 sm:px-6">
              {list.map((c) => {
                const inTray = taken.has(c.id);
                const stock = c.variants.some((v) => live(c, v.sku).stock);
                const from = Math.min(...c.variants.map((v) => live(c, v.sku).price));
                const off = inTray || !stock;
                const on = sel?.id === c.id;
                return (
                  <li key={c.id}>
                    <button disabled={off} aria-pressed={on}
                      onClick={() => setSel({ id: c.id, sku: (c.variants.find((v) => live(c, v.sku).stock) ?? c.variants[0]).sku })}
                      className="flex h-full w-full flex-col items-center rounded-[22px] bg-white p-3 text-center transition-[transform,box-shadow] active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-55"
                      style={{ boxShadow: on ? `inset 0 0 0 2px ${BLUE}, 0 10px 24px -18px rgba(35,87,181,.7)` : "0 10px 24px -20px rgba(7,13,24,.6)" }}>
                      <span className="relative grid h-[92px] w-full place-items-center rounded-[16px]" style={{ background: "linear-gradient(180deg,#E8EFFC,#D4E2FE)" }}>
                        <VialImg src={c.variants[0].image} alt="" sizes="70px" className="h-[80px] w-auto drop-shadow-[0_6px_6px_rgba(7,13,24,.22)]" />
                        {on && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-white" style={{ background: BLUE }} aria-hidden><Icon d={I.check} size={12} sw={2.8} /></span>}
                      </span>
                      <span className="mt-2 text-[14.5px] font-bold leading-tight" style={{ color: T.ink }}>{c.name}</span>
                      <span className="mt-0.5 text-[12.5px]" style={{ color: T.muted }}>{c.variants.map((v) => v.strength).join(" · ")}</span>
                      <span className="mt-1 text-[13.5px] font-semibold tabular-nums" style={{ color: inTray || c.id === current ? T.teal : stock ? T.ink : T.muted }}>{inTray ? "In your tray" : !stock ? "Sold out" : c.id === current ? "In this slot" : `${c.variants.length > 1 ? "from " : ""}${money(from)}`}</span>
                    </button>
                  </li>
                );
              })}
              {!list.length && <li className="col-span-full py-10 text-center text-[14.5px]" style={{ color: T.muted }}>No compounds match “{q.trim()}”.</li>}
            </ul>
            {/* strength and confirmation */}
            <div className="shrink-0 border-t bg-white px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-5" style={{ borderColor: LINE }}>
              {chosen && chosen.variants.length > 1 && (
                <div className="mb-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label={`${chosen.name} strength`}>
                  {chosen.variants.map((v) => {
                    const ok = live(chosen, v.sku).stock, on = sel!.sku === v.sku;
                    return (
                      <button key={v.sku} role="radio" aria-checked={on} disabled={!ok} onClick={() => setSel({ id: chosen.id, sku: v.sku })}
                        className="h-10 rounded-full px-4 text-[14px] font-semibold disabled:opacity-45" style={on ? { background: T.ink, color: "#fff" } : { background: "#F6F9FE", color: T.ink, boxShadow: `inset 0 0 0 1px ${LINE}` }}>
                        {v.strength} · {money(live(chosen, v.sku).price)}
                      </button>
                    );
                  })}
                </div>
              )}
              <button disabled={!chosen} onClick={() => chosen && onPick(slot!, chosen, sel!.sku)} className="zb flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-4 text-[16px] font-bold">
                {chosen ? <>Place {chosen.name}{chosen.variants.length > 1 ? ` ${chosen.variants.find((v) => v.sku === sel!.sku)?.strength}` : ""} in slot {slot! + 1}</> : "Select a compound"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
