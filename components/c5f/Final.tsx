"use client";

// Concept 5 Final · the homepage for launch review.
// Built from Concept 5 Refined (components/c5r), which stays unchanged. Changes in this round:
// real product photography and the official logo, a touch-tuned three-slot rack, featured products
// with strength options and no benefit tags, the live sale (BOGO + free GHK-Cu), the pouch sequence
// with a dispatch card, real lot reports, Mix & Match, one FAQ, and the newsletter inside the footer.
// Every business fact comes from ./config.ts.

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { memo, useDeferredValue, useEffect, useRef, useState } from "react";
import { BRAND, CATALOG, FAQ, LAB, LINKS, SALE, SHIPPING, byCompound, money, type Compound } from "./config";
import { CartDrawer, CartProvider, useCart } from "./cart";
import { MixMatch } from "./MixMatch";
import { Pouch } from "./Pouch";
import { Rack, inCat, type Cat } from "./Rack";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, Logo, T, VialImg, h2 } from "./ui";

const EASE = [0.16, 1, 0.3, 1] as const;

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useSafeReduce();
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={reduce ? { duration: 0 } : { duration: 0.8, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ announcement + nav */

function PromoBar() {
  return (
    <div className="relative z-30 text-white" style={{ background: T.deep }}>
      <a href="#offers" className="mx-auto flex max-w-[1320px] items-center justify-center gap-3 px-4 py-2.5 text-center text-[13px]">
        {SALE.active ? (
          <>
            <span className="hidden rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:inline" style={{ background: T.aqua, color: T.deep }}>Sale</span>
            <span className="font-semibold">BOGO on every peptide <span className="hidden min-[400px]:inline">+ free GHK-Cu on orders ${SALE.gift.threshold}+</span></span>
            <span className="hidden text-white/65 md:inline">Ends {SALE.endsLabel}</span>
          </>
        ) : (
          <span className="font-semibold">Free shipping on orders ${SHIPPING.freeOver}+</span>
        )}
      </a>
    </div>
  );
}

const NAV: [string, string][] = [["Shop", LINKS.shop], ["Lab Results", LINKS.labResults], ["Mix & Match", "#mix"], ["Membership", LINKS.membership], ["FAQ", "#faq"]];

function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-3 z-40 mx-auto mt-4 max-w-[1320px] px-3 sm:px-4">
      <nav aria-label="Main" className="flex items-center justify-between gap-3 rounded-full border border-white/70 bg-white/80 py-2 pl-5 pr-2 shadow-[0_10px_40px_-12px_rgba(11,42,44,.18)] backdrop-blur-xl">
        <a href="#" className="flex h-11 shrink-0 items-center" aria-label="Zythex Labs home"><Logo className="h-[22px] w-auto sm:h-[26px]" /></a>
        <ul className="hidden items-center gap-1 rounded-full p-1 lg:flex" style={{ background: "rgba(11,42,44,.05)" }}>
          {NAV.map(([l, h]) => (
            <li key={l}><a href={h} className="block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors hover:bg-white" style={{ color: T.ink }}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <a href={LINKS.account} className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-white sm:grid" aria-label="My account" style={{ color: T.ink }}><Icon d={I.user} size={19} /></a>
          <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[14px] font-semibold text-white transition-transform active:scale-[.97]" style={{ background: T.ink }} aria-label={`Open cart, ${count} items`}>
            <Icon d={I.bag} size={16} />
            <span className="hidden min-[360px]:inline">Cart</span>
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="grid h-7 min-w-7 place-items-center rounded-full px-1 text-[12px] font-bold tabular-nums" style={{ background: T.aqua, color: T.ink }}>{count}</motion.span>
          </button>
          <button className="grid size-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menu" style={{ color: T.ink }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><motion.path initial={false} animate={{ d: menu ? "M4 4l12 12M16 4L4 16" : "M3 7h14M3 13h14" }} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: EASE }} className="mt-2 grid gap-1 rounded-3xl bg-white/95 p-2 shadow-xl backdrop-blur lg:hidden">
            {[...NAV, ["My account", LINKS.account] as [string, string]].map(([l, h]) => <li key={l}><a href={h} onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-3.5 text-[16px] font-semibold active:bg-[#EEF6F5]" style={{ color: T.ink }}>{l}</a></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ hero */

function Dial() {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  const r = (v: number) => Math.round(v * 100) / 100;
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
      <g className="spin-slow" style={{ transformOrigin: "200px 200px", animationDuration: "140s" }}>
        <circle cx="200" cy="200" r="192" fill="none" stroke={T.ink} strokeOpacity="0.1" />
        {ticks.map((i) => {
          const long = i % 6 === 0, a = (i * 5 * Math.PI) / 180, r2 = long ? 178 : 185;
          return <line key={i} x1={r(200 + 192 * Math.cos(a))} y1={r(200 + 192 * Math.sin(a))} x2={r(200 + r2 * Math.cos(a))} y2={r(200 + r2 * Math.sin(a))} stroke={T.ink} strokeOpacity={long ? 0.32 : 0.14} strokeWidth={long ? 1.4 : 1} />;
        })}
      </g>
      <g className="spin-slow" style={{ transformOrigin: "200px 200px", animationDuration: "26s", animationDirection: "reverse" }}>
        <circle cx="200" cy="200" r="170" fill="none" stroke={T.teal} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" strokeDasharray="70 999" />
        <circle cx="370" cy="200" r="4" fill={T.teal} />
      </g>
    </svg>
  );
}

function Hero() {
  const reduce = useSafeReduce();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const back = { x: useTransform(sx, (v) => v * -10), y: useTransform(sy, (v) => v * -8) };
  const mid = { x: useTransform(sx, (v) => v * 14), y: useTransform(sy, (v) => v * 10) };
  const front = { x: useTransform(sx, (v) => v * 22), y: useTransform(sy, (v) => v * 14) };
  const gx = useMotionValue(70), gy = useMotionValue(30);
  const spot = useMotionTemplate`radial-gradient(620px circle at ${useSpring(gx, { stiffness: 80, damping: 20 })}% ${useSpring(gy, { stiffness: 80, damping: 20 })}%, rgba(255,255,255,.75), transparent 55%)`;
  const ghk = byCompound("ghk-cu"), bpc = byCompound("bpc-157"), r3 = byCompound("zl-r3");
  const trio = [
    { c: r3, s: back, w: "w-[30%]", cls: "-mr-[7%] -translate-y-[7%]", d: 0.45 },
    { c: bpc, s: front, w: "w-[38%]", cls: "relative z-10", d: 0.25 },
    { c: ghk, s: mid, w: "w-[30%]", cls: "-ml-[7%] -translate-y-[3%]", d: 0.35 },
  ];

  return (
    <section
      className="relative mx-auto mt-5 max-w-[1320px] px-3 sm:px-4"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - b.left) / b.width - 0.5); my.set((e.clientY - b.top) / b.height - 0.5);
        gx.set(((e.clientX - b.left) / b.width) * 100); gy.set(((e.clientY - b.top) / b.height) * 100);
      }}
      aria-labelledby="c5f-hero"
    >
      <div className="relative overflow-hidden rounded-[32px] px-5 pb-8 pt-5 sm:rounded-[36px] sm:px-12 sm:pt-12 lg:px-16 lg:pb-16 lg:pt-16" style={{ background: "linear-gradient(160deg,#F7FBFB 0%,#E4F3F1 55%,#D3ECE8 100%)", boxShadow: "inset 0 1px 0 #fff, 0 30px 80px -40px rgba(11,42,44,.35)" }}>
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spot }} aria-hidden />
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full opacity-70 blur-3xl" style={{ background: "radial-gradient(circle, #A6E3DA 0%, transparent 65%)" }} aria-hidden />
        <div className="pointer-events-none absolute -bottom-52 left-10 size-[520px] rounded-full opacity-45 blur-3xl" style={{ background: "radial-gradient(circle, #FFE1C6 0%, transparent 65%)" }} aria-hidden />

        <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-12 [&>*]:min-w-0">
          <div>
            {SALE.active && (
              <motion.a href="#offers" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE }} className="hidden max-w-full items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-semibold shadow-sm transition-shadow hover:shadow-md sm:inline-flex" style={{ color: T.ink }}>
                <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: T.teal }}>Sale</span>
                <span className="truncate">Buy one, get one free on every peptide</span>
              </motion.a>
            )}
            <h1 id="c5f-hero" className="text-[clamp(28px,9.4vw,46px)] font-extrabold leading-[0.98] tracking-[-0.045em] sm:mt-6 sm:text-[60px] lg:text-[50px] xl:text-[64px]" style={{ color: T.ink }}>
              {["Research peptides,", "made for the", "modern lab."].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span className="block whitespace-nowrap" initial={{ y: "105%" }} animate={{ y: 0 }} transition={reduce ? { duration: 0 } : { duration: 1, delay: 0.1 + i * 0.09, ease: EASE }} style={i === 2 ? { color: T.teal } : undefined}>{line}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? { duration: 0 } : { delay: 0.5, duration: 0.8 }} className="mt-3.5 max-w-[470px] text-[15.5px] leading-relaxed sm:mt-6 sm:text-[17px]" style={{ color: T.muted }}>
              Lyophilised research compounds with a published lab report for every lot. Same-day dispatch before 2 PM CT. For laboratory research use only.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { delay: 0.6, duration: 0.8, ease: EASE }} className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
              <a href="#featured" className="group inline-flex h-14 items-center gap-3 rounded-full pl-7 pr-2 text-[15px] font-bold text-white" style={{ background: T.ink }}>
                Shop compounds
                <span className="grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-45deg]" style={{ background: T.aqua, color: T.ink }}><Icon d={I.arrow} size={15} /></span>
              </a>
              <a href="#certificates" className="hidden h-14 items-center rounded-full border bg-white/60 px-6 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white min-[400px]:inline-flex" style={{ color: T.ink, borderColor: "rgba(11,42,44,.12)" }}>Lab results</a>
            </motion.div>
            <ul className="mt-8 hidden max-w-[540px] grid-cols-3 gap-4 border-t pt-6 sm:grid" style={{ borderColor: "rgba(11,42,44,.1)" }}>
              {[[I.doc, "Lab report for every lot"], [I.truck, "Ships same day before 2 PM CT"], [I.tag, `Free shipping over $${SHIPPING.freeOver}`]].map(([d, t]) => (
                <li key={t} className="flex items-start gap-2.5 text-[13px] font-semibold leading-snug" style={{ color: T.ink }}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white shadow-sm" style={{ color: T.teal }}><Icon d={d} size={16} /></span>{t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative order-first mx-auto aspect-[1/0.86] w-full max-w-[330px] sm:aspect-square sm:max-w-[540px] lg:order-none">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? { duration: 0 } : { duration: 1.3, ease: EASE }} className="absolute inset-[4%] sm:inset-[6%]">
              <Dial />
              <motion.div style={back} className="absolute inset-[11%] rounded-full">
                <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #F2FFFC 0%, #BDEBE3 38%, #7CCFC3 80%, #5DBDB0 100%)", boxShadow: "inset -20px -30px 60px rgba(14,127,122,.35), inset 20px 20px 50px rgba(255,255,255,.8), 0 40px 80px -30px rgba(14,127,122,.55)" }} />
              </motion.div>
            </motion.div>
            <div className="absolute inset-x-[16%] bottom-[11%] h-[7%] rounded-[50%] bg-[#0A3D3E]/25 blur-xl" aria-hidden />
            <div className="absolute inset-0 flex items-end justify-center pb-[12%]">
              {trio.map(({ c, s, w, cls, d }) => (
                <motion.div key={c.id} style={s} className={`${w} ${cls}`}>
                  <motion.div initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { duration: 1.1, delay: d, ease: EASE }}>
                    <VialImg src={c.variants[0].image} alt={`${c.name} ${c.variants[0].strength} vial`} eager sizes="(min-width: 640px) 210px, 40vw" className="h-auto w-full drop-shadow-[0_22px_20px_rgba(11,42,44,.25)]" />
                  </motion.div>
                </motion.div>
              ))}
            </div>
            {SALE.active && (
              <motion.div style={front} className="absolute -left-8 top-[1%] z-20 hidden sm:block xl:-left-12">
                <motion.a href="#offers" initial={{ rotate: -8, y: -30, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 14, delay: 0.7 }} className="block w-[112px] origin-top-left rounded-[16px] bg-white px-3 pb-2.5 pt-2 shadow-[0_24px_50px_-18px_rgba(11,42,44,.45)] max-[359px]:scale-[.84] sm:w-[160px] sm:rounded-[22px] sm:px-4 sm:pb-4 sm:pt-3.5" style={{ color: T.ink }}>
                  <p className="text-[11px] font-bold sm:text-[12.5px]" style={{ color: T.teal }}>On every peptide</p>
                  <p className="mt-0.5 text-[30px] font-extrabold leading-none tracking-[-0.05em] sm:text-[46px]">BOGO</p>
                  <p className="mt-2 border-t border-dashed pt-2 text-[10.5px] font-medium leading-snug sm:text-[11.5px]" style={{ borderColor: "rgba(11,42,44,.2)", color: T.muted }}>Same compound and strength</p>
                </motion.a>
              </motion.div>
            )}
            <motion.div style={mid} className="absolute -bottom-[2%] right-0 z-20 sm:bottom-[3%]"><HeroAdd c={bpc} /></motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroAdd({ c }: { c: Compound }) {
  const { add } = useCart();
  const v = c.variants[0];
  return (
    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1, duration: 0.8, ease: EASE }} onClick={() => add(v.sku)} className="flex items-center gap-2 rounded-full bg-white/90 py-1.5 pl-1.5 pr-3.5 text-left shadow-[0_20px_50px_-18px_rgba(11,42,44,.35)] backdrop-blur transition-transform active:scale-[.97] sm:gap-3 sm:py-2 sm:pl-2" aria-label={`Add ${c.name} ${v.strength} to cart`}>
      <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: T.ink }}><Icon d={I.plus} size={15} /></span>
      <span>
        <span className="block text-[12.5px] font-bold sm:text-[13px]" style={{ color: T.ink }}>{c.name} {v.strength}</span>
        <span className="block text-[11.5px] sm:text-[12px]" style={{ color: T.muted }}>{money(v.price)} · add to cart</span>
      </span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ featured products */

