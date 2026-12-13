"use client";

// Mix & Match: a moulded tray with three cavities. Vials lie flat in it (a different object from the
// upright category rack). In-stock peptides only; lab supplies and sold-out compounds are left out.
// Standard prices; the cart applies the sale (BOGO on matching vials, the gift at $200).

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { CATALOG, SALE, money, type Compound } from "./config";
import { WP } from "./site";
import { useCart } from "./cart";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, T, VialImg, h2 } from "./ui";

type Pick = { id: string; sku: string };
const POOL = CATALOG.filter((c) => c.kind === "peptide" && c.inStock);
// Starting set so the tray shows what it does; any slot can be cleared or changed.
const START: Pick[] = [{ id: "bpc-157", sku: "bpc-157-10mg" }, { id: "tb-500", sku: "tb-500-10mg" }, { id: "ghk-cu", sku: "ghk-cu-50mg" }];
const find = (id: string) => POOL.find((c) => c.id === id) as Compound;

export function MixMatch() {
  const reduce = useSafeReduce();
  const { add } = useCart();
  const [slots, setSlots] = useState<(Pick | null)[]>(START);
  const filled = slots.filter(Boolean) as Pick[];
  const full = filled.length === 3;
  const total = filled.reduce((a, p) => a + (find(p.id).variants.find((v) => v.sku === p.sku)?.price ?? 0), 0);

  const put = (c: Compound) => {
    const i = slots.indexOf(null);
    if (i < 0) return;
    setSlots((s) => s.map((x, j) => (j === i ? { id: c.id, sku: c.variants[0].sku } : x)));
  };
  const remove = (i: number) => setSlots((s) => s.map((x, j) => (j === i ? null : x)));
  const strength = (i: number, sku: string) => setSlots((s) => s.map((x, j) => (j === i && x ? { ...x, sku } : x)));

  return (
    <section id="mix" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="v3-mix">
      {/* phones: intro, picker row, tray (you see each vial land). Desktop: intro + tray left, picker right. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-0">
        <div className="lg:col-start-1 lg:row-start-1">
          <h2 id="v3-mix" className={h2} style={{ color: T.ink }}>Mix &amp; Match</h2>
          <p className="mt-3 max-w-[440px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: T.muted }}>Fill the tray with any three compounds and add them in one go. Standard prices; sale savings are applied in your cart.</p>
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          {/* the tray */}
          <div className="relative rounded-[30px] lg:mt-6 p-3 sm:p-4" style={{ background: "linear-gradient(150deg,#E9F1F0 0%,#D5E4E2 55%,#C9DCD9 100%)", boxShadow: "inset 0 2px 0 rgba(255,255,255,.9), inset 0 -3px 0 rgba(11,42,44,.06), 0 30px 50px -34px rgba(11,42,44,.55)" }}>
            <ol className="grid gap-2.5 sm:gap-3" aria-label="Your three-compound set">
              {slots.map((s, i) => {
                const c = s ? find(s.id) : null;
                const v = c?.variants.find((x) => x.sku === s!.sku);
                return (
                  <li key={i} className="relative grid grid-cols-[1fr_auto] items-center gap-3 rounded-[22px] py-2 pl-2 pr-3 sm:pr-4" style={{ background: "linear-gradient(180deg,#D3E2DF 0%,#E3EEEC 100%)", boxShadow: "inset 0 6px 12px -6px rgba(11,42,44,.32), inset 0 -1px 0 rgba(255,255,255,.8)" }}>
                    {/* cavity */}
                    <div className="relative aspect-[2.5/1] w-full max-w-[230px] overflow-visible rounded-full" style={{ background: "radial-gradient(90% 120% at 50% 35%, #C2D6D2 0%, #D8E6E3 70%)", boxShadow: "inset 0 8px 14px -6px rgba(11,42,44,.38), inset 0 -2px 3px rgba(255,255,255,.7)" }}>
                      <AnimatePresence>
                        {c && v && (
                          <motion.div key={v.sku} className="absolute inset-0" initial={reduce ? false : { opacity: 0, scale: 1.14, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 1.08, y: -8, transition: { duration: 0.18 } }} transition={{ duration: 0.38, ease: [0.22, 0.8, 0.24, 1] }}>
                            <VialImg src={v.image} alt={`${c.name} ${v.strength}`} sizes="230px" className="absolute left-1/2 top-1/2 h-auto w-[43%] drop-shadow-[0_6px_6px_rgba(11,42,44,.25)]" style={{ transform: "translate(-50%,-50%) rotate(-90deg)" }} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                      {!c && <span className="absolute inset-0 grid place-items-center text-[12.5px] font-semibold" style={{ color: "rgba(11,42,44,.42)" }}>Slot {i + 1}</span>}
                    </div>
                    <div className="min-w-0 text-right">
                      {c && v ? (
                        <>
                          <p className="truncate text-[14px] font-bold leading-tight sm:text-[15px]" style={{ color: T.ink }}>{c.name}</p>
                          {c.variants.length > 1 ? (
                            <div className="mt-1 flex flex-wrap justify-end gap-1" role="group" aria-label={`${c.name} strength`}>
                              {c.variants.map((x) => (
                                <button key={x.sku} onClick={() => strength(i, x.sku)} aria-pressed={x.sku === v.sku} className="h-8 min-w-11 rounded-full px-2.5 text-[12px] font-semibold transition-colors" style={x.sku === v.sku ? { background: T.ink, color: "#fff" } : { background: "rgba(255,255,255,.7)", color: T.ink }}>{x.strength}</button>
                              ))}
                            </div>
                          ) : <p className="text-[12.5px]" style={{ color: T.muted }}>{v.strength}</p>}
                          <div className="mt-1 flex items-center justify-end gap-2">
                            <span className="text-[14px] font-bold tabular-nums" style={{ color: T.ink }}>{money(v.price)}</span>
                            <button onClick={() => remove(i)} aria-label={`Remove ${c.name} from slot ${i + 1}`} className="-mr-2 grid size-9 place-items-center rounded-full transition-colors hover:bg-white/70" style={{ color: T.muted }}><Icon d={I.x} size={14} /></button>
                          </div>
                        </>
                      ) : <p className="text-[12.5px]" style={{ color: T.muted }}>Choose a compound</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-3 flex items-center justify-between gap-3 px-2 pb-1">
              <p className="text-[14px]" style={{ color: T.ink }}>
                <span style={{ color: T.muted }}>Set total </span><b className="text-[18px] tabular-nums">{money(total)}</b>
              </p>
              <button
                disabled={!full}
                onClick={() => { add(filled.map((p) => p.sku)); setSlots([null, null, null]); }}
                className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[14.5px] font-bold text-white transition-[transform,opacity] active:scale-[.97] disabled:opacity-40"
                style={{ background: T.ink }}
              >
                <Icon d={I.bag} size={16} /> Add set to cart
              </button>
            </div>
          </div>
          {SALE.active && <p className="mt-3 px-1 text-[13px]" style={{ color: T.muted }}>{WP ? "BOGO applies in your cart: the cheaper vial of every pair is free." : "Two of the same compound and strength? BOGO makes the second one free in your cart."}</p>}
        </div>

        {/* compound picker */}
        <div className="row-start-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-2">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <p className="text-[15px] font-bold" style={{ color: T.ink }}>{full ? "Tray full. Remove one to swap." : `Choose ${3 - filled.length} more`}</p>
            {filled.length > 0 && <button onClick={() => setSlots([null, null, null])} className="h-11 rounded-full px-4 text-[13.5px] font-semibold underline-offset-4 hover:underline" style={{ color: T.teal }}>Clear tray</button>}
          </div>
          <ul className="-mx-4 mt-1 flex snap-x gap-2 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
            {POOL.map((c) => (
              <li key={c.id} className="w-[158px] shrink-0 snap-start lg:w-auto">
                <button onClick={() => put(c)} disabled={full} className="flex h-full min-h-[64px] w-full items-center gap-2.5 rounded-2xl bg-white py-2 pl-2 pr-3 text-left transition-[transform,box-shadow,opacity] active:scale-[.97] disabled:opacity-50 [@media(hover:hover)]:hover:shadow-md" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.08)" }} aria-label={`Add ${c.name} to the tray`}>
                  <span className="grid h-12 w-8 shrink-0 place-items-center rounded-xl" style={{ background: T.mist }}><VialImg src={c.variants[0].image} alt="" sizes="40px" className="h-11 w-auto" /></span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold leading-tight" style={{ color: T.ink }}>{c.name}</span>
                    <span className="block text-[12px]" style={{ color: T.muted }}>from {money(c.variants[0].price)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
