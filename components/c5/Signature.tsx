"use client";

// Concept 5 · Zythex Signature
// Built from the original Tide implementation (components/c1/Tide.tsx): palette, type, floating nav,
// hero composition, parallax vial cluster, floating product elements, depth and lighting.
// Grove's components (components/c2/Grove.tsx) are merged in and recoloured: the cursor spotlight,
// spring promo card, centre-out staggered lineup, carousel, cards,
// alternating story rows, expandable certificate cards, volume tiers and the gradient footer wordmark.
// Round 3 update: one teal label for the whole range, and a sample-rack category picker.
// Placeholder content is marked in code with PLACEHOLDER so real information can replace it.

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CartDrawer, CartProvider, useCart } from "@/components/cart/Cart";
import { EASE, Magnetic, Reveal, Tilt } from "@/components/fx";
import type { VialSkin } from "@/components/Vial";
import { C, Logo } from "@/components/c1/Tide";
import { byId, money, products, type Product } from "@/lib/products";
import { ProductImage } from "./ProductImage";

/* ------------------------------------------------------------------ colour system */

// Tide core: deep #0A3D3E · ink #0B2A2C · teal #0E7F7A · aqua #8FD9CF · mist #EEF6F5 · white.
// One colour for the whole range: every vial wears the same teal label, whatever its research area.
type Family = Product["family"];
const TEAL = { band: "#0E7F7A", text: "#0B6A65", tile: "linear-gradient(180deg,#EAF6F4 0%,#CCE9E3 100%)", glow: "#7FD3C6" };
const FAM: Record<Family, { label: string; band: string; text: string; tile: string; glow: string }> = {
  repair: { label: "Tissue repair", ...TEAL },
  signal: { label: "GH signalling", ...TEAL },
  longevity: { label: "Longevity", ...TEAL },
  cognitive: { label: "Cognitive", ...TEAL },
};
const D = { deep: C.tealDeep, ink: C.ink, teal: C.teal, aqua: C.aqua, mist: C.mist };
const muted = "rgba(11,42,44,.64)";

const skinFor = (p: Product): VialSkin => ({ capTop: FAM[p.family].band, capRing: "#c3cfd0", glass: "frost", label: "#FFFFFF", ink: D.deep, band: FAM[p.family].band, brand: "ZYTHEX", layout: "signature" });
export { skinFor as signatureSkin };

const h2 = "text-[32px] font-extrabold leading-[1.03] tracking-[-0.04em] text-balance sm:text-[46px]";

function Icon({ d, size = 18, className, sw = 1.8 }: { d: string; size?: number; className?: string; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const I = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4",
  bag: "M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z M9 7a3 3 0 0 1 6 0",
  doc: "M7 3h7l4 4v14H7zM10 12h5M10 16h5",
  tag: "M3 12V4h8l10 10-8 8L3 12ZM7.5 7.5h.01",
  flask: "M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3",
  chev: "M9 6l6 6-6 6",
};

/* Grove's cursor spotlight, as a reusable hook. */
function useSpotlight(color: string, size = 520) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(70), my = useMotionValue(30);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 }), sy = useSpring(my, { stiffness: 80, damping: 20 });
  const bg = useMotionTemplate`radial-gradient(${size}px circle at ${sx}% ${sy}%, ${color}, transparent 55%)`;
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 100);
    my.set(((e.clientY - r.top) / r.height) * 100);
  };
  return { ref, bg, onPointerMove };
}