const Card = memo(function Card({ c }: { c: Compound }) {
  const { add } = useCart();
  const [sku, setSku] = useState(c.variants[0].sku);
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1400); return () => clearTimeout(t); }, [done]);
  const v = c.variants.find((x) => x.sku === sku)!;
  return (
    <article className="group flex w-[236px] shrink-0 snap-start flex-col sm:w-[272px]">
      <div className="relative grid aspect-[1/1.1] place-items-center overflow-hidden rounded-[22px] sm:rounded-[26px]" style={{ background: "linear-gradient(180deg,#EAF6F4 0%,#CCE9E3 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 18px 40px -30px rgba(11,42,44,.5)" }}>
        <div className="pointer-events-none absolute left-1/2 top-[14%] size-[70%] -translate-x-1/2 rounded-full opacity-70 blur-2xl" style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />
        {!c.inStock && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11.5px] font-bold" style={{ color: T.ink }}>Sold out</span>}
        <div className="pointer-events-none absolute bottom-[8%] left-1/2 h-[7%] w-[44%] -translate-x-1/2 rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.3), transparent)" }} />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={v.sku} className="relative w-[50%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] [@media(hover:hover)]:group-hover:-translate-y-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <VialImg src={v.image} alt={`${c.name} ${v.strength} vial`} sizes="(min-width: 640px) 140px, 120px" className={`h-auto w-full ${c.inStock ? "" : "opacity-60 grayscale-[.3]"}`} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 sm:pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[15.5px] font-bold leading-snug sm:text-[17px]" style={{ color: T.ink }}>{c.name}</h3>
          <span className="shrink-0 text-[15px] font-bold tabular-nums" style={{ color: T.ink }}>{money(v.price)}</span>
        </div>
        {c.variants.length > 1 ? (
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`${c.name} strength`}>
            {c.variants.map((x) => (
              <button key={x.sku} onClick={() => setSku(x.sku)} aria-pressed={x.sku === sku} className="h-8 rounded-full px-3 text-[12.5px] font-semibold transition-colors" style={x.sku === sku ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1px rgba(11,42,44,.14)" }}>{x.strength}</button>
            ))}
          </div>
        ) : <p className="mt-2 flex h-8 items-center text-[13px]" style={{ color: T.muted }}>{v.strength}</p>}
        <div className="min-h-3 flex-1" />
        <button
          disabled={!c.inStock}
          onClick={() => { add(v.sku); setDone(true); }}
          className="relative mt-1 flex h-11 w-full items-center justify-center overflow-hidden rounded-full text-[13.5px] font-bold transition-[transform,background-color] duration-200 active:scale-[.97] disabled:cursor-not-allowed"
          style={!c.inStock ? { background: "#E3ECEA", color: T.muted } : { background: done ? T.teal : T.ink, color: "#fff" }}
          aria-label={c.inStock ? `Add ${c.name} ${v.strength} to cart` : `${c.name} is sold out`}
        >
          {!c.inStock ? "Sold out" : done ? <span className="flex items-center gap-1.5"><Icon d={I.check} size={16} /> Added</span> : "Add to cart"}
        </button>
      </div>
    </article>
  );
});

