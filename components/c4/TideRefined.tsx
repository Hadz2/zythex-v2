"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CartDrawer, CartProvider, useCart } from "@/components/cart/Cart";
import { EASE, Magnetic, Tilt } from "@/components/fx";
import { Vial, type VialSkin } from "@/components/Vial";
import { byId, money, products, type Product } from "@/lib/products";
import { HexMark, Logo, T, Wordmark } from "./Brand";

const VialTide3D = dynamic(() => import("./VialTide3D"), { ssr: false, loading: () => null });

/* ------------------------------------------------------------------ tokens */

type Area = Product["family"];
const AREAS: Record<Area, { label: string; tile: string; tone: string; icon: string }> = {
  repair: { label: "Tissue repair", tile: "#DCF1ED", tone: "#0E7F7A", icon: "M12 4v16M4 12h16M7 7l10 10M17 7 7 17" },
  signal: { label: "GH signalling", tile: "#DDEBF2", tone: "#2B6F8F", icon: "M3 12h4l2.5-6 5 12 2.5-6h4" },
  longevity: { label: "Longevity", tile: "#E0F0E8", tone: "#2F7F63", icon: "M12 12c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-4-1.5-6-4.5Z" },
  cognitive: { label: "Cognitive", tile: "#E3E9F3", tone: "#4A6797", icon: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 3v6M12 15v6M4.5 7l5 3M19.5 7l-5 3M4.5 17l5-3M19.5 17l-5-3" },
};
const ALL_ICON = "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z";
type Filter = Area | "all";
const FILTERS: { id: Filter; label: string; icon: string }[] = [
  { id: "all", label: "All compounds", icon: ALL_ICON },
  ...(Object.keys(AREAS) as Area[]).map((id) => ({ id, label: AREAS[id].label, icon: AREAS[id].icon })),
];

export const skinFor = (p: Product): VialSkin => ({ capTop: AREAS[p.family].tone, capRing: "#b9c7c8", glass: "frost", label: "#ffffff", ink: T.ink, band: AREAS[p.family].tone, brand: "ZYTHEX LABS", layout: "refined" });

const muted = "rgba(7,42,43,.62)";
const h2 = "text-[32px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[46px]";

function Icon({ d, size = 20, className }: { d: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Shop filter is shared so the hero's research-area row can drive the catalogue. */
const FilterCtx = createContext<{ filter: Filter; choose: (f: Filter, jump?: boolean) => void }>({ filter: "all", choose: () => {} });

function FilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<Filter>("all");
  const choose = (f: Filter, jump = false) => {
    setFilter(f);
    if (jump) document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return <FilterCtx.Provider value={{ filter, choose }}>{children}</FilterCtx.Provider>;
}

/* ------------------------------------------------------------------ chrome */

function PromoBar() {
  return (
    <div className="relative z-30 text-white" style={{ background: T.deep }}>
      <p className="mx-auto flex max-w-[1320px] items-center justify-center gap-2 px-4 py-2.5 text-center text-[13px]">
        <span className="font-semibold">Bundle and save: 10% off 3 vials, 15% off 5</span>
        <span className="hidden text-white/65 sm:inline">applied at checkout, any compound</span>
        <a href="#bundles" className="hidden font-semibold text-[#8FD9CF] underline-offset-4 hover:underline md:inline">See bundles</a>
      </p>
    </div>
  );
}

const NAV = [["Shop", "#shop"], ["Research areas", "#shop"], ["Certificates", "#certificates"], ["Bundles", "#bundles"], ["About", "#about"]];

function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [raised, setRaised] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setRaised(v > 60));
  return (
    <header className="sticky top-3 z-40 mx-auto mt-3 max-w-[1320px] px-3 sm:px-4">
      <nav
        className="flex items-center justify-between gap-4 rounded-full border bg-white/85 py-1.5 pl-4 pr-1.5 backdrop-blur-xl transition-shadow duration-300 sm:py-2 sm:pl-5 sm:pr-2"
        style={{ borderColor: "rgba(255,255,255,.9)", boxShadow: raised ? "0 18px 40px -18px rgba(7,42,43,.32)" : "0 6px 24px -16px rgba(7,42,43,.25)" }}
      >
        <a href="#" className="shrink-0" aria-label="Zythex Labs home"><Logo /></a>
        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV.map(([l, h]) => (
            <li key={l}><a href={h} className="block rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors hover:bg-[#EEF6F5]" style={{ color: T.ink }}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <a href="#certificates" className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-[#EEF6F5] sm:grid" aria-label="Search certificates" style={{ color: T.ink }}>
            <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4" size={19} />
          </a>
          <button onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[14px] font-semibold text-white transition-transform active:scale-[.97]" style={{ background: T.ink }} aria-label={`Open cart, ${count} items`}>
            Cart
            <motion.span key={count} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-[12px] font-bold tabular-nums" style={{ background: T.aqua, color: T.ink }}>{count}</motion.span>
          </button>
          <button className="grid size-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menu" style={{ color: T.ink }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><motion.path animate={{ d: menu ? "M4 4l12 12M16 4L4 16" : "M3 7h14M3 13h14" }} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE }} className="mt-2 grid origin-top gap-0.5 rounded-[26px] bg-white p-2 shadow-[0_24px_60px_-24px_rgba(7,42,43,.4)] lg:hidden">
            {NAV.map(([l, h]) => <li key={l}><a href={h} onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-3.5 text-[16px] font-semibold active:bg-[#EEF6F5]" style={{ color: T.ink }}>{l}</a></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ hero */

// One repeating swell; drawn twice across 200% width so a -50% slide loops seamlessly.
const WAVE = "M0 30 C 120 6, 240 6, 360 30 S 600 54, 720 30 S 960 6, 1080 30 S 1320 54, 1440 30 V 80 H 0 Z";
const WAVE_LINE = "M0 30 C 120 6, 240 6, 360 30 S 600 54, 720 30 S 960 6, 1080 30 S 1320 54, 1440 30";

function Water() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[220px] lg:h-[270px]">
      {/* back swell */}
      <div className="absolute inset-x-0 top-0 h-[80px] overflow-hidden opacity-70">
        <svg className="tide-wave tide-wave--slow absolute left-0 top-[-6px] h-[80px] w-[200%]" viewBox="0 0 1440 80" preserveAspectRatio="none"><path d={WAVE} fill="rgba(22,163,150,.28)" /></svg>
      </div>
      {/* front water: one element masked by the swell, so the surface and the depth never seam */}
      <div className="c4-water absolute inset-x-0 bottom-0 top-[10px]" style={{ background: "linear-gradient(180deg, rgba(22,163,150,.5) 0px, rgba(14,127,122,.72) 80px, rgba(10,72,72,.94) 150px, #0A3D3E 75%)" }} />
      <div className="absolute inset-x-0 top-[10px] h-[80px] overflow-hidden">
        <svg className="tide-wave absolute left-0 top-0 h-[80px] w-[2880px]" viewBox="0 0 2880 80" preserveAspectRatio="none">
          <path d={WAVE_LINE} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.6" />
          <path d={WAVE_LINE} transform="translate(1440 0)" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="1.6" />
        </svg>
      </div>
      {/* caustic light drifting in the water */}
      <div className="caustic absolute inset-x-0 bottom-0 top-[86px] opacity-60 mix-blend-screen" />
    </div>
  );
}

function AreaDock() {
  const { filter, choose } = useContext(FilterCtx);
  return (
    <div className="relative z-30 -mx-5 px-5 sm:mx-0 sm:px-0">
      <ul className="flex snap-x gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:gap-4 lg:gap-3" aria-label="Shop by research area">
        {FILTERS.map((f, i) => (
          <motion.li key={f.id} className="snap-start" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15 + i * 0.06, duration: 0.7, ease: EASE }}>
            <button onClick={() => choose(f.id, true)} className="group flex w-[84px] flex-col items-center gap-2 sm:w-[104px]" aria-label={`Shop ${f.label}`}>
              <span
                className="grid size-[56px] place-items-center rounded-full border text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-transparent group-hover:bg-[#8FD9CF] group-hover:text-[#072A2B] sm:size-[64px]"
                style={{ borderColor: "rgba(255,255,255,.28)", background: filter === f.id && f.id !== "all" ? "rgba(143,217,207,.3)" : "rgba(255,255,255,.08)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.25)" }}
              >
                <Icon d={f.icon} size={22} />
              </span>
              <span className="text-center text-[12px] font-semibold leading-tight text-white/90 sm:text-[13px]">{f.label}</span>
            </button>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const { add } = useCart();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const vialY = useTransform(scrollYProgress, [0, 1], [0, 90]); // the vial settles deeper as you scroll away
  const glowY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const m = matchMedia("(max-width: 1023px)");
    const on = () => setMobile(m.matches);
    on(); m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  const lines = ["Clear in the glass.", "Clear on paper."];

  return (
    <section ref={ref} className="mx-auto mt-4 max-w-[1320px] px-3 sm:px-4" aria-labelledby="hero-title">
      <div
        className="relative isolate overflow-hidden rounded-[30px] sm:rounded-[40px]"
        style={{ background: "linear-gradient(180deg, #F6FCFB 0%, #E6F5F2 42%, #C9EAE4 72%, #B5E2DB 100%)", boxShadow: "inset 0 1px 0 #fff, 0 40px 90px -50px rgba(7,42,43,.55)" }}
      >
        {/* light source, upper right */}
        <motion.div style={{ y: glowY }} className="pointer-events-none absolute -right-[10%] -top-[30%] size-[760px] rounded-full" aria-hidden>
          <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 30%, transparent 62%)" }} />
        </motion.div>
        <div className="pointer-events-none absolute -left-40 top-24 size-[520px] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(circle, #A9E4DB 0%, transparent 65%)" }} aria-hidden />

        <div className="relative lg:grid lg:grid-cols-[1.08fr_1fr]">
          {/* copy */}
          <div className="relative z-30 px-5 pt-9 sm:px-12 sm:pt-14 lg:pb-[300px] lg:pl-16 lg:pr-0 lg:pt-16">
            <h1 id="hero-title" className="text-[clamp(34px,9.4vw,46px)] font-extrabold leading-[1] tracking-[-0.045em] sm:text-[64px] xl:text-[76px]" style={{ color: T.ink }}>
              {lines.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span className="block whitespace-nowrap" initial={reduce ? false : { y: "108%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.12, ease: EASE }}>
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.8, ease: EASE }} className="mt-4 max-w-[440px] text-[15.5px] leading-relaxed sm:mt-6 sm:text-[17.5px]" style={{ color: muted }}>
              Small-lot research peptides, each with its certificate of analysis a click away.
            </motion.p>
            <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.68, duration: 0.8, ease: EASE }} className="mt-6 flex items-center gap-3 sm:mt-8">
              <Magnetic>
                <a href="#shop" className="group inline-flex h-[52px] items-center gap-3 rounded-full pl-6 pr-1.5 text-[15px] font-bold text-white sm:h-14 sm:pl-7" style={{ background: T.ink }}>
                  Shop compounds
                  <span className="grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 group-hover:rotate-[-45deg] sm:size-11" style={{ background: T.aqua, color: T.ink }}>
                    <Icon d="M5 12h14M13 6l6 6-6 6" size={16} />
                  </span>
                </a>
              </Magnetic>
              <a href="#certificates" className="hidden h-14 items-center rounded-full border bg-white/70 px-6 text-[15px] font-bold backdrop-blur transition-colors hover:bg-white sm:inline-flex" style={{ color: T.ink, borderColor: "rgba(7,42,43,.12)" }}>
                How certificates work
              </a>
            </motion.div>
            <motion.button
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}
              onClick={() => add("ghk-cu")}
              className="group mt-6 hidden items-center gap-3 text-left lg:flex"
            >
              <span className="grid size-10 place-items-center rounded-full bg-white shadow-[0_8px_20px_-10px_rgba(7,42,43,.4)] transition-transform group-hover:scale-110" style={{ color: T.ink }}><Icon d="M12 5v14M5 12h14" size={16} /></span>
              <span className="text-[14px]" style={{ color: muted }}>Shown: <b style={{ color: T.ink }}>GHK-Cu, 50 mg</b> · {money(byId("ghk-cu").price)} · <span className="font-semibold underline decoration-[#0E7F7A]/40 underline-offset-4 group-hover:decoration-[#0E7F7A]" style={{ color: T.teal }}>Add to cart</span></span>
            </motion.button>
          </div>

          {/* product stage: the canvas runs to the bottom of the card so the vial can sit in the water */}
          <div className="relative mt-3 h-[210px] lg:static lg:mt-0 lg:h-auto">
            <motion.div
              className="absolute inset-x-0 top-0 z-0 -bottom-[220px] lg:bottom-0 lg:left-auto lg:right-0 lg:w-[48%]"
              style={{ y: reduce ? 0 : vialY }}
              initial={reduce ? false : { opacity: 0, y: -60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, delay: 0.25, ease: EASE }}
            >
              <VialTide3D place={mobile ? { surfacePx: 180, vialPx: 232, submerge: 0.2 } : { surfacePx: 230, vialPx: 410, submerge: 0.2 }} />
            </motion.div>
            <p className="pointer-events-none absolute right-10 top-20 z-30 hidden items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-[12px] font-semibold backdrop-blur lg:flex" style={{ color: muted }}>
              <Icon d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" size={14} />
              Drag to turn
            </p>
          </div>
        </div>

        <motion.div initial={reduce ? false : { y: 120 }} animate={{ y: 0 }} transition={{ duration: 1.6, delay: 0.1, ease: EASE }} className="pointer-events-none absolute inset-0 z-10" aria-hidden>
          <Water />
        </motion.div>
        <div aria-hidden className="pointer-events-none absolute bottom-[230px] right-[24%] z-20 hidden lg:block">
          <span className="ripple" /><span className="ripple ripple--late" />
        </div>

        <div className="relative z-30 px-5 pb-5 pt-[118px] sm:px-12 lg:absolute lg:bottom-0 lg:left-0 lg:px-16 lg:pb-9 lg:pt-0">
          <AreaDock />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ shop */

function AddButton({ p, className = "", ghost = false }: { p: Product; className?: string; ghost?: boolean }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1500); return () => clearTimeout(t); }, [done]);
  return (
    <button
      onClick={() => { add(p.id); setDone(true); }}
      className={`relative flex h-11 items-center justify-center overflow-hidden rounded-full text-[13.5px] font-bold transition-[transform,background-color,color] duration-200 active:scale-[.97] ${className}`}
      style={ghost && !done ? { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1.5px rgba(7,42,43,.14)" } : { background: done ? T.teal : T.ink, color: "#fff" }}
      aria-label={`Add ${p.name} to cart`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={done ? "done" : "add"} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="flex items-center gap-1.5">
          {done ? <><Icon d="M5 12.5l4.5 4.5L19 7.5" size={16} /> Added</> : "Add to cart"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function ProductCard({ p, i }: { p: Product; i: number }) {
  const a = AREAS[p.family];
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ duration: 0.6, delay: Math.min(i, 7) * 0.05, ease: EASE }}
      className="group flex min-w-0 flex-col"
    >
      <Tilt max={5} className="relative">
        <div className="card-tile relative grid aspect-[4/4.6] place-items-center overflow-hidden rounded-[22px] sm:rounded-[28px]" style={{ background: `radial-gradient(90% 70% at 50% 18%, #FFFFFF 0%, transparent 70%), linear-gradient(180deg, ${a.tile} 0%, ${a.tile} 100%)`, boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 18px 40px -30px rgba(7,42,43,.45)" }}>
          {/* glare follows the pointer (set by Tilt) */}
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(360px circle at var(--gx) var(--gy), rgba(255,255,255,.65), transparent 45%)" }} />
          <span className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-white/80 py-1 pl-1.5 pr-2.5 text-[11px] font-semibold backdrop-blur sm:left-3.5 sm:top-3.5 sm:text-[11.5px]" style={{ color: a.tone }}>
            <Icon d={a.icon} size={13} />
            <span className="truncate">{a.label}</span>
          </span>
          {/* soft pool of light the vial stands in */}
          <div className="absolute bottom-[10%] left-1/2 h-[10%] w-[58%] -translate-x-1/2 rounded-[50%] transition-transform duration-500 group-hover:scale-x-90" style={{ background: `radial-gradient(closest-side, ${a.tone}40, transparent)` }} />
          <div className="relative w-[50%] translate-y-[5%] transition-transform duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-[2%] group-hover:rotate-[-2.5deg]" style={{ transform: "translateZ(40px)" }}>
            <Vial skin={skinFor(p)} name={p.name} mg={p.mg} lot={p.lot} shadow={false} className="w-full drop-shadow-[0_18px_18px_rgba(7,42,43,.22)]" />
          </div>
        </div>
      </Tilt>
      <div className="flex flex-1 flex-col px-1 pt-3 sm:px-1.5 sm:pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate text-[15.5px] font-extrabold tracking-[-0.02em] sm:text-[18px]" style={{ color: T.ink }}>{p.name}</h3>
          <span className="shrink-0 text-[12.5px] font-medium sm:text-[13px]" style={{ color: muted }}>{p.mg}</span>
        </div>
        <p className="mt-1 text-[15px] font-bold tabular-nums sm:text-[16px]" style={{ color: T.ink }}>
          {money(p.price)}
          {p.compare && <span className="ml-1.5 text-[12.5px] font-medium line-through" style={{ color: "rgba(7,42,43,.4)" }}>{money(p.compare)}</span>}
        </p>
        <p className="mt-2 w-fit rounded-lg px-2 py-1 text-[11.5px] font-semibold sm:text-[12px]" style={{ background: T.foam, color: T.teal }}>3 for {money(p.price * 3 * 0.9)}</p>
        <div className="min-h-3 flex-1" />
        <AddButton p={p} className="w-full" />
      </div>
    </motion.article>
  );
}

function Shop() {
  const { filter, choose } = useContext(FilterCtx);
  const list = products.filter((p) => filter === "all" || p.family === filter);
  return (
    <section id="shop" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="shop-title">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="shop-title" className={h2} style={{ color: T.ink }}>Shop by research area</h2>
          <p className="mt-3 max-w-[440px] text-[15.5px]" style={{ color: muted }}>Eight compounds, each in one standard size. Mix any of them in a bundle.</p>
        </div>
        <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none]">
          <div className="flex w-max gap-1 rounded-full bg-white p-1 shadow-[0_8px_30px_-20px_rgba(7,42,43,.4)]" role="tablist" aria-label="Filter by research area">
            {FILTERS.map((f) => {
              const on = filter === f.id;
              return (
                <button key={f.id} role="tab" aria-selected={on} onClick={() => choose(f.id)} className="relative flex h-11 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-colors" style={{ color: on ? "#fff" : T.ink }}>
                  {on && <motion.span layoutId="c4-tab" className="absolute inset-0 rounded-full" style={{ background: T.ink }} transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <Icon d={f.icon} size={16} className="relative" />
                  <span className="relative whitespace-nowrap">{f.id === "all" ? "All" : f.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <motion.div layout className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-10 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</AnimatePresence>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ about */

function About() {
  const rows = [
    { t: "A short list, kept in stock", d: "Fewer compounds means each one gets the same attention, from synthesis to the label on the vial.", i: "M4 7h16M4 12h10M4 17h6" },
    { t: "Paperwork you can find", d: "The lot number on your vial opens its certificate. No emails, no waiting for a PDF.", i: "M7 3h7l4 4v14H7zM10 12h5M10 16h5" },
    { t: "Packed for the bench", d: "Vials ship sealed in insulated mailers, with storage directions printed on every label.", i: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" },
  ];
  return (
    <section id="about" className="mx-auto mt-24 max-w-[1320px] scroll-mt-24 px-4 sm:mt-32">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <HexMark size={44} />
          <h2 className={`${h2} mt-6 max-w-[520px]`} style={{ color: T.ink }}>Fewer compounds, documented properly.</h2>
          <p className="mt-4 max-w-[440px] text-[16px] leading-relaxed" style={{ color: muted }}>Zythex is a research supplier built around one idea: you should be able to check what is in the vial before you open it.</p>
        </div>
        <ul className="divide-y rounded-[28px] bg-white px-5 shadow-[0_30px_70px_-50px_rgba(7,42,43,.5)] sm:px-8" style={{ borderColor: "rgba(7,42,43,.08)" }}>
          {rows.map((r, i) => (
            <motion.li key={r.t} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.8, delay: i * 0.08, ease: EASE }} className="flex gap-5 py-7 sm:py-8" style={{ borderColor: "rgba(7,42,43,.08)" }}>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: T.foam, color: T.teal }}><Icon d={r.i} size={22} /></span>
              <div>
                <h3 className="text-[18px] font-extrabold tracking-[-0.02em] sm:text-[20px]" style={{ color: T.ink }}>{r.t}</h3>
                <p className="mt-1.5 max-w-[460px] text-[15px] leading-relaxed" style={{ color: muted }}>{r.d}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ label anatomy (scroll) */

const SPOTS = [
  { k: "lot", t: "Find the lot number", d: "Every label carries a lot code under the compound name. It ties your vial to one production run.", box: { x: 3.5, y: 61, w: 31, h: 12 } },
  { k: "lookup", t: "Look it up here", d: "Type the code into certificate search, or scan the square on the label, to open that lot's certificate.", box: { x: 74, y: 14, w: 20.5, h: 46 } },
  { k: "store", t: "Store as printed", d: "Storage and handling directions sit on the back panel, so they stay with the vial on your bench.", box: { x: 3.5, y: 76, w: 46, h: 18 } },
];

function FlatLabel({ active }: { active: number }) {
  const b = SPOTS[active].box;
  return (
    <div className="relative aspect-[2.25/1] w-full overflow-hidden rounded-[18px] bg-white shadow-[0_40px_80px_-40px_rgba(7,42,43,.5),inset_0_0_0_1px_rgba(7,42,43,.06)] sm:rounded-[26px]">
      <div className="absolute inset-x-0 top-0 h-[5%]" style={{ background: T.teal }} />
      <div className="absolute left-[6%] top-[14%] flex w-[30%] items-center gap-[6%]">
        <HexMark size={40} className="h-auto w-[22%] shrink-0" top={T.ink} bottom={T.teal} />
        <Wordmark className="h-auto w-[62%]" />
      </div>
      <p className="absolute left-[6%] top-[30%] text-[clamp(22px,5vw,52px)] font-extrabold leading-none tracking-[-0.04em]" style={{ color: T.ink }}>GHK-Cu</p>
      <p className="absolute left-[6%] top-[50%] text-[clamp(10px,1.6vw,17px)] font-bold" style={{ color: T.teal }}>50 mg · lyophilised powder</p>
      <p className="absolute left-[6%] top-[63.5%] text-[clamp(9px,1.4vw,15px)] font-semibold tabular-nums" style={{ color: T.ink }}>Lot ZX-0000-G</p>
      <div className="absolute bottom-[9%] left-[6%] text-[clamp(8px,1.15vw,13px)] leading-snug" style={{ color: muted }}>
        <p>Store at -20 °C, away from light</p>
        <p>Laboratory research use only</p>
      </div>
      {/* scan square: a placeholder grid, not a working code */}
      <p className="absolute right-[7%] top-[52%] w-[16%] text-center text-[clamp(7px,1vw,11px)] font-semibold" style={{ color: muted }}>Scan for certificate</p>
      <div className="absolute right-[8%] top-[18%] grid aspect-square w-[14%] grid-cols-5 gap-[6%] rounded-md p-[1.5%]" style={{ background: T.mist }}>
        {Array.from({ length: 25 }).map((_, i) => <span key={i} className="rounded-[2px]" style={{ background: [0, 1, 3, 5, 6, 8, 12, 14, 16, 18, 19, 20, 21, 23, 24].includes(i) ? T.ink : "transparent" }} />)}
      </div>
      <motion.div
        className="absolute rounded-xl"
        animate={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
        transition={{ type: "spring", stiffness: 160, damping: 22 }}
        style={{ background: "rgba(143,217,207,.16)", boxShadow: `0 0 0 2px ${T.teal}, 0 0 0 9999px rgba(7,42,43,.07)` }}
      />
    </div>
  );
}

function LabelSteps() {
  const [active, setActive] = useState(0);
  return (
    <section className="relative mt-24 sm:mt-32" aria-labelledby="label-title">
      <div className="relative mx-auto max-w-[1320px] px-4">
        <div className="max-w-[620px]">
          <h2 id="label-title" className={h2} style={{ color: T.ink }}>Read the label, find the lot.</h2>
          <p className="mt-3 max-w-[460px] text-[15.5px]" style={{ color: muted }}>Every vial points back to its own paperwork. Three steps take you there.</p>
        </div>
        <div className="mt-8 grid gap-6 lg:mt-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="sticky top-[76px] z-10 -mx-4 self-start px-4 pb-3 pt-1 lg:top-32 lg:mx-0 lg:px-0" style={{ background: "linear-gradient(180deg, #EEF6F5 85%, transparent)" }}>
            <div className="relative rounded-[26px] p-4 sm:rounded-[36px] sm:p-10" style={{ background: "radial-gradient(120% 120% at 20% 0%, #FFFFFF 0%, #DDF3EF 55%, #BFE6DF 100%)" }}>
              <FlatLabel active={active} />
            </div>
          </div>
          <ol className="lg:py-[4vh]">
            {SPOTS.map((s, i) => <Step key={s.k} i={i} s={s} active={active === i} onActive={() => setActive(i)} />)}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Step({ i, s, active, onActive }: { i: number; s: (typeof SPOTS)[number]; active: boolean; onActive: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => { if (inView) onActive(); }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <li ref={ref} className="flex gap-4 py-5 transition-opacity duration-500 lg:min-h-[24vh] lg:py-8" style={{ opacity: active ? 1 : 0.38 }}>
      <span className="grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-extrabold transition-colors duration-500" style={{ background: active ? T.ink : "#fff", color: active ? "#fff" : T.ink }}>{i + 1}</span>
      <div>
        <h3 className="text-[21px] font-extrabold tracking-[-0.025em] sm:text-[26px]" style={{ color: T.ink }}>{s.t}</h3>
        <p className="mt-2 max-w-[420px] text-[15.5px] leading-relaxed" style={{ color: muted }}>{s.d}</p>
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ certificates */

const COVERS = [
  ["Purity", "HPLC"],
  ["Identity", "Mass spectrometry"],
  ["Peptide content", "Nitrogen or amino acid analysis"],
  ["Water content", "Karl Fischer"],
  ["Endotoxin", "LAL assay"],
];

function CertCard({ p }: { p: Product }) {
  const [open, setOpen] = useState(false);
  const a = AREAS[p.family];
  return (
    <motion.div layout transition={{ duration: 0.4, ease: EASE }} className="flex flex-col rounded-[26px] bg-white p-4 shadow-[0_24px_60px_-40px_rgba(7,42,43,.55)] sm:p-5">
      <div className="flex items-center gap-3.5">
        <span className="grid h-[68px] w-[56px] shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ background: a.tile }}>
          <span className="block h-[58px] w-[32px] translate-y-1"><Vial skin={skinFor(p)} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" /></span>
        </span>
        <div className="min-w-0">
          <p className="truncate text-[17px] font-extrabold tracking-[-0.02em]" style={{ color: T.ink }}>{p.name} <span className="text-[13px] font-medium" style={{ color: muted }}>{p.mg}</span></p>
          <p className="mt-0.5 text-[13px]" style={{ color: muted }}>Certificate of analysis</p>
        </div>
      </div>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-4 flex h-11 w-full items-center justify-between rounded-xl px-3.5 text-[13.5px] font-semibold transition-colors" style={{ background: open ? T.foam : T.mist, color: T.teal }}>
        What the certificate covers
        <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.3, ease: EASE }}><Icon d="M12 5v14M5 12h14" size={16} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
            {COVERS.map(([k, m], i) => (
              <motion.li key={k} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }} className="flex items-baseline justify-between gap-3 border-b px-1 py-2.5 text-[13.5px]" style={{ borderColor: "rgba(7,42,43,.07)", color: T.ink }}>
                <span className="font-semibold">{k}</span><span className="text-right" style={{ color: muted }}>{m}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <div className="mt-4 flex gap-2">
        <a href="#certificates" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[13.5px] font-bold text-white" style={{ background: T.ink }}>
          <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" size={16} /> Sample PDF
        </a>
        <AddButton p={p} ghost className="flex-1" />
      </div>
    </motion.div>
  );
}

function Certificates() {
  const [q, setQ] = useState("");
  const list = products.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 4);
  return (
    <section id="certificates" className="relative mt-24 scroll-mt-20 overflow-hidden py-20 sm:mt-32 sm:py-28" aria-labelledby="cert-title">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #DDF3EF 0%, #CDEBE6 100%)" }} aria-hidden />
      <div className="pointer-events-none absolute -top-40 left-1/2 size-[900px] -translate-x-1/2 rounded-full opacity-80" style={{ background: "radial-gradient(circle, rgba(255,255,255,.9), transparent 60%)" }} aria-hidden />
      <div className="relative mx-auto max-w-[1320px] px-4">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="cert-title" className={h2} style={{ color: T.ink }}>Certificates, lot by lot.</h2>
            <p className="mt-3 max-w-[480px] text-[15.5px]" style={{ color: muted }}>Each lot gets its own certificate. Open a card to see what the report covers, or search by compound.</p>
          </div>
          <label className="flex h-14 w-full items-center gap-3 rounded-full bg-white px-5 shadow-[0_12px_30px_-20px_rgba(7,42,43,.5)] focus-within:shadow-[0_0_0_2px_#0E7F7A] lg:w-[380px]">
            <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4" size={18} className="shrink-0 text-[#072A2B]" />
            <span className="sr-only">Search certificates by compound</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by compound" className="w-full bg-transparent text-[16px] outline-none placeholder:text-[#072A2B]/50" style={{ color: T.ink }} />
          </label>
        </div>
        <div className="-mx-4 mt-8 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-5">
          {list.map((p) => <div key={p.id} className="w-[84%] shrink-0 snap-center sm:w-auto"><CertCard p={p} /></div>)}
        </div>
        {list.length === 0 && (
          <div className="mt-10 rounded-[26px] bg-white/70 p-8 text-center">
            <p className="text-[17px] font-bold" style={{ color: T.ink }}>No compound matches &ldquo;{q}&rdquo;.</p>
            <button onClick={() => setQ("")} className="mt-3 h-11 rounded-full px-5 text-[14px] font-bold underline underline-offset-4" style={{ color: T.teal }}>Show all certificates</button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ bundles */

function Bundles() {
  const tiers = [{ n: 3, off: 10 }, { n: 5, off: 15 }, { n: 10, off: 20 }];
  const [sel, setSel] = useState(1);
  const t = tiers[sel];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const glowX = useTransform(scrollYProgress, [0, 1], ["-10%", "40%"]);
  return (
    <section id="bundles" className="mx-auto mt-24 max-w-[1320px] scroll-mt-24 px-4 sm:mt-32" aria-labelledby="bundle-title">
      <div ref={ref} className="relative isolate overflow-hidden rounded-[30px] px-5 py-12 text-white sm:rounded-[40px] sm:px-12 sm:py-16 lg:px-16" style={{ background: `linear-gradient(135deg, ${T.deep} 0%, #0B5654 55%, #0E7F7A 100%)` }}>
        <motion.div style={{ x: glowX }} className="pointer-events-none absolute -top-1/2 left-0 -z-10 size-[700px] rounded-full opacity-50" aria-hidden>
          <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, #8FD9CF 0%, transparent 60%)" }} />
        </motion.div>
        <div className="caustic pointer-events-none absolute inset-0 -z-10 opacity-40 mix-blend-screen" aria-hidden />
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="bundle-title" className="text-[32px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[46px]">Mix any compounds. Save on the set.</h2>
            <p className="mt-4 max-w-[420px] text-[16px] text-white/72">The discount applies to the whole cart once you reach the count, any compound and any size.</p>
            <div className="mt-8 flex h-[64px] items-end gap-1.5" aria-hidden>
              {Array.from({ length: 10 }).map((_, i) => (
                <motion.span key={i} className="block w-[18px] rounded-t-[5px] rounded-b-[3px] sm:w-[22px]" animate={{ height: i < t.n ? 52 : 14, opacity: i < t.n ? 1 : 0.25, backgroundColor: i < t.n ? T.aqua : "#ffffff" }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: i * 0.025 }} />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Bundle size">
            {tiers.map((x, i) => {
              const on = sel === i;
              return (
                <button key={x.n} role="radio" aria-checked={on} onClick={() => setSel(i)} className="relative rounded-[20px] p-3.5 text-left transition-colors duration-300 sm:rounded-[26px] sm:p-6" style={{ background: on ? "#fff" : "rgba(255,255,255,.08)", color: on ? T.ink : "#fff", boxShadow: on ? "0 30px 60px -30px rgba(0,0,0,.5)" : "inset 0 0 0 1px rgba(255,255,255,.14)" }}>
                  <p className="text-[12.5px] font-semibold opacity-70 sm:text-[13.5px]">{x.n}+ vials</p>
                  <p className="mt-5 text-[34px] font-extrabold leading-none tracking-[-0.05em] tabular-nums sm:mt-8 sm:text-[56px]">{x.off}%</p>
                  <p className="mt-1 text-[12.5px] font-semibold sm:text-[14px]">off the cart</p>
                  {on && <motion.span layoutId="c4-tier" className="absolute right-3 top-3 grid size-6 place-items-center rounded-full sm:right-4 sm:top-4" style={{ background: T.teal, color: "#fff" }}><Icon d="M5 12.5l4.5 4.5L19 7.5" size={14} /></motion.span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ footer */

function Footer() {
  const reduce = useReducedMotion();
  return (
    <footer className="mx-auto mt-24 max-w-[1320px] px-3 pb-3 sm:mt-32 sm:px-4 sm:pb-4">
      <div className="relative isolate overflow-hidden rounded-[30px] px-5 pt-12 text-white sm:rounded-[40px] sm:px-12 sm:pt-16" style={{ background: `radial-gradient(80% 60% at 85% 0%, #0E6A66 0%, transparent 60%), ${T.deep}` }}>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-[340px] text-[15px] text-white/68">New lots and restocks, in one short email when something changes.</p>
            <form className="mt-5 flex max-w-[400px] gap-1.5 rounded-full bg-white/10 p-1.5 focus-within:bg-white/15" onSubmit={(e) => e.preventDefault()}>
              <label className="sr-only" htmlFor="c4-email">Email address</label>
              <input id="c4-email" type="email" autoComplete="email" placeholder="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-[16px] text-white outline-none placeholder:text-white/55" />
              <button className="h-11 rounded-full px-5 text-[14px] font-bold" style={{ background: T.aqua, color: T.ink }}>Subscribe</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[["Shop", ["All compounds", "Bundles", "Supplies", "Wholesale"]], ["Quality", ["Certificates", "Reading a label", "Storage"]], ["Company", ["About", "Contact", "Affiliates"]], ["Help", ["Shipping", "Returns", "FAQ"]]].map(([h, ls]) => (
              <div key={h as string}>
                <p className="text-[13px] font-bold text-white/55">{h as string}</p>
                <ul className="mt-3 space-y-1">{(ls as string[]).map((l) => <li key={l}><a href="#" className="inline-block py-1 text-[14.5px] text-white/90 transition-colors hover:text-[#8FD9CF]">{l}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-14 border-t border-white/10 pt-6 text-[12.5px] leading-relaxed text-white/55">
          All Zythex Labs products are sold for laboratory research use only. Not for human or veterinary use, and not a drug, food or cosmetic. Buyers must be 21 or older. © 2026 Zythex Labs.
        </p>
        <div className="relative -mx-5 mt-8 overflow-hidden sm:-mx-12" aria-hidden>
          <motion.div initial={reduce ? false : { y: "45%", opacity: 0 }} whileInView={{ y: "0%", opacity: 1 }} viewport={{ once: true, margin: "0px 0px -40px 0px" }} transition={{ duration: 1.4, ease: EASE }} className="flex justify-center px-3 pb-2 sm:px-8">
            <Wordmark color={T.aqua} className="h-auto w-full max-w-[1240px] opacity-90" />
          </motion.div>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ page */

export default function TideRefined() {
  return (
    <CartProvider>
      <FilterProvider>
        <div
          className="c4 relative min-h-screen overflow-x-clip pb-1"
          style={{
            ["--font-display" as string]: "var(--font-jakarta)",
            fontFamily: "var(--font-jakarta), system-ui, sans-serif",
            background: `radial-gradient(1100px 700px at 100% 0%, #D3EFEA 0%, transparent 60%), radial-gradient(900px 700px at 0% 40%, #E3F4F1 0%, transparent 60%), ${T.mist}`,
            color: T.ink,
            ["--cart-bg" as string]: "#FFFFFF",
            ["--cart-ink" as string]: T.ink,
            ["--cart-muted" as string]: "rgba(7,42,43,.6)",
            ["--cart-line" as string]: "rgba(7,42,43,.1)",
            ["--cart-soft" as string]: T.mist,
            ["--cart-accent" as string]: T.ink,
            ["--cart-accent-ink" as string]: "#fff",
          }}
        >
          <PromoBar />
          <Nav />
          <main>
            <Hero />
            <Shop />
            <About />
            <LabelSteps />
            <Certificates />
            <Bundles />
          </main>
          <Footer />
          <CartDrawer thumb={(p) => <Vial skin={skinFor(p)} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" />} />
        </div>
      </FilterProvider>
    </CartProvider>
  );
}