/* Shared filter so the category circles and the collection tabs stay in step. */
type Filter = Family | "all";
const FilterCtx = createContext<{ filter: Filter; choose: (f: Filter, jump?: boolean) => void }>({ filter: "all", choose: () => {} });
function FilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");
  const choose = (f: Filter, jump = false) => {
    setFilter(f);
    if (jump) document.getElementById("collection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return <FilterCtx.Provider value={{ filter, choose }}>{children}</FilterCtx.Provider>;
}

/* ------------------------------------------------------------------ add button (polished confirm) */

function AddButton({ p, className = "", ghost = false, label = "Add to cart" }: { p: Product; className?: string; ghost?: boolean; label?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1500); return () => clearTimeout(t); }, [done]);
  return (
    <button
      onClick={() => { add(p.id); setDone(true); }}
      className={`relative flex h-11 items-center justify-center overflow-hidden rounded-full text-[13.5px] font-bold transition-[transform,background-color,color,filter] duration-200 hover:brightness-110 active:scale-[.97] ${className}`}
      style={ghost && !done ? { background: "#fff", color: D.ink, boxShadow: "inset 0 0 0 1.5px rgba(11,42,44,.14)" } : { background: done ? D.teal : D.ink, color: "#fff" }}
      aria-label={`Add ${p.name} to cart`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={done ? "done" : "add"} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="flex items-center gap-1.5">
          {done ? <><Icon d={I.check} size={16} /> Added</> : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ------------------------------------------------------------------ announcement + nav (Tide) */

function PromoBar() {
  // PLACEHOLDER offer: matches the volume tiers further down the page.
  return (
    <div className="relative z-30 text-white" style={{ background: D.deep }}>
      <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-3 px-4 py-2.5 text-[13px] sm:gap-4">
        <span className="hidden rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:inline" style={{ background: D.aqua, color: D.deep }}>Bundle offer</span>
        <span className="font-semibold">Save up to 20% when you mix 3 or more vials</span>
        <span className="hidden text-white/65 md:inline">applied at checkout, no code</span>
        <a href="#volume" className="hidden font-semibold text-[#8FD9CF] underline-offset-4 hover:underline sm:inline">See tiers</a>
      </div>
    </div>
  );
}

const NAV: [string, string][] = [["Home", "#"], ["Compounds", "#collection"], ["Featured", "#featured"], ["Certificates", "#certificates"], ["Bundles", "#volume"], ["FAQ", "#faq"]];

function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-3 z-40 mx-auto mt-4 max-w-[1320px] px-3 sm:px-4">
      <nav className="flex items-center justify-between gap-4 rounded-full border border-white/70 bg-white/75 py-2 pl-4 pr-2 shadow-[0_10px_40px_-12px_rgba(11,42,44,.18)] backdrop-blur-xl">
        <a href="#" className="shrink-0" aria-label="Zythex Labs home"><Logo /></a>
        <ul className="hidden items-center gap-1 rounded-full p-1 lg:flex" style={{ background: "rgba(11,42,44,.05)" }}>
          {NAV.map(([l, h], i) => (
            <li key={l}>
              <a href={h} className={`block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${i === 0 ? "text-white" : "hover:bg-white"}`} style={i === 0 ? { background: D.ink } : { color: D.ink }}>{l}</a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <a href="#certificates" className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-white sm:grid" aria-label="Search certificates" style={{ color: D.ink }}><Icon d={I.search} size={19} /></a>
          <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[14px] font-semibold text-white transition-transform active:scale-[.97]" style={{ background: D.ink }} aria-label={`Open cart, ${count} items`}>
            <Icon d={I.bag} size={16} />
            <span className="hidden min-[360px]:inline">Cart</span>
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="grid h-7 min-w-7 place-items-center rounded-full px-1 text-[12px] font-bold tabular-nums" style={{ background: D.aqua, color: D.ink }}>{count}</motion.span>
          </button>
          <button className="grid size-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menu" style={{ color: D.ink }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><motion.path animate={{ d: menu ? "M4 4l12 12M16 4L4 16" : "M3 7h14M3 13h14" }} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: EASE }} className="mt-2 grid gap-1 rounded-3xl bg-white/95 p-2 shadow-xl backdrop-blur lg:hidden">
            {NAV.map(([l, h]) => <li key={l}><a href={h} onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-3.5 text-[16px] font-semibold active:bg-[#EEF6F5]" style={{ color: D.ink }}>{l}</a></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ hero (Tide composition) */

/** Replaces Tide's ring text: a graduated measuring dial, Zythex's own detail. */
function Dial() {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
      <g className="spin-slow" style={{ transformOrigin: "200px 200px", animationDuration: "140s" }}>
        <circle cx="200" cy="200" r="192" fill="none" stroke={D.ink} strokeOpacity="0.1" />
        {ticks.map((i) => {
          const long = i % 6 === 0;
          const a = (i * 5 * Math.PI) / 180;
          const r1 = 192, r2 = long ? 178 : 185;
          const r = (v: number) => Math.round(v * 100) / 100; // identical on server and client
          return <line key={i} x1={r(200 + r1 * Math.cos(a))} y1={r(200 + r1 * Math.sin(a))} x2={r(200 + r2 * Math.cos(a))} y2={r(200 + r2 * Math.sin(a))} stroke={D.ink} strokeOpacity={long ? 0.32 : 0.14} strokeWidth={long ? 1.4 : 1} />;
        })}
      </g>
      <g className="spin-slow" style={{ transformOrigin: "200px 200px", animationDuration: "26s", animationDirection: "reverse" }}>
        <circle cx="200" cy="200" r="170" fill="none" stroke={D.teal} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" strokeDasharray="70 999" />
        <circle cx="370" cy="200" r="4" fill={D.teal} />
      </g>
    </svg>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const back = { x: useTransform(sx, (v) => v * -10), y: useTransform(sy, (v) => v * -8) };
  const mid = { x: useTransform(sx, (v) => v * 14), y: useTransform(sy, (v) => v * 10) };
  const front = { x: useTransform(sx, (v) => v * 24), y: useTransform(sy, (v) => v * 16) };
  const spot = useSpotlight("rgba(255,255,255,.75)", 620);
  const hero = [byId("ghk-cu"), byId("bpc-157"), byId("tb-500")];

  return (
    <section
      className="relative mx-auto mt-5 max-w-[1320px] px-3 sm:px-4"
      onPointerMove={(e) => {
        spot.onPointerMove(e);
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      aria-labelledby="c5-hero"
    >
      <div ref={spot.ref} className="relative overflow-hidden rounded-[32px] px-5 pb-8 pt-5 sm:rounded-[36px] sm:px-12 sm:pt-12 lg:px-16 lg:pb-16 lg:pt-16" style={{ background: "linear-gradient(160deg,#F7FBFB 0%,#E4F3F1 55%,#D3ECE8 100%)", boxShadow: "inset 0 1px 0 #fff, 0 30px 80px -40px rgba(11,42,44,.35)" }}>
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spot.bg }} aria-hidden />
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full opacity-70 blur-3xl" style={{ background: "radial-gradient(circle, #A6E3DA 0%, transparent 65%)" }} aria-hidden />
        <div className="pointer-events-none absolute -bottom-52 left-10 size-[520px] rounded-full opacity-45 blur-3xl" style={{ background: "radial-gradient(circle, #FFE1C6 0%, transparent 65%)" }} aria-hidden />

        <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-12 [&>*]:min-w-0">
          <div>
            <motion.a href="#volume" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="hidden max-w-full items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 sm:inline-flex text-[13px] font-semibold shadow-sm transition-shadow hover:shadow-md" style={{ color: D.ink }}>
              <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: D.teal }}>Bundles</span>
              <span className="truncate">Mix any compounds, save on the set</span>
            </motion.a>
            <h1 id="c5-hero" className="text-[clamp(28px,9.4vw,46px)] font-extrabold leading-[0.98] tracking-[-0.045em] sm:mt-6 sm:text-[60px] lg:text-[50px] xl:text-[64px]" style={{ color: D.ink }}>
              {["Research peptides,", "made for the", "modern lab."].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span className="block whitespace-nowrap" initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + i * 0.09, ease: EASE }} style={i === 2 ? { color: D.teal } : undefined}>
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-3.5 max-w-[470px] text-[15.5px] leading-relaxed sm:mt-6 sm:text-[17px]" style={{ color: muted }}>
              Lyophilised research compounds with lot-numbered labels, grouped by research area. For laboratory research use only.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8, ease: EASE }} className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
              <Magnetic>
                <a href="#featured" className="group inline-flex h-14 items-center gap-3 rounded-full pl-7 pr-2 text-[15px] font-bold text-white" style={{ background: D.ink }}>
                  Shop compounds
                  <span className="grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-45deg]" style={{ background: D.aqua, color: D.ink }}><Icon d={I.arrow} size={15} /></span>
                </a>
              </Magnetic>
              <a href="#certificates" className="hidden h-14 items-center rounded-full border bg-white/60 px-6 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white min-[400px]:inline-flex" style={{ color: D.ink, borderColor: "rgba(11,42,44,.12)" }}>Certificates</a>
            </motion.div>
            <ul className="mt-8 hidden max-w-[540px] grid-cols-3 gap-4 border-t pt-6 sm:grid" style={{ borderColor: "rgba(11,42,44,.1)" }}>
              {[[I.tag, "Lot number on every label"], [I.flask, "Storage directions printed"], [I.doc, "Laboratory research use only"]].map(([d, t]) => (
                <li key={t} className="flex items-start gap-2.5 text-[13px] font-semibold leading-snug" style={{ color: D.ink }}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white shadow-sm" style={{ color: D.teal }}><Icon d={d} size={16} /></span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* product stage: Tide's three-vial parallax cluster on the lit disc */}
          <div className="relative order-first mx-auto aspect-[1/0.86] w-full max-w-[330px] sm:aspect-square sm:max-w-[540px] lg:order-none">
            <motion.div initial={reduce ? false : { scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.3, ease: EASE }} className="absolute inset-[4%] sm:inset-[6%]">
              <Dial />
              <motion.div style={back} className="absolute inset-[11%] rounded-full">
                <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #F2FFFC 0%, #BDEBE3 38%, #7CCFC3 80%, #5DBDB0 100%)", boxShadow: "inset -20px -30px 60px rgba(14,127,122,.35), inset 20px 20px 50px rgba(255,255,255,.8), 0 40px 80px -30px rgba(14,127,122,.55)" }} />
              </motion.div>
            </motion.div>
            <div className="absolute inset-x-[16%] bottom-[11%] h-[7%] rounded-[50%] bg-[#0A3D3E]/25 blur-xl" aria-hidden />
            <div className="absolute inset-0 flex items-end justify-center pb-[13%]">
              {[{ p: hero[2], s: back, w: "w-[31%]", cls: "-mr-8 -translate-y-[7%]", d: 0.45 }, { p: hero[0], s: front, w: "w-[42%]", cls: "relative z-10", d: 0.25 }, { p: hero[1], s: mid, w: "w-[31%]", cls: "-ml-8 -translate-y-[3%]", d: 0.35 }].map(({ p, s, w, cls, d }) => (
                <motion.div key={p.id} style={s} className={`${w} ${cls}`}>
                  <motion.div initial={reduce ? false : { y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1, delay: d, ease: EASE }} whileHover={{ y: -10 }} className="vial-reflect">
                    <ProductImage p={p} skin={skinFor(p)} shadow={false} className="w-full drop-shadow-[0_24px_24px_rgba(11,42,44,.28)]" />
                  </motion.div>
                </motion.div>
              ))}
            </div>

            {/* Grove's spring-in promo card, as a floating product element */}
            <motion.div style={front} className="absolute -left-2 -top-[2%] z-20 sm:-left-6 sm:top-[4%]">
              <motion.a href="#volume" initial={reduce ? false : { rotate: -8, y: -30, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.7 }} whileHover={{ rotate: -1, y: -4 }} className="block w-[112px] origin-top-left rounded-[16px] bg-white px-3 pb-2.5 pt-2 max-[359px]:scale-[.82] shadow-[0_24px_50px_-18px_rgba(11,42,44,.45)] sm:w-[164px] sm:rounded-[22px] sm:px-4 sm:pb-4 sm:pt-3.5" style={{ color: D.ink }}>
                <p className="text-[11px] font-bold sm:text-[12.5px]" style={{ color: D.teal }}>Bundle offer</p>
                <p className="mt-0.5 flex items-baseline gap-1 font-extrabold leading-none tracking-[-0.05em]"><span className="text-[28px] sm:text-[46px]">15%</span><span className="text-[13px] sm:text-[15px]">off</span></p>
                <p className="mt-2 border-t border-dashed pt-2 text-[10.5px] font-medium leading-snug sm:text-[11.5px]" style={{ borderColor: "rgba(11,42,44,.2)", color: muted }}>On 5+ vials</p>
              </motion.a>
            </motion.div>

            <motion.div style={mid} className="absolute -bottom-[2%] right-0 z-20 sm:bottom-[3%]">
              <HeroAdd p={hero[0]} />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1500); return () => clearTimeout(t); }, [done]);
  return (
    <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.05, duration: 0.8, ease: EASE }} onClick={() => { add(p.id); setDone(true); }} className="flex items-center gap-2 rounded-full bg-white/90 py-1.5 pl-1.5 pr-3.5 text-left shadow-[0_20px_50px_-18px_rgba(11,42,44,.35)] backdrop-blur transition-transform active:scale-[.97] sm:gap-3 sm:py-2 sm:pl-2" aria-label={`Add ${p.name} to cart`}>
      <motion.span animate={{ backgroundColor: done ? D.teal : D.ink }} className="grid size-9 place-items-center rounded-full text-white"><Icon d={done ? I.check : I.plus} size={15} /></motion.span>
      <span>
        <span className="block text-[12.5px] font-bold sm:text-[13px]" style={{ color: D.ink }}>{p.name} {p.mg}</span>
        <span className="block text-[11.5px] sm:text-[12px]" style={{ color: muted }}>{money(p.price)} · {done ? "added" : "add to cart"}</span>
      </span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ category navigation: the sample rack */

// Each research area is a slot in a frosted lab rack. Choosing one lifts its vial out on a spring,
// filters the collection and scrolls to it. Replaces Grove's category circles.
const AREAS: { id: Filter; t: string; p: Product }[] = [
  { id: "all", t: "All compounds", p: byId("bpc-157") },
  { id: "repair", t: "Tissue repair", p: byId("tb-500") },
  { id: "signal", t: "GH signalling", p: byId("ipamorelin") },
  { id: "longevity", t: "Longevity", p: byId("nad") },
  { id: "cognitive", t: "Cognitive", p: byId("semax") },
];

function Rack() {
  const { filter, choose } = useContext(FilterCtx);
  const reduce = useReducedMotion();
  const count = (id: Filter) => products.filter((p) => id === "all" || p.family === id).length;
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 18 };
  return (
    <section className="mx-auto mt-10 max-w-[1320px] px-4 sm:mt-14" aria-labelledby="c5-rack">
      <div className="relative overflow-hidden rounded-[30px] pt-7 sm:rounded-[34px] sm:pt-10" style={{ background: "radial-gradient(70% 90% at 50% 100%, #CFEBE5 0%, transparent 70%), linear-gradient(180deg,#FFFFFF 0%,#EEF7F5 100%)", boxShadow: "0 30px 60px -40px rgba(11,42,44,.35), inset 0 0 0 1px rgba(11,42,44,.05)" }}>
        <div className="flex flex-col gap-1.5 px-6 sm:flex-row sm:items-end sm:justify-between sm:px-10">
          <h2 id="c5-rack" className="text-[24px] font-extrabold tracking-[-0.035em] sm:text-[30px]" style={{ color: D.ink }}>Shop by research area</h2>
          <p className="text-[14.5px]" style={{ color: muted }}>Pick an area to filter the collection.</p>
        </div>

        <nav aria-label="Shop by research area" className="overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
          <div className="relative mx-auto w-max px-6 pb-8 pt-4 sm:px-10 sm:pb-10">
            {/* back board */}
            <div aria-hidden className="absolute inset-x-6 bottom-[calc(2rem+62px)] h-[64px] rounded-t-[16px] sm:inset-x-10 sm:bottom-[calc(2.5rem+90px)] sm:h-[104px] sm:rounded-t-[20px]" style={{ background: "linear-gradient(180deg,rgba(255,255,255,.55),rgba(214,236,231,.75))", boxShadow: "inset 0 1px 0 #fff, inset 0 0 0 1px rgba(14,127,122,.10)" }} />
            <ul className="relative flex">
              {AREAS.map((x, i) => {
                const on = filter === x.id;
                const end = i === 0 ? "rounded-l-[16px] sm:rounded-l-[20px]" : i === AREAS.length - 1 ? "rounded-r-[16px] sm:rounded-r-[20px]" : "";
                return (
                  <li key={x.t}>
                    <button onClick={() => choose(x.id, true)} aria-pressed={on} className="group relative block h-[196px] w-[104px] rounded-[18px] outline-offset-4 sm:h-[300px] sm:w-[156px] lg:w-[176px]">
                      {/* top face of the rack with the slot opening */}
                      <span aria-hidden className={`absolute inset-x-0 bottom-[60px] h-[16px] sm:bottom-[88px] sm:h-[22px] ${i === 0 ? "rounded-tl-[12px]" : i === AREAS.length - 1 ? "rounded-tr-[12px]" : ""}`} style={{ background: "linear-gradient(180deg,#F7FCFB,#DDEFEB)" }}>
                        <span className="absolute left-1/2 top-1/2 h-[9px] w-[52px] -translate-x-1/2 -translate-y-1/2 rounded-[50%] sm:h-[13px] sm:w-[80px]" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.30), rgba(11,42,44,.12) 70%, transparent)" }} />
                      </span>
                      {/* glow under the lifted vial */}
                      <motion.span aria-hidden className="absolute bottom-[60px] left-1/2 h-[90px] w-[90px] -translate-x-1/2 rounded-full blur-xl sm:bottom-[88px] sm:h-[150px] sm:w-[150px]" style={{ background: "radial-gradient(circle, rgba(143,217,207,.85), transparent 65%)" }} initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.6 }} transition={{ duration: reduce ? 0 : 0.5, ease: EASE }} />
                      {/* vial: sits in the slot, lifts out when chosen */}
                      <motion.span className="absolute bottom-[30px] left-1/2 block w-[58px] sm:bottom-[38px] sm:w-[94px]" style={{ x: "-50%" }} initial={false} animate={on ? { y: reduce ? -36 : [-4, -48, -40], rotate: -5 } : { y: 0, rotate: 0 }} transition={spring}>
                        <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                          <ProductImage p={x.p} skin={skinFor(x.p)} shadow={false} className="w-full" />
                        </span>
                      </motion.span>
                      {/* front face, printed with the area name */}
                      <span className={`absolute inset-x-0 bottom-0 flex h-[62px] flex-col items-center justify-center gap-0.5 sm:h-[90px] ${end}`} style={{ background: "linear-gradient(180deg,#FFFFFF 0%,#E6F3F0 100%)", boxShadow: "inset 0 1.5px 0 rgba(143,217,207,.95), inset 0 -1px 0 rgba(14,127,122,.12)" }}>
                        <span className="relative px-2 py-1 text-[12px] font-bold leading-tight sm:px-3.5 sm:text-[14px]" style={{ color: on ? D.teal : D.ink }}>
                          {on && <motion.span layoutId="c5-rack-ring" className="absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${D.teal}`, background: "rgba(143,217,207,.18)" }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }} />}
                          <span className="relative whitespace-nowrap">{x.t}</span>
                        </span>
                        <span className="hidden text-[12px] sm:block" style={{ color: muted }}>{count(x.id)} compounds</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden className="mx-auto -mt-2 h-6 w-[96%] rounded-[50%] sm:h-9" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.24), transparent)" }} />
          </div>
        </nav>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ product card (Grove Card, Tide colours) */

function Card({ p, fluid = false }: { p: Product; fluid?: boolean }) {
  const f = FAM[p.family];
  return (
    <article className={`group flex flex-col ${fluid ? "min-w-0" : "w-[248px] shrink-0 snap-start sm:w-[282px]"}`}>
      <Tilt max={5} className="relative">
        <div className="relative grid aspect-[1/1.12] place-items-center overflow-hidden rounded-[22px] sm:rounded-[26px]" style={{ background: f.tile, boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 18px 40px -30px rgba(11,42,44,.5)" }}>
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(360px circle at var(--gx) var(--gy), rgba(255,255,255,.7), transparent 45%)" }} />
          <div className="pointer-events-none absolute left-1/2 top-[16%] size-[70%] -translate-x-1/2 rounded-full opacity-70 blur-2xl" style={{ background: `radial-gradient(circle, #ffffff 0%, transparent 70%)` }} />
          <span className="absolute left-2.5 top-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-bold backdrop-blur sm:left-3 sm:top-3" style={{ color: f.text }}>{f.label}</span>
          <a href="#certificates" className="absolute bottom-2.5 left-2.5 hidden items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[11.5px] font-bold backdrop-blur transition-colors hover:bg-white sm:bottom-3 sm:left-3 sm:flex" style={{ color: D.ink }}>
            <Icon d={I.doc} size={12} /> Certificate
          </a>
          <div className="pointer-events-none absolute bottom-[9%] left-1/2 h-[8%] w-[46%] -translate-x-1/2 rounded-[50%] transition-transform duration-500 group-hover:scale-x-90" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.28), transparent)" }} />
          <div className="relative w-[46%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-2 group-hover:rotate-[-3deg]" style={{ transform: "translateZ(30px)" }}>
            <ProductImage p={p} skin={skinFor(p)} shadow={false} className="w-full drop-shadow-xl" />
          </div>
        </div>
      </Tilt>
      <div className="flex flex-1 flex-col px-1 pt-3 sm:pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[15.5px] font-bold sm:text-[17px]" style={{ color: D.ink }}>{p.name}</h3>
          <span className="shrink-0 text-[12.5px] sm:text-[13px]" style={{ color: muted }}>{p.mg}</span>
        </div>
        <p className="mt-1 text-[15px] tabular-nums" style={{ color: D.ink }}><b>{money(p.price)}</b>{p.compare && <span className="ml-1.5 text-[12.5px] line-through" style={{ color: "rgba(11,42,44,.4)" }}>{money(p.compare)}</span>}</p>
        <p className="mt-2 w-fit rounded-lg px-2.5 py-1.5 text-[12px] font-semibold sm:text-[12.5px]" style={{ background: "#E1F2EF", color: D.teal }}>3 for {money(p.price * 3 * 0.9)}</p>
        <div className="min-h-3 flex-1" />
        <AddButton p={p} className="w-full" label="Add" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ featured carousel (Grove Featured) */

function Featured() {
  const row = useRef<HTMLDivElement>(null);
  const prog = useMotionValue(0);
  const width = useTransform(prog, (v) => `${Math.max(14, v * 100)}%`);
  const scroll = (d: number) => row.current?.scrollBy({ left: d * (row.current.clientWidth * 0.8), behavior: "smooth" });
  const list = [byId("bpc-157"), byId("ghk-cu"), byId("tb-500"), byId("tesamorelin"), byId("nad"), byId("semax"), byId("ipamorelin"), byId("mots-c")];
  return (
    <section id="featured" className="mx-auto mt-14 max-w-[1320px] scroll-mt-24 px-4 sm:mt-20" aria-labelledby="c5-featured">
      <div className="flex items-end justify-between gap-4">
        <Reveal><h2 id="c5-featured" className={h2} style={{ color: D.ink }}>Featured compounds</h2></Reveal>
        <div className="flex shrink-0 items-center gap-2">
          {[-1, 1].map((d) => (
            <button key={d} onClick={() => scroll(d)} aria-label={d < 0 ? "Previous products" : "Next products"} className="grid size-11 place-items-center rounded-full bg-white shadow-sm transition-transform hover:scale-105 active:scale-95" style={{ color: D.ink }}>
              <Icon d={I.chev} size={16} className={d < 0 ? "rotate-180" : ""} />
            </button>
          ))}
          <a href="#collection" className="ml-1 hidden h-11 items-center rounded-full bg-white px-5 text-[14px] font-semibold shadow-sm transition-colors hover:bg-[#E1F2EF] sm:flex" style={{ color: D.ink }}>View all</a>
        </div>
      </div>
      <div
        ref={row}
        onScroll={(e) => { const el = e.currentTarget; prog.set((el.scrollLeft + el.clientWidth) / el.scrollWidth); }}
        className="-mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-5 [scrollbar-width:none] sm:mt-8 sm:gap-5"
      >
        {list.map((p, i) => (
          <motion.div key={p.id} className="flex" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.8, delay: Math.min(i, 4) * 0.07, ease: EASE }}>
            <Card p={p} />
          </motion.div>
        ))}
      </div>
      <div className="mx-auto mt-1 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-[#0B2A2C]/10" aria-hidden>
        <motion.div className="h-full rounded-full" style={{ width, background: D.teal }} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ promotions (Tide Stacks) */

function Promotions() {
  const { add } = useCart();
  const { choose } = useContext(FilterCtx);
  return (
    <section className="mx-auto mt-16 grid max-w-[1320px] gap-4 px-4 sm:mt-24 sm:gap-5 lg:grid-cols-[1.35fr_1fr]">
      <Reveal className="relative overflow-hidden rounded-[30px] p-7 text-white sm:rounded-[32px] sm:p-10">
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${D.deep} 0%, #0E5F5C 60%, #138A82 100%)` }} />
        <div className="pointer-events-none absolute -right-20 -top-24 size-[420px] rounded-full opacity-40 blur-2xl" style={{ background: "radial-gradient(circle, #9BE5DA, transparent 60%)" }} />
        <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <span className="rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: D.aqua, color: D.deep }}>Save 10%</span>
            <h3 className="mt-5 text-[30px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[42px]">Build a 3-vial research stack</h3>
            <p className="mt-3 max-w-[380px] text-[15px] text-white/72">Pick any three compounds and mix sizes freely. The discount applies at checkout.</p>
            <button onClick={() => { add("bpc-157"); add("tb-500"); add("ghk-cu"); }} className="mt-7 h-12 rounded-full bg-white px-6 text-[14px] font-bold transition-transform hover:-translate-y-0.5 active:scale-[.97]" style={{ color: D.ink }}>Start with the repair stack</button>
          </div>
          <div className="flex items-end justify-center">
            {[byId("tb-500"), byId("bpc-157"), byId("ghk-cu")].map((p, i) => (
              <div key={p.id} className={`float-y ${i === 1 ? "z-10 -mx-4 w-[104px] sm:w-[132px]" : "w-[84px] sm:w-[110px]"}`} style={{ animationDelay: `${i * 0.7}s` }}>
                <ProductImage p={p} skin={skinFor(p)} className="w-full drop-shadow-2xl" />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08} className="relative overflow-hidden rounded-[30px] p-7 sm:rounded-[32px] sm:p-10">
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#F2FAF8 0%,#CDEAE4 100%)" }} />
        <div className="pointer-events-none absolute -bottom-10 -right-6 w-[150px] rotate-[14deg] opacity-95 sm:w-[170px]"><ProductImage p={byId("nad")} skin={skinFor(byId("nad"))} className="w-full drop-shadow-2xl" /></div>
        <div className="relative flex h-full max-w-[64%] flex-col sm:max-w-[60%]">
          <span className="w-fit rounded-full bg-white px-3 py-1 text-[12px] font-bold" style={{ color: D.teal }}>Longevity range</span>
          <h3 className="mt-5 text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[30px]" style={{ color: D.ink }}>NAD+, GHK-Cu and MOTS-c in one place</h3>
          <p className="mt-3 text-[14.5px]" style={{ color: muted }}>Browse the longevity compounds together, each with its lot number on the label.</p>
          <button onClick={() => choose("longevity", true)} className="group mt-auto flex h-11 w-fit items-center gap-2 pt-0 text-[14px] font-bold sm:mt-auto" style={{ color: D.ink }}>
            Shop longevity <Icon d={I.arrow} size={15} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ collection (Tide Shop grid + Grove cards) */

const TABS: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...(Object.keys(FAM) as Family[]).map((id) => ({ id, label: FAM[id].label }))];

function Collection() {
  const { filter, choose } = useContext(FilterCtx);
  const list = products.filter((p) => filter === "all" || p.family === filter);
  return (
    <section id="collection" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-labelledby="c5-collection">
      <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h2 id="c5-collection" className={h2} style={{ color: D.ink }}>The collection</h2>
          <p className="mt-3 max-w-[440px] text-[15.5px]" style={{ color: muted }}>Every compound, grouped by research area, on the same Zythex label.</p>
        </div>
        <div className="-mx-4 max-w-[calc(100%+2rem)] overflow-x-auto px-4 [scrollbar-width:none]">
          <div className="flex w-max gap-1.5" role="tablist" aria-label="Filter by research area">
            {TABS.map((x) => {
              const on = filter === x.id;
              return (
                <button key={x.id} role="tab" aria-selected={on} onClick={() => choose(x.id)} className="relative h-11 whitespace-nowrap rounded-full px-4 text-[14px] font-semibold" style={{ color: on ? "#fff" : D.ink }}>
                  {on && <motion.span layoutId="c5-tab" className="absolute inset-0 rounded-full" style={{ background: D.ink }} transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  {!on && <span className="absolute inset-0 rounded-full bg-white/75" />}
                  <span className="relative flex items-center gap-2">{x.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <motion.div layout className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div key={p.id} layout className="flex min-w-0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }} transition={{ duration: 0.5, delay: Math.min(i, 7) * 0.04, ease: EASE }}>
              <Card p={p} fluid />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ branded showcase (Grove lineup on a lit stage) */

function Showcase() {
  const reduce = useReducedMotion();
  const spot = useSpotlight("rgba(143,217,207,.32)", 560);
  const back = [byId("ipamorelin"), byId("semax"), byId("mots-c")];
  const frontRow = [byId("tb-500"), byId("bpc-157"), byId("ghk-cu"), byId("nad")];
  const row = (list: Product[], big: boolean) => (
    <div className={`flex items-end justify-center ${big ? "relative z-10 -mt-[25%] gap-[3%]" : "gap-[9%]"}`}>
      {list.map((p, i) => {
        const center = Math.abs(i - 1.5);
        return (
          <motion.div
            key={p.id}
            initial={reduce ? false : { y: 90, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.1, delay: (big ? 0.15 : 0) + center * 0.09, ease: EASE }}
            whileHover={{ y: -14 }}
            className={`group relative cursor-pointer ${big ? "w-[19%]" : "w-[13%]"}`}
          >
            <ProductImage p={p} skin={skinFor(p)} className="w-full drop-shadow-[0_28px_26px_rgba(0,0,0,.35)]" />
            <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-bold opacity-0 shadow-lg transition-all duration-300 group-hover:-top-10 group-hover:opacity-100" style={{ color: D.ink }}>{p.name}</span>
          </motion.div>
        );
      })}
    </div>
  );
  return (
    <section className="mx-auto mt-16 max-w-[1320px] px-4 sm:mt-24" aria-labelledby="c5-range">
      <div ref={spot.ref} onPointerMove={spot.onPointerMove} className="relative overflow-hidden rounded-[30px] px-5 pb-10 pt-10 text-white sm:rounded-[36px] sm:px-12 sm:pb-14 sm:pt-14" style={{ background: `radial-gradient(900px 500px at 50% 115%, #138A82 0%, transparent 60%), linear-gradient(160deg, ${D.deep} 0%, #0B4A4A 55%, #0E6763 100%)` }}>
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spot.bg }} aria-hidden />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[.06]" aria-hidden>
          <defs><pattern id="c5-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#fff" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#c5-dots)" />
        </svg>
        <div className="relative mx-auto max-w-[640px] text-center">
          <h2 id="c5-range" className={h2}>One label system across the whole range.</h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[15.5px] text-white/70">The same white label, teal band and lot number on every vial, from 5 mg to 500 mg.</p>
        </div>
        <div className="relative mx-auto mt-10 max-w-[900px] sm:mt-14">
          {row(back, false)}
          {row(frontRow, true)}
          {/* glass shelf with soft contact shadow */}
          <div className="relative -mt-[2%] h-5 rounded-[50%] sm:h-8" style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.35), transparent)" }} aria-hidden />
        </div>
        <ul className="relative mx-auto mt-6 flex max-w-[720px] flex-wrap justify-center gap-2">
          {(Object.keys(FAM) as Family[]).map((k) => (
            <li key={k} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-[13px] font-semibold backdrop-blur-md">{FAM[k].label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ brand introduction (Grove Story, alternating) */

const LABEL_KEY = [
  { t: "Compound and amount.", d: "The name and the mg per vial.", x: "16%", y: "47%" },
  { t: "Lot number and storage.", d: "Use the lot to find the certificate for your vial.", x: "16%", y: "70%" },
  { t: "Research use.", d: "Sold for laboratory research only.", x: "16%", y: "81%" },
  { t: "The Zythex band.", d: "The same on every vial in the range.", x: "84%", y: "40%" },
];

function Story() {
  return (
    <section className="mx-auto mt-16 max-w-[1320px] space-y-5 px-4 sm:mt-24" aria-label="About Zythex">
      <div className="grid items-center gap-8 overflow-hidden rounded-[30px] bg-white p-5 sm:rounded-[34px] sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-14">
        <Reveal className="relative order-2 aspect-[5/4] overflow-hidden rounded-[24px] sm:rounded-[28px] lg:order-1">
          <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 30%, #F6FCFB 0%, #DCF0EC 60%, #C3E5DE 100%)" }} />
          <div className="absolute bottom-[12%] left-1/2 h-[16%] w-[48%] -translate-x-1/2 rounded-[50%]" style={{ background: "linear-gradient(180deg,#FFFFFF,#D3EAE5)", boxShadow: "0 30px 50px -20px rgba(11,42,44,.35)" }} />
          <div className="absolute bottom-[12%] left-1/2 h-[24%] w-[48%] -translate-x-1/2" style={{ background: "linear-gradient(90deg,#CBE5DF,#F3FAF8 45%,#C5DFD9)", borderRadius: "0 0 50% 50% / 0 0 30% 30%" }} />
          <div className="float-y absolute bottom-[26%] left-1/2 w-[26%] -translate-x-1/2">
            <ProductImage p={byId("ghk-cu")} skin={skinFor(byId("ghk-cu"))} className="w-full drop-shadow-2xl" />
          </div>
          {/* PLACEHOLDER lot card: no result is shown until a real certificate is attached */}
          <div className="absolute right-[6%] top-[10%] rounded-2xl bg-white/92 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-[11px] font-bold" style={{ color: D.teal }}>Lot ZX-0000</p>
            <p className="text-[15px] font-extrabold tracking-[-0.02em]" style={{ color: D.ink }}>Certificate linked</p>
            <p className="text-[11px]" style={{ color: muted }}>Sample label</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="order-1 lg:order-2">
          <h2 className={h2} style={{ color: D.ink }}>Fewer compounds, presented properly.</h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-relaxed" style={{ color: muted }}>
            Zythex keeps a focused library, so every compound gets the same care: the same label, the same information in the same place, and a lot number you can look up.
          </p>
          <ul className="mt-7 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {["Lot number on every label", "Storage directions printed", "Mix any compounds in a bundle", "Laboratory research use only"].map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[14.5px] font-semibold" style={{ background: D.mist, color: D.ink }}>
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="shrink-0"><circle cx="9" cy="9" r="9" fill={D.teal} /><path d="M5.2 9.3l2.5 2.4 5-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="grid items-center gap-8 overflow-hidden rounded-[30px] p-5 sm:rounded-[34px] sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-14" style={{ background: "linear-gradient(160deg,#E1F2EF 0%,#CDE9E4 100%)" }}>
        <Reveal>
          <h2 className={h2} style={{ color: D.ink }}>How to read your label.</h2>
          <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed" style={{ color: muted }}>Every Zythex vial carries the same label, laid out the same way, so the details you need are always in the same place.</p>
          <ol className="mt-6 space-y-2">
            {LABEL_KEY.map((k, i) => (
              <li key={k.t} className="flex items-start gap-3 rounded-2xl bg-white/70 px-4 py-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: D.teal }}>{i + 1}</span>
                <span className="text-[14.5px] leading-snug" style={{ color: D.ink }}><b>{k.t}</b> <span style={{ color: muted }}>{k.d}</span></span>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={0.1} className="relative mx-auto aspect-[1/1.05] w-full max-w-[460px]">
          <div className="absolute inset-[6%] rounded-full" style={{ background: "radial-gradient(circle, #F6FCFB 0%, rgba(246,252,251,0) 70%)" }} />
          <div className="absolute left-1/2 top-1/2 w-[50%] -translate-x-1/2 -translate-y-1/2 sm:w-[44%]">
            <ProductImage p={byId("bpc-157")} skin={skinFor(byId("bpc-157"))} className="w-full drop-shadow-2xl" />
            {/* numbered markers sit on the drawn label; positions follow the label layout in components/Vial.tsx */}
            {LABEL_KEY.map((k, i) => (
              <motion.span key={k.t} aria-hidden className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[12px] font-bold text-white shadow-[0_0_0_3px_rgba(255,255,255,.9),0_6px_14px_-4px_rgba(11,42,44,.5)]" style={{ left: k.x, top: k.y, background: D.teal }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.3 + i * 0.12 }}>{i + 1}</motion.span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ certificates (Grove Reports + CoaCard) */

function CoaCard({ p }: { p: Product }) {
  const [open, setOpen] = useState(false);
  // PLACEHOLDER fields: filled from each lot's real certificate once supplied.
  const fields = [["Lot number", "From label"], ["Purity", "From lot report"], ["Identity", "From lot report"], ["Test date", "From lot report"], ["Testing lab", "To be supplied"]];
  return (
    <motion.div layout transition={{ duration: 0.4, ease: EASE }} className="flex flex-col rounded-[24px] bg-white p-5 shadow-[0_14px_40px_-24px_rgba(11,42,44,.35)]">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-12 shrink-0 place-items-center overflow-hidden rounded-xl" style={{ background: FAM[p.family].tile }}><span className="h-11 w-6"><ProductImage p={p} skin={skinFor(p)} shadow={false} className="h-full w-full" /></span></span>
        <div className="min-w-0"><p className="truncate font-bold" style={{ color: D.ink }}>{p.name}</p><p className="truncate text-[12.5px]" style={{ color: muted }}>{p.mg} · {FAM[p.family].label}</p></div>
      </div>
      <div className="mt-5">
        <span className="inline-block rounded-full px-2.5 py-1 text-[11.5px] font-bold" style={{ background: D.mist, color: D.teal }}>Certificate awaiting upload</span>
        <p className="mt-2.5 whitespace-nowrap text-[22px] font-extrabold leading-none tracking-[-0.03em]" style={{ color: D.ink }}>Lot ZX-0000</p>
        <p className="mt-1.5 text-[12px]" style={{ color: muted }}>Sample lot code</p>
      </div>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-4 flex h-11 w-full items-center justify-between rounded-xl px-3 text-[13px] font-semibold transition-colors" style={{ background: open ? "#DCF0EC" : D.mist, color: D.teal }}>
        What the certificate shows
        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }} width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden text-[13px]" style={{ color: D.ink }}>
            {fields.map(([k, v], i) => (
              <motion.li key={k} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }} className="flex justify-between gap-3 border-b px-1 py-2.5" style={{ borderColor: "rgba(11,42,44,.06)" }}>
                {k}<span style={{ color: muted }}>{v}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <div className="mt-4 flex gap-2">
        <a href="#certificates" className="flex h-11 flex-1 items-center justify-center rounded-full text-[13.5px] font-bold text-white transition-[filter] hover:brightness-110" style={{ background: D.ink }}>View certificate</a>
        <AddButton p={p} ghost label="Add" className="px-5" />
      </div>
    </motion.div>
  );
}

function Certificates() {
  const [q, setQ] = useState("");
  const list = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 4);
  return (
    <section id="certificates" className="relative mt-20 scroll-mt-24 overflow-hidden py-16 sm:mt-28 sm:py-20" style={{ background: `linear-gradient(180deg, ${D.mist} 0%, #D9EEEA 100%)` }} aria-labelledby="c5-coa">
      <div className="pointer-events-none absolute -left-16 top-10 w-[130px] rotate-[-18deg] opacity-90 sm:-left-20 sm:w-[210px]"><ProductImage p={byId("nad")} skin={skinFor(byId("nad"))} className="w-full drop-shadow-2xl" /></div>
      <div className="pointer-events-none absolute -right-16 top-24 hidden w-[200px] rotate-[22deg] sm:block"><ProductImage p={byId("semax")} skin={skinFor(byId("semax"))} className="w-full drop-shadow-2xl" /></div>
      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-5">
        <Reveal className="text-center">
          <h2 id="c5-coa" className={`${h2} mx-auto max-w-[640px]`} style={{ color: D.ink }}>The certificate behind your vial.</h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[16px]" style={{ color: muted }}>Search by compound or by the lot number on your label. Certificates appear here as each lot is released.</p>
          <label className="mx-auto mt-7 flex h-14 max-w-[460px] items-center gap-3 rounded-full bg-white px-5 shadow-sm focus-within:shadow-[0_0_0_2px_#0E7F7A]">
            <Icon d={I.search} size={17} className="shrink-0 text-[#0B2A2C]" />
            <span className="sr-only">Search certificates</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Compound or lot number" className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#0B2A2C]/50" style={{ color: D.ink }} />
          </label>
        </Reveal>
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06} className="w-[84%] shrink-0 snap-center sm:w-auto"><CoaCard p={p} /></Reveal>
          ))}
        </div>
        {list.length === 0 && (
          <div className="mt-10 rounded-[24px] bg-white/80 p-8 text-center">
            <p className="text-[17px] font-bold" style={{ color: D.ink }}>No compound matches &ldquo;{q}&rdquo;.</p>
            <button onClick={() => setQ("")} className="mt-3 h-11 rounded-full px-5 text-[14px] font-bold underline underline-offset-4" style={{ color: D.teal }}>Show all certificates</button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ volume pricing (Grove Volume) */

function Volume() {
  // PLACEHOLDER tiers: replace with the real bundle pricing.
  const tiers = [{ n: 3, off: 10, note: "Starter" }, { n: 5, off: 15, note: "Most flexible" }, { n: 10, off: 20, note: "Lab supply" }];
  const [sel, setSel] = useState(1);
  return (
    <section id="volume" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-labelledby="c5-volume">
      <div className="relative overflow-hidden rounded-[30px] px-5 py-10 text-white sm:rounded-[34px] sm:px-12 sm:py-12" style={{ background: `linear-gradient(120deg, ${D.deep}, ${D.teal})` }}>
        <div className="pointer-events-none absolute -right-24 -top-32 size-[460px] rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, #8FD9CF, transparent 60%)" }} />
        <div className="relative grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <Reveal>
            <span className="rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: D.aqua, color: D.deep }}>Volume pricing</span>
            <h2 id="c5-volume" className="mt-5 text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[44px]">Mix any compounds. The more vials, the lower the price.</h2>
            <p className="mt-4 max-w-[420px] text-white/72">Discounts apply across the whole cart, any compound and any size.</p>
          </Reveal>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Volume tier">
            {tiers.map((t, i) => (
              <button key={t.n} role="radio" aria-checked={sel === i} onClick={() => setSel(i)} className="relative rounded-[20px] p-3.5 text-left transition-colors duration-300 sm:rounded-[24px] sm:p-5" style={{ background: sel === i ? "#fff" : "rgba(255,255,255,.08)", color: sel === i ? D.ink : "#fff", boxShadow: sel === i ? "0 30px 60px -30px rgba(0,0,0,.5)" : "inset 0 0 0 1px rgba(255,255,255,.12)" }}>
                <p className="text-[11.5px] font-semibold opacity-70 sm:text-[12.5px]">{t.note}</p>
                <p className="mt-5 text-[32px] font-extrabold leading-none tracking-[-0.05em] tabular-nums sm:mt-6 sm:text-[44px]">{t.off}%</p>
                <p className="mt-1 text-[12.5px] font-semibold sm:text-[14px]">off {t.n}+ vials</p>
                {sel === i && <motion.span layoutId="c5-tier" className="absolute right-3 top-3 grid size-6 place-items-center rounded-full sm:right-4 sm:top-4" style={{ background: D.teal }}><Icon d={I.check} size={13} className="text-white" /></motion.span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ FAQ */

const FAQS: [string, string][] = [
  ["What does “laboratory research use only” mean?", "Zythex compounds are sold for in vitro laboratory research. They are not for human or veterinary use, and are not drugs, foods or cosmetics."],
  ["How do I find the certificate for my vial?", "Look for the lot number printed on the label, then search for it in the certificates section above. Each certificate is listed against its lot."],
  ["How should vials be stored?", "Follow the storage directions printed on the label. They are repeated on the product page and the certificate for that lot."],
  ["How do bundle discounts work?", "Add any mix of compounds to your cart. The tier discount is applied automatically at checkout once you reach the vial count. (Placeholder: final tiers to be confirmed.)"],
  ["Where do you ship, and how long does it take?", "Shipping regions, carriers and delivery times will be listed here before launch. (Placeholder.)"],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-labelledby="c5-faq">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <h2 id="c5-faq" className={h2} style={{ color: D.ink }}>Questions, answered.</h2>
          <p className="mt-4 max-w-[380px] text-[16px] leading-relaxed" style={{ color: muted }}>Can&rsquo;t find what you need? Our team can help with orders, certificates and bundles.</p>
          <a href="#" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-bold shadow-sm transition-transform hover:-translate-y-0.5" style={{ color: D.ink }}>Contact support <Icon d={I.arrow} size={15} /></a>
        </Reveal>
        <ul className="divide-y rounded-[26px] bg-white px-5 sm:px-7" style={{ borderColor: "rgba(11,42,44,.08)" }}>
          {FAQS.map(([q, a], i) => {
            const on = open === i;
            return (
              <li key={q} style={{ borderColor: "rgba(11,42,44,.08)" }}>
                <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-bold sm:text-[17px]" style={{ color: D.ink }}>
                  {q}
                  <motion.span animate={{ rotate: on ? 45 : 0, backgroundColor: on ? D.ink : D.mist, color: on ? "#fff" : D.ink }} transition={{ duration: 0.3, ease: EASE }} className="grid size-9 shrink-0 place-items-center rounded-full"><Icon d={I.plus} size={15} /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                      <p className="max-w-[560px] pb-5 text-[15px] leading-relaxed" style={{ color: muted }}>{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ footer (Tide footer + Grove wordmark) */

function Footer() {
  return (
    <footer className="mx-auto mt-20 max-w-[1320px] px-3 pb-3 sm:mt-28 sm:px-4 sm:pb-4">
      <div className="relative overflow-hidden rounded-[30px] px-5 pt-12 text-white sm:rounded-[36px] sm:px-12 sm:pt-14" style={{ background: D.deep }}>
        <div className="pointer-events-none absolute -bottom-40 -right-20 size-[520px] rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, #8FD9CF, transparent 60%)" }} />
        <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_2fr] [&>*]:min-w-0">
          <div>
            <Logo light />
            <p className="mt-5 max-w-[340px] text-[15px] text-white/68">Restock alerts and new certificates, in one short email when something changes.</p>
            <form className="mt-5 flex max-w-[400px] gap-1.5 rounded-full bg-white/10 p-1.5 focus-within:bg-white/15" onSubmit={(e) => e.preventDefault()}>
              <label className="sr-only" htmlFor="c5-email">Email address</label>
              <input id="c5-email" type="email" autoComplete="email" placeholder="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-[16px] text-white outline-none placeholder:text-white/55" />
              <button className="h-11 rounded-full px-5 text-[14px] font-bold transition-[filter] hover:brightness-105" style={{ background: D.aqua, color: D.ink }}>Subscribe</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[["Shop", ["All compounds", "Research stacks", "Supplies", "Wholesale"]], ["Quality", ["Certificates", "Reading a label", "Storage"]], ["Company", ["About", "Contact", "Affiliates"]], ["Help", ["Shipping", "Returns", "FAQ"]]].map(([h, ls]) => (
              <div key={h as string}>
                <p className="text-[13px] font-bold text-white/55">{h as string}</p>
                <ul className="mt-3 space-y-1">{(ls as string[]).map((l) => <li key={l}><a href="#" className="inline-block py-1 text-[14.5px] text-white/90 transition-colors hover:text-[#8FD9CF]">{l}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <p className="relative mt-12 border-t border-white/10 pt-6 text-[12.5px] leading-relaxed text-white/55">
          All Zythex Labs products are sold for laboratory research use only. Not for human or veterinary use, and not a drug, food or cosmetic. Buyers must be 21 or older. Prices, offers and lot codes on this page are placeholders. © 2026 Zythex Labs.
        </p>
        <motion.div aria-hidden initial={{ y: "30%", opacity: 0 }} whileInView={{ y: "0%", opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} className="relative -mx-5 mt-4 select-none whitespace-nowrap pb-[0.06em] text-center font-extrabold leading-[0.95] tracking-[-0.07em] sm:-mx-12" style={{ fontSize: "clamp(110px, 25vw, 400px)", background: `linear-gradient(180deg, ${D.aqua} 0%, rgba(143,217,207,.18) 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
          zythex
        </motion.div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ page */

export default function Signature() {
  return (
    <CartProvider>
      <FilterProvider>
        <div
          className="c5 relative min-h-screen overflow-x-clip pb-1"
          style={{
            ["--font-display" as string]: "var(--font-jakarta)",
            fontFamily: "var(--font-jakarta), system-ui, sans-serif",
            background: `radial-gradient(1200px 700px at 85% -10%, #D2EFEA 0%, transparent 60%), radial-gradient(900px 600px at -10% 30%, #E8F6F3 0%, transparent 60%), ${D.mist}`,
            color: D.ink,
            ["--cart-bg" as string]: "#FFFFFF",
            ["--cart-ink" as string]: D.ink,
            ["--cart-muted" as string]: "rgba(11,42,44,.6)",
            ["--cart-line" as string]: "rgba(11,42,44,.1)",
            ["--cart-soft" as string]: D.mist,
            ["--cart-accent" as string]: D.ink,
            ["--cart-accent-ink" as string]: "#fff",
            ["--cart-scrim" as string]: "rgba(10,61,62,.35)",
          }}
        >
          <PromoBar />
          <Nav />
          <main>
            <Hero />
            <Rack />
            <Featured />
            <Promotions />
            <Collection />
            <Showcase />
            <Story />
            <Certificates />
            <Volume />
            <Faq />
          </main>
          <Footer />
          <CartDrawer title="Your order" checkoutLabel="Continue to checkout" emptyText="Your order is empty. Add a compound to get started." progressNote={(left, money) => (left > 0 ? <>Placeholder offer: add <b>{money(left)}</b> to reach the sample threshold</> : <>Placeholder threshold reached</>)} lineMeta={(p) => <>{p.mg} · Lot {p.lot}</>} thumb={(p) => <ProductImage p={p} skin={skinFor(p)} shadow={false} className="h-full w-full" />} />
        </div>
      </FilterProvider>
    </CartProvider>
  );
}