const FEATURED = ["zl-r3", "bpc-157", "ghk-cu", "tb-500", "zl-t2", "glow", "cjc-ipa", "mots-c", "zl-tsm", "semax", "igf-1-lr3", "cjc-dac", "zl-s1", "selank", "zythex-h2o"];

/** Rack + product row. The rack repaints at once; the product list follows as a deferred update. */
function Shop() {
  const [cat, setCat] = useState<Cat>("all");
  const shown = useDeferredValue(cat);
  return (
    <>
      <Rack cat={cat} setCat={setCat} />
      <Featured cat={shown} />
    </>
  );
}

function Featured({ cat }: { cat: Cat }) {
  const row = useRef<HTMLDivElement>(null);
  const reduce = useSafeReduce();
  const prog = useMotionValue(0);
  const width = useTransform(prog, (v) => `${Math.max(12, v * 100)}%`);
  const list = FEATURED.map(byCompound).filter((c) => inCat(c.kind, cat));
  const title = cat === "supplies" ? "Lab supplies" : cat === "peptides" ? "Featured peptides" : "Featured products";
  const scroll = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    prog.set(el.scrollWidth ? (el.clientWidth / el.scrollWidth) : 1);
  }, [cat, prog]);
  const scrollable = list.length > 2;
  return (
    <section id="featured" className="mx-auto mt-14 max-w-[1320px] scroll-mt-24 px-4 sm:mt-20" aria-labelledby="c5f-featured">
      <div className="flex items-end justify-between gap-4">
        <h2 id="c5f-featured" className={h2} style={{ color: T.ink }}>{title}</h2>
        {scrollable && (
          <div className="flex shrink-0 items-center gap-2">
            {[-1, 1].map((d) => (
              <button key={d} onClick={() => scroll(d)} aria-label={d < 0 ? "Previous products" : "Next products"} className="grid size-11 place-items-center rounded-full bg-white shadow-sm transition-transform active:scale-95" style={{ color: T.ink }}>
                <Icon d={I.chev} size={16} className={d < 0 ? "rotate-180" : ""} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={row} onScroll={(e) => { const el = e.currentTarget; prog.set((el.scrollLeft + el.clientWidth) / el.scrollWidth); }} className="-mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-5 [scrollbar-width:none] sm:mt-8 sm:gap-5 [&::-webkit-scrollbar]:hidden">
        {list.map((c) => <Card key={c.id} c={c} />)}
        {cat === "supplies" && <p className="max-w-[260px] self-center text-[14.5px] leading-relaxed" style={{ color: T.muted }}>Zythex H2O is our current lab supply. It has its own lot report on the Lab Results page.</p>}
      </div>
      {scrollable && <div className="mx-auto mt-1 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-[#0B2A2C]/10" aria-hidden><motion.div className="h-full rounded-full" style={{ width, background: T.teal }} /></div>}
      <div className="mt-8 flex justify-center">
        <a href={LINKS.shop} className="group inline-flex h-14 items-center gap-3 rounded-full pl-7 pr-2 text-[15px] font-bold text-white" style={{ background: T.ink }}>
          View All Products
          <span className="grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5" style={{ background: T.aqua, color: T.ink }}><Icon d={I.arrow} size={15} /></span>
        </a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ the current offers */

function Offers() {
  if (!SALE.active) return null;
  const bpc = byCompound("bpc-157").variants[0], ghk = byCompound("ghk-cu").variants[0];
  return (
    <section id="offers" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-label="Current offers">
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[1.35fr_1fr]">
        <Reveal className="relative overflow-hidden rounded-[30px] p-7 text-white sm:rounded-[32px] sm:p-10">
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${T.deep} 0%, #0E5F5C 60%, #138A82 100%)` }} />
          <div className="pointer-events-none absolute -right-20 -top-24 size-[420px] rounded-full opacity-40 blur-2xl" style={{ background: "radial-gradient(circle, #9BE5DA, transparent 60%)" }} />
          <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <p className="text-[14px] font-semibold text-[#8FD9CF]">Ends {SALE.endsLabel}</p>
              <h2 className="mt-2 text-[34px] font-extrabold leading-[1] tracking-[-0.045em] sm:text-[52px]">Buy one,<br />get one free</h2>
              <p className="mt-4 max-w-[400px] text-[15.5px] leading-relaxed text-white/75">On every peptide: add two of the same compound and strength, and the second one is free. Worked out in your cart, no code needed.</p>
              <a href="#featured" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-bold" style={{ color: T.ink }}>Shop the sale <Icon d={I.arrow} size={15} /></a>
              <p className="mt-4 text-[12.5px] text-white/55">Lab supplies are not included.</p>
            </div>
            <div className="relative mx-auto flex w-[220px] items-end justify-center sm:w-[250px]" aria-hidden>
              <VialImg src={bpc.image} alt="" sizes="130px" className="relative z-10 -mr-6 h-auto w-[52%] drop-shadow-[0_20px_20px_rgba(0,0,0,.3)]" />
              <VialImg src={bpc.image} alt="" sizes="130px" className="h-auto w-[52%] -translate-y-2 opacity-95 drop-shadow-[0_20px_20px_rgba(0,0,0,.3)]" />
              <span className="absolute -right-1 top-2 z-20 rounded-full px-3 py-1.5 text-[13px] font-extrabold" style={{ background: T.aqua, color: T.deep }}>2nd free</span>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="relative overflow-hidden rounded-[30px] bg-white p-7 sm:rounded-[32px] sm:p-9" >
          <div className="pointer-events-none absolute -bottom-24 -right-16 size-[320px] rounded-full opacity-60 blur-2xl" style={{ background: "radial-gradient(circle, #BFE7FF, transparent 62%)" }} />
          <div className="relative flex h-full gap-5">
            <div className="flex flex-1 flex-col">
              <span className="grid size-10 place-items-center rounded-xl" style={{ background: T.mist, color: T.teal }}><Icon d={I.gift} size={19} /></span>
              <h2 className="mt-4 text-[26px] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[32px]" style={{ color: T.ink }}>Free GHK-Cu 50 mg</h2>
              <p className="mt-3 text-[15px] leading-relaxed" style={{ color: T.muted }}>Spend ${SALE.gift.threshold} and we add a GHK-Cu 50 mg vial to your cart automatically.</p>
              <div className="flex-1" />
              <p className="mt-5 text-[12.5px]" style={{ color: T.muted }}>Ends {SALE.endsLabel}. ${SALE.gift.threshold} is counted after BOGO savings.</p>
            </div>
            <VialImg src={ghk.image} alt="GHK-Cu 50 mg vial with blue powder" sizes="110px" className="relative h-auto w-[30%] max-w-[120px] self-center drop-shadow-[0_18px_18px_rgba(11,42,44,.22)]" />
          </div>
        </Reveal>
      </div>
      <Reveal className="mt-4 flex flex-col items-start justify-between gap-2 rounded-[24px] px-6 py-4 sm:mt-5 sm:flex-row sm:items-center" >
        <div className="flex items-center gap-3 text-[14.5px] font-semibold" style={{ color: T.ink }}>
          <span className="grid size-9 place-items-center rounded-full bg-white" style={{ color: T.teal }}><Icon d={I.truck} size={17} /></span>
          Free shipping on orders of ${SHIPPING.freeOver} or more. Otherwise a flat ${SHIPPING.flat}.
        </div>
        <a href={LINKS.shipping} className="inline-flex min-h-11 items-center text-[14px] font-semibold underline-offset-4 hover:underline" style={{ color: T.teal }}>Shipping and handling</a>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ certificates */

const COA = CATALOG;

function Certificates() {
  const [id, setId] = useState("bpc-157");
  const c = byCompound(id);
  const reduce = useSafeReduce();
  return (
    <section id="certificates" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="c5f-coa">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <h2 id="c5f-coa" className={h2} style={{ color: T.ink }}>The certificate behind your vial</h2>
          <p className="mt-3 max-w-[460px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: T.muted }}>Every compound has a published lab report from {LAB.name}. Choose one to see its current lot. {LAB.scope}</p>
          <label htmlFor="c5f-coa-pick" className="sr-only">Compound</label>
          <div className="mt-5 lg:hidden">
            <select id="c5f-coa-pick" value={id} onChange={(e) => setId(e.target.value)} className="h-12 w-full rounded-2xl border bg-white px-4 text-[15px] font-semibold" style={{ color: T.ink, borderColor: "rgba(11,42,44,.14)" }}>
              {COA.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <ul className="mt-6 hidden flex-wrap gap-2 lg:flex" aria-label="Compounds">
            {COA.map((x) => (
              <li key={x.id}><button onClick={() => setId(x.id)} aria-pressed={x.id === id} className="h-10 rounded-full px-4 text-[13.5px] font-semibold transition-colors" style={x.id === id ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1px rgba(11,42,44,.1)" }}>{x.name}</button></li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[30px] px-4 py-8 sm:px-10 sm:py-10" style={{ background: "linear-gradient(180deg,#F2F8F7 0%,#E2F0ED 100%)", boxShadow: "inset 0 0 0 1px rgba(11,42,44,.05)" }}>
          <div className="relative mx-auto grid max-w-[560px] grid-cols-[34%_1fr] items-end">
            {/* the report sheet, behind the vial */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={c.id} className="col-span-2 col-start-1 row-start-1 ml-[18%] rounded-[18px] bg-white p-5 pl-[24%] shadow-[0_30px_50px_-30px_rgba(11,42,44,.5)] sm:p-7 sm:pl-[22%]" style={{ rotate: "1.5deg" }} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -6, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: EASE }}>
                <div className="flex items-center justify-between gap-2">
                  <Logo className="h-[14px] w-auto" />
                  <span className="text-[10.5px] font-semibold" style={{ color: T.muted }}>Lab report</span>
                </div>
                <p className="mt-4 text-[20px] font-extrabold leading-tight tracking-[-0.03em] sm:text-[24px]" style={{ color: T.ink }}>{c.name}</p>
                <dl className="mt-3 grid gap-2 text-[13px]">
                  <div className="flex justify-between gap-3 border-b border-dashed pb-2" style={{ borderColor: T.line }}><dt style={{ color: T.muted }}>Lot</dt><dd className="break-all text-right font-bold tabular-nums" style={{ color: T.teal }}>{c.lot.code}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-dashed pb-2" style={{ borderColor: T.line }}><dt style={{ color: T.muted }}>Report date</dt><dd className="font-semibold" style={{ color: T.ink }}>{c.lot.tested}</dd></div>
                  <div className="flex justify-between gap-3"><dt style={{ color: T.muted }}>Tested by</dt><dd className="font-semibold" style={{ color: T.ink }}>{LAB.name}</dd></div>
                </dl>
                {c.lot.note && <p className="mt-3 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold" style={{ background: T.mist, color: T.teal }}>{c.lot.note}</p>}
                <a href={LINKS.labResults} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold text-white" style={{ background: T.ink }}><Icon d={I.doc} size={15} /> Open the report</a>
              </motion.div>
            </AnimatePresence>
            <div className="relative z-10 col-start-1 row-start-1 -mb-3 self-end">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={c.id} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.35, ease: EASE }}>
                  <VialImg src={c.variants[c.id === "ghk-cu" ? 1 : 0].image} alt={`${c.name} vial`} sizes="190px" className="h-auto w-full drop-shadow-[0_24px_20px_rgba(11,42,44,.28)]" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
          <p className="mt-8 text-center text-[12.5px]" style={{ color: T.muted }}>Reports open as PDFs on the <a href={LINKS.labResults} className="font-semibold underline underline-offset-2" style={{ color: T.teal }}>Lab Results</a> page.</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="c5f-faq">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div>
          <h2 id="c5f-faq" className={h2} style={{ color: T.ink }}>Questions answered</h2>
          <p className="mt-3 max-w-[380px] text-[15.5px] leading-relaxed" style={{ color: T.muted }}>Shipping, payment, returns and the current offers. Something else? Email <a href={`mailto:${BRAND.email}`} className="font-semibold underline underline-offset-2" style={{ color: T.teal }}>{BRAND.email}</a>. {BRAND.response}</p>
          <a href={LINKS.faq} className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold shadow-sm" style={{ color: T.ink }}>All FAQs <Icon d={I.arrow} size={15} /></a>
        </div>
        <ul className="grid gap-2.5">
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <li key={q} className="rounded-[20px] bg-white" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
                <h3>
                  <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-controls={`faq-${i}`} id={`faq-q-${i}`} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15.5px] font-bold sm:px-6 sm:text-[16.5px]" style={{ color: T.ink }}>
                    {q}
                    <span className="grid size-8 shrink-0 place-items-center rounded-full transition-transform duration-300" style={{ background: T.mist, transform: on ? "rotate(45deg)" : "none" }}><Icon d={I.plus} size={14} /></span>
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                  <div className="overflow-hidden" inert={!on}>
                    <p className="px-5 pb-5 text-[14.5px] leading-relaxed sm:px-6" style={{ color: T.muted }}>{a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ footer with newsletter */

const COLS: [string, [string, string][]][] = [
  ["Shop", [["All products", LINKS.shop], ["Lab results", LINKS.labResults], ["Mix & Match", "#mix"], ["Membership", LINKS.membership]]],
  ["Company", [["About", LINKS.about], ["Quality standards", LINKS.quality], ["Research notes", LINKS.research], ["Partner program", LINKS.partner], ["Contact", LINKS.contact]]],
  ["Help", [["FAQ", LINKS.faq], ["Shipping and handling", LINKS.shipping], ["Returns and refunds", LINKS.returns], ["Order status", LINKS.orderStatus], ["My account", LINKS.account]]],
  ["Policies", [["Terms of service", LINKS.terms], ["Privacy policy", LINKS.privacy], ["Research use policy", LINKS.researchUse]]],
];

function Newsletter() {
  const [sent, setSent] = useState(false);
  return (
    <div className="grid gap-6 border-b border-white/10 pb-10 lg:grid-cols-[1fr_1.1fr] lg:items-end">
      <div>
        <p className="text-[14px] font-semibold text-[#8FD9CF]">{BRAND.newsletter.name}</p>
        <h2 className="mt-2 text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-[40px]">{BRAND.newsletter.title}</h2>
        <p className="mt-2 max-w-[420px] text-[15px] text-white/65">New compounds, restocks and lab report updates, by email.</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="w-full">
        <label htmlFor="c5f-email" className="sr-only">Email address</label>
        <div className="flex flex-col gap-2 rounded-[22px] bg-white/8 p-2 ring-1 ring-white/12 min-[480px]:flex-row min-[480px]:rounded-full">
          <input id="c5f-email" type="email" required autoComplete="email" placeholder="you@lab.com" className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-[15px] text-white placeholder:text-white/40 focus:outline-none" />
          <button className="h-12 shrink-0 rounded-full px-6 text-[14.5px] font-bold transition-transform active:scale-[.97]" style={{ background: T.aqua, color: T.deep }}>{BRAND.newsletter.cta}</button>
        </div>
        <p className="mt-2 min-h-5 px-2 text-[12.5px] text-white/55" aria-live="polite">{sent ? "Design preview: sign-up is not connected yet, so nothing was sent." : "Unsubscribe anytime."}</p>
      </form>
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden text-white sm:mt-32" style={{ background: `linear-gradient(180deg, ${T.deep} 0%, #072A2B 100%)` }}>
      <div className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 sm:pt-16">
        <Newsletter />
        <div className="grid gap-10 pt-10 lg:grid-cols-[1fr_2fr]">
          <div className="text-[14px] leading-relaxed text-white/70">
            <Logo light className="h-[26px] w-auto" />
            <address className="mt-5 not-italic">
              {BRAND.legal}<br />{BRAND.address}<br />
              <a href={`mailto:${BRAND.email}`} className="text-white hover:underline">{BRAND.email}</a><br />
              <a href={`tel:+1${BRAND.phone.replace(/\D/g, "")}`} className="text-white hover:underline">{BRAND.phone}</a>
            </address>
            <p className="mt-4">Payment by {BRAND.payment}. Shipping to the United States by {SHIPPING.carriers.join(" and ")}.</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLS.map(([h, links]) => (
              <div key={h}>
                <p className="text-[13px] font-bold text-[#8FD9CF]">{h}</p>
                <ul className="mt-3 grid gap-1">
                  {links.map(([l, href]) => <li key={l}><a href={href} className="inline-block py-1.5 text-[14px] text-white/75 transition-colors hover:text-white">{l}</a></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-10 grid gap-2 border-t border-white/10 pt-6 text-[12px] leading-relaxed text-white/50">
          <p>All products are sold for laboratory research use only. Not for human or veterinary use. Buyers must be 21 or older.</p>
          <p>These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure or prevent any disease.</p>
          <p>© 2026 {BRAND.legal}. All rights reserved.</p>
        </div>
      </div>
      {/* oversized wordmark: the official logo, fading into the footer */}
      <div aria-hidden className="mx-auto mt-8 max-w-[1500px] px-3 sm:px-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/c5f/logo/logo-white-1800.png" alt="" width={1800} height={372} loading="lazy" className="block h-auto w-full opacity-[.14]" style={{ WebkitMaskImage: "linear-gradient(180deg,#000 30%,transparent 100%)", maskImage: "linear-gradient(180deg,#000 30%,transparent 100%)" }} />
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ page */

export default function Final() {
  return (
    <CartProvider>
      <div className="c5f min-h-screen overflow-x-clip pb-0 font-[family-name:var(--font-jakarta)]" style={{ background: T.mist, color: T.ink }}>
        <PromoBar />
        <Nav />
        <main>
          <Hero />
          <Shop />
          <Offers />
          <Pouch />
          <Certificates />
          <MixMatch />
          <Faq />
        </main>
        <Footer />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
