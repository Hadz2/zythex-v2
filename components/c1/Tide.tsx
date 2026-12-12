"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useState } from "react";
import { CartDrawer, CartProvider, useCart } from "@/components/cart/Cart";
import { CountUp, EASE, Magnetic, Marquee, Reveal, Tilt, useCountdown } from "@/components/fx";
import { Vial, type VialSkin } from "@/components/Vial";
import { byId, money, products, type Product } from "@/lib/products";

export const C = {
  ink: "#0B2A2C",
  teal: "#0E7F7A",
  tealDeep: "#0A3D3E",
  aqua: "#8FD9CF",
  mist: "#EEF6F5",
  apricot: "#F4A25E",
};

const skin: VialSkin = { capTop: "#11908A", capRing: "#aebfc1", glass: "frost", label: "#ffffff", ink: C.ink, band: C.teal, brand: "zythex", layout: "tide" };
export const skinFor = (p: Product): VialSkin => ({ ...skin, capTop: p.family === "signal" ? "#2E6F9E" : p.family === "cognitive" ? "#5B7F3A" : p.family === "longevity" ? "#C77A3A" : "#11908A", band: p.family === "signal" ? "#2E6F9E" : p.family === "cognitive" ? "#5B7F3A" : p.family === "longevity" ? "#C77A3A" : C.teal });

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5" aria-label="Zythex Labs">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="11" fill={light ? "#fff" : C.ink} />
        <path d="M10 10.5h14L11 23.5h13" stroke={light ? C.ink : "#fff"} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="24.5" cy="10.5" r="2.6" fill={C.aqua} />
      </svg>
      <span className="text-[22px] font-extrabold tracking-[-0.04em]" style={{ color: light ? "#fff" : C.ink }}>
        zythex<span className="ml-1 align-super text-[10px] font-semibold tracking-normal opacity-60">labs</span>
      </span>
    </span>
  );
}

function PromoBar() {
  const { d, h, m, s, pad } = useCountdown(52);
  return (
    <div className="relative z-30 text-white" style={{ background: C.tealDeep }}>
      <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-3 px-4 py-2.5 text-[13px] sm:gap-5">
        <span className="hidden rounded-full px-2.5 py-0.5 text-[11px] font-bold sm:inline" style={{ background: C.apricot, color: C.tealDeep }}>Winter restock</span>
        <span className="font-semibold">Buy 2, get a 3rd vial free</span>
        <span className="hidden opacity-70 md:inline">applied at checkout, no code</span>
        <span className="flex items-center gap-1 tabular-nums" aria-label="Offer ends in">
          {[[d, "d"], [h, "h"], [m, "m"], [s, "s"]].map(([v, u]) => (
            <span key={u as string} className="rounded-md bg-white/12 px-1.5 py-0.5 text-[12px] font-bold">{pad(v as number)}<span className="ml-px font-medium opacity-60">{u}</span></span>
          ))}
        </span>
        <a href="#shop" className="hidden font-semibold underline-offset-4 hover:underline sm:inline">Shop the restock</a>
      </div>
    </div>
  );
}

const links = ["Home", "Compounds", "Build a stack", "Lab reports", "Wholesale", "Support"];

function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-3 z-40 mx-auto mt-4 max-w-[1320px] px-4">
      <nav className="flex items-center justify-between gap-4 rounded-full border border-white/70 bg-white/70 py-2 pl-4 pr-2 shadow-[0_10px_40px_-12px_rgba(11,42,44,.18)] backdrop-blur-xl">
        <a href="#" className="shrink-0"><Logo /></a>
        <ul className="hidden items-center gap-1 rounded-full p-1 lg:flex" style={{ background: "rgba(11,42,44,.05)" }}>
          {links.map((l, i) => (
            <li key={l}>
              <a href={i === 1 ? "#shop" : i === 3 ? "#reports" : "#"} className={`block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors ${i === 0 ? "text-white" : "hover:bg-white"}`} style={i === 0 ? { background: C.ink } : { color: C.ink }}>
                {l}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <a href="#" className="hidden rounded-full px-4 py-2.5 text-[14px] font-semibold sm:block" style={{ color: C.ink }}>Sign in</a>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full py-2.5 pl-4 pr-3 text-[14px] font-semibold text-white" style={{ background: C.ink }} aria-label={`Open cart, ${count} items`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z M9 7a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            Cart
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold" style={{ background: C.aqua, color: C.ink }}>{count}</motion.span>
          </button>
          <button className="grid size-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menu" style={{ color: C.ink }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d={menu ? "M4 4l12 12M16 4L4 16" : "M3 6h14M3 14h14"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="mt-2 grid gap-1 rounded-3xl bg-white/95 p-2 shadow-xl backdrop-blur lg:hidden">
            {links.map((l) => <li key={l}><a href="#shop" onClick={() => setMenu(false)} className="block rounded-2xl px-4 py-3 font-semibold" style={{ color: C.ink }}>{l}</a></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}

function RingText() {
  const text = "independently tested · lot tracked · cold packed · research use only · ";
  return (
    <svg viewBox="0 0 400 400" className="spin-slow absolute inset-0 h-full w-full" aria-hidden>
      <defs><path id="tide-ring" d="M200,200 m-182,0 a182,182 0 1,1 364,0 a182,182 0 1,1 -364,0" /></defs>
      <text fontSize="12.5" fontWeight="700" letterSpacing="4.2" fill={C.ink} opacity="0.55" style={{ textTransform: "uppercase" }}>
        <textPath href="#tide-ring">{text.repeat(2)}</textPath>
      </text>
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
  const { add } = useCart();
  const hero = [byId("ghk-cu"), byId("bpc-157"), byId("tb-500")];

  return (
    <section
      className="relative mx-auto mt-6 max-w-[1320px] px-4"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      <div className="relative overflow-hidden rounded-[36px] px-6 pb-10 pt-6 sm:px-12 sm:pt-12 lg:px-16 lg:pb-16 lg:pt-16" style={{ background: "linear-gradient(160deg,#F7FBFB 0%,#E4F3F1 55%,#D3ECE8 100%)", boxShadow: "inset 0 1px 0 #fff, 0 30px 80px -40px rgba(11,42,44,.35)" }}>
        <div className="pointer-events-none absolute -right-40 -top-40 size-[640px] rounded-full opacity-70 blur-3xl" style={{ background: "radial-gradient(circle, #A6E3DA 0%, transparent 65%)" }} />
        <div className="pointer-events-none absolute -bottom-52 left-10 size-[520px] rounded-full opacity-50 blur-3xl" style={{ background: "radial-gradient(circle, #FFE1C6 0%, transparent 65%)" }} />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.02fr_1fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="inline-flex items-center gap-2 rounded-full bg-white px-1.5 py-1.5 pr-4 text-[13px] font-semibold shadow-sm" style={{ color: C.ink }}>
              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: C.teal }}>New</span>
              GHK-Cu lot ZX-2612 is in, tested at 99.86%
            </motion.div>
            <h1 className="mt-6 text-[40px] font-extrabold leading-[0.98] tracking-[-0.045em] sm:text-[60px] lg:text-[64px] xl:text-[70px]" style={{ color: C.ink }}>
              {["Research peptides,", "measured to the", "second decimal."].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span className="block" initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + i * 0.09, ease: EASE }} style={i === 2 ? { background: `linear-gradient(90deg, ${C.teal}, #36B3A6)`, WebkitBackgroundClip: "text", color: "transparent" } : undefined}>
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-6 max-w-[480px] text-[17px] leading-relaxed" style={{ color: "rgba(11,42,44,.72)" }}>
              Every Zythex lot is sequenced by HPLC and LC-MS before it ships, and the report is published with the batch number on your vial.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8, ease: EASE }} className="mt-7 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href="#shop" className="group inline-flex items-center gap-3 rounded-full py-4 pl-7 pr-2 text-[15px] font-bold text-white" style={{ background: C.ink }}>
                  Shop compounds
                  <span className="grid size-9 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-45deg]" style={{ background: C.aqua, color: C.ink }}>
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                  </span>
                </a>
              </Magnetic>
              <a href="#reports" className="rounded-full border bg-white/60 px-6 py-4 text-[15px] font-bold backdrop-blur" style={{ color: C.ink, borderColor: "rgba(11,42,44,.12)" }}>View lab reports</a>
            </motion.div>

            <dl className="mt-10 grid max-w-[520px] grid-cols-3 gap-4 border-t pt-6" style={{ borderColor: "rgba(11,42,44,.1)" }}>
              {[["99.6%", "average purity across 2026 lots"], ["24 h", "dispatch on weekday orders"], ["2", "independent labs per lot"]].map(([v, l]) => (
                <div key={l}>
                  <dt className="text-[26px] font-extrabold tracking-[-0.03em]" style={{ color: C.ink }}>{v}</dt>
                  <dd className="mt-1 text-[12.5px] leading-snug" style={{ color: "rgba(11,42,44,.6)" }}>{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* product stage */}
          <div className="relative order-first mx-auto aspect-square w-full max-w-[380px] sm:max-w-[560px] lg:order-none">
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.3, ease: EASE }} className="absolute inset-[6%]">
              <RingText />
              <motion.div style={back} className="absolute inset-[11%] rounded-full" >
                <div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle at 35% 30%, #F2FFFC 0%, #BDEBE3 38%, #7CCFC3 80%, #5DBDB0 100%)", boxShadow: "inset -20px -30px 60px rgba(14,127,122,.35), inset 20px 20px 50px rgba(255,255,255,.8), 0 40px 80px -30px rgba(14,127,122,.55)" }} />
              </motion.div>
            </motion.div>

            <div className="absolute inset-0 flex items-end justify-center pb-[13%]">
              <motion.div style={back} className="-mr-8 w-[31%] -translate-y-[7%]">
                <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1, delay: 0.35, ease: EASE }}>
                  <Vial skin={skinFor(hero[2])} name={hero[2].name} mg={hero[2].mg} lot={hero[2].lot} className="w-full drop-shadow-xl" />
                </motion.div>
              </motion.div>
              <motion.div style={front} className="relative z-10 w-[42%]">
                <motion.div initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1, delay: 0.25, ease: EASE }}>
                  <Vial skin={skinFor(hero[0])} name={hero[0].name} mg={hero[0].mg} lot={hero[0].lot} className="w-full drop-shadow-2xl" />
                </motion.div>
              </motion.div>
              <motion.div style={mid} className="-ml-8 w-[31%] -translate-y-[3%]">
                <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1, delay: 0.45, ease: EASE }}>
                  <Vial skin={skinFor(hero[1])} name={hero[1].name} mg={hero[1].mg} lot={hero[1].lot} className="w-full drop-shadow-xl" />
                </motion.div>
              </motion.div>
            </div>

            <motion.div style={front} className="absolute -left-3 -top-[4%] z-20 sm:-left-8 sm:top-[2%]">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.8, ease: EASE }} className="w-[132px] origin-top-left scale-90 rounded-2xl bg-white/90 p-3 sm:w-[168px] sm:scale-100 sm:p-3.5 shadow-[0_20px_50px_-18px_rgba(11,42,44,.35)] backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: C.teal }}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><circle cx="6" cy="6" r="6" fill="currentColor" /><path d="M3.4 6.2l1.7 1.6 3.4-3.4" stroke="#fff" strokeWidth="1.4" fill="none" /></svg>
                HPLC verified
              </p>
              <p className="mt-1 text-[28px] font-extrabold tracking-[-0.04em]" style={{ color: C.ink }}><CountUp to={99.86} decimals={2} suffix="%" /></p>
              <p className="text-[11px] leading-snug" style={{ color: "rgba(11,42,44,.6)" }}>GHK-Cu · Lot ZX-2612-G<br />Tested Dec 02, 2026</p>
              <a href="#reports" className="mt-2 inline-block text-[11.5px] font-bold" style={{ color: C.teal }}>Open report</a>
            </motion.div>
            </motion.div>

            <motion.div style={mid} className="absolute bottom-[5%] right-0 z-20">
            <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.05, duration: 0.8, ease: EASE }} onClick={() => add("ghk-cu")} className="flex items-center gap-3 rounded-full bg-white/90 py-2 pl-2 pr-4 text-left shadow-[0_20px_50px_-18px_rgba(11,42,44,.35)] backdrop-blur">
              <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: C.ink }}>+</span>
              <span>
                <span className="block text-[13px] font-bold" style={{ color: C.ink }}>GHK-Cu 50 mg</span>
                <span className="block text-[12px]" style={{ color: "rgba(11,42,44,.6)" }}>{money(34)} · add to cart</span>
              </span>
            </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Ticker() {
  const items = ["HPLC and LC-MS on every lot", "Report number printed on the vial", "Cold-packed, tracked shipping", "Free 2-day shipping over $150", "Bacteriostatic water included over $200", "Same-day dispatch before 2 pm ET"];
  return (
    <div className="mx-auto mt-6 max-w-[1320px] px-4">
      <Marquee speed={46} className="rounded-full bg-white/70 py-3.5 backdrop-blur">
        {items.map((t) => (
          <span key={t} className="mx-6 flex items-center gap-3 whitespace-nowrap text-[14px] font-semibold" style={{ color: C.ink }}>
            <span className="size-1.5 rounded-full" style={{ background: C.teal }} />{t}
          </span>
        ))}
      </Marquee>
    </div>
  );
}

const families = [
  { id: "all", label: "All compounds" },
  { id: "repair", label: "Tissue repair" },
  { id: "signal", label: "GH signalling" },
  { id: "longevity", label: "Longevity" },
  { id: "cognitive", label: "Cognitive" },
] as const;

function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const s = skinFor(p);
  return (
    <motion.article layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, ease: EASE }} className="group">
      <Tilt className="relative overflow-hidden rounded-[22px] p-1.5 sm:rounded-[28px] sm:p-3" max={6}>
        <div className="relative grid aspect-[4/4.3] place-items-center overflow-hidden rounded-[22px]" style={{ background: `radial-gradient(120% 90% at 50% 100%, ${s.band}33 0%, transparent 60%), linear-gradient(180deg,#FFFFFF 0%,#EAF5F3 100%)` }}>
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(400px circle at var(--gx) var(--gy), rgba(255,255,255,.7), transparent 40%)" }} />
          {p.tag && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold shadow-sm" style={{ color: C.ink }}>{p.tag}</span>}
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: `${C.teal}14`, color: C.teal }}>{p.purity}%</span>
          <div className="w-[50%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-2 group-hover:scale-[1.04]" style={{ transform: "translateZ(40px)" }}>
            <Vial skin={s} name={p.name} mg={p.mg} lot={p.lot} className="w-full drop-shadow-xl" />
          </div>
        </div>
        <div className="flex flex-col gap-3 px-1.5 pb-1 pt-3 sm:flex-row sm:items-end sm:justify-between sm:gap-2 sm:px-2 sm:pt-4">
          <div>
            <h3 className="text-[16px] font-extrabold tracking-[-0.02em] sm:text-[18px]" style={{ color: C.ink }}>{p.name}</h3>
            <p className="text-[12.5px]" style={{ color: "rgba(11,42,44,.55)" }}>{p.mg}<span className="hidden sm:inline"> · lot {p.lot}</span></p>
            <p className="mt-2 text-[16px] font-bold" style={{ color: C.ink }}>
              {money(p.price)} {p.compare && <span className="ml-1 text-[13px] font-medium line-through opacity-40">{money(p.compare)}</span>}
            </p>
          </div>
          <button onClick={() => add(p.id)} className="flex h-11 items-center justify-center gap-2 rounded-full px-4 text-[13px] font-bold text-white transition-transform active:scale-95" style={{ background: C.ink }} aria-label={`Add ${p.name} to cart`}>
            <span className="text-[16px] leading-none">+</span> Add
          </button>
        </div>
      </Tilt>
    </motion.article>
  );
}

function Shop() {
  const [f, setF] = useState<(typeof families)[number]["id"]>("all");
  const list = products.filter((p) => f === "all" || p.family === f);
  return (
    <section id="shop" className="mx-auto mt-24 max-w-[1320px] scroll-mt-28 px-4">
      <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-[14px] font-bold" style={{ color: C.teal }}>Research-grade catalogue</p>
          <h2 className="mt-2 text-[40px] font-extrabold leading-none tracking-[-0.04em] sm:text-[52px]" style={{ color: C.ink }}>Shop compounds</h2>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by research area">
          {families.map((x) => (
            <button key={x.id} role="tab" aria-selected={f === x.id} onClick={() => setF(x.id)} className="relative rounded-full px-4 py-2.5 text-[14px] font-semibold" style={{ color: f === x.id ? "#fff" : C.ink }}>
              {f === x.id && <motion.span layoutId="tide-tab" className="absolute inset-0 rounded-full" style={{ background: C.ink }} transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              {f !== x.id && <span className="absolute inset-0 rounded-full bg-white/70" />}
              <span className="relative">{x.label}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <motion.div layout className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">{list.map((p) => <ProductCard key={p.id} p={p} />)}</AnimatePresence>
      </motion.div>
    </section>
  );
}

function Stacks() {
  const { add } = useCart();
  return (
    <section className="mx-auto mt-24 grid max-w-[1320px] gap-5 px-4 lg:grid-cols-[1.35fr_1fr]">
      <Reveal className="relative overflow-hidden rounded-[32px] p-8 text-white sm:p-10" >
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${C.tealDeep} 0%, #0E5F5C 60%, #138A82 100%)` }} />
        <div className="pointer-events-none absolute -right-20 -top-24 size-[420px] rounded-full opacity-40 blur-2xl" style={{ background: "radial-gradient(circle, #9BE5DA, transparent 60%)" }} />
        <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <span className="rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: C.apricot, color: C.tealDeep }}>Save 15%</span>
            <h3 className="mt-5 text-[34px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[42px]">Build a 3-vial research stack</h3>
            <p className="mt-3 max-w-[380px] text-[15px] text-white/70">Pick any three compounds, mix sizes freely. Ships in one cold pack with every lot report.</p>
            <button onClick={() => { add("bpc-157"); add("tb-500"); add("ghk-cu"); }} className="mt-7 rounded-full bg-white px-6 py-3.5 text-[14px] font-bold" style={{ color: C.ink }}>Start with the repair stack</button>
          </div>
          <div className="flex items-end justify-center">
            {[byId("tb-500"), byId("bpc-157"), byId("ghk-cu")].map((p, i) => (
              <div key={p.id} className={`float-y w-[92px] sm:w-[110px] ${i === 1 ? "z-10 -mx-4 w-[110px] sm:w-[132px]" : ""}`} style={{ animationDelay: `${i * 0.7}s` }}>
                <Vial skin={skinFor(p)} name={p.name} mg={p.mg} className="w-full drop-shadow-2xl" />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08} className="relative overflow-hidden rounded-[32px] p-8 sm:p-10" >
        <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#FFF4EA 0%,#FFE4CC 100%)" }} />
        <div className="relative flex h-full flex-col">
          <span className="w-fit rounded-full bg-white px-3 py-1 text-[12px] font-bold" style={{ color: "#B5622A" }}>Included over $200</span>
          <h3 className="mt-5 text-[30px] font-extrabold leading-[1.05] tracking-[-0.03em]" style={{ color: C.ink }}>Bacteriostatic water, on us</h3>
          <p className="mt-3 text-[15px]" style={{ color: "rgba(11,42,44,.65)" }}>A 10 ml vial of 0.9% benzyl alcohol water is added to every order over $200, automatically.</p>
          <div className="mt-auto pt-8">
            <div className="h-2 overflow-hidden rounded-full bg-white">
              <motion.div className="h-full rounded-full" style={{ background: C.apricot }} initial={{ width: 0 }} whileInView={{ width: "64%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
            </div>
            <p className="mt-2 text-[13px] font-semibold" style={{ color: C.ink }}>Most researchers reach it with two vials and a stack.</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Why() {
  const pillars = [
    { t: "Tested twice, by two labs", d: "HPLC purity and LC-MS identity from independent labs, not one report reused across batches.", i: "M4 12h4l2-6 4 12 2-6h4" },
    { t: "Your lot, your report", d: "The report number on the label opens the exact certificate for the vial in your hand.", i: "M6 4h9l3 3v13H6z M9 11h6 M9 15h6" },
    { t: "Packed cold, shipped fast", d: "Insulated mailers with cold packs, tracked from our lab to your bench in two days.", i: "M12 3v18 M5 7l14 10 M19 7L5 17" },
  ];
  return (
    <section className="mx-auto mt-24 max-w-[1320px] px-4">
      <div className="relative overflow-hidden rounded-[36px] bg-white px-6 py-14 sm:px-12 lg:px-16">
        <div className="pointer-events-none absolute inset-x-0 -top-40 mx-auto size-[700px] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(circle, #DDF3EF 0%, transparent 60%)" }} />
        <div className="relative grid gap-12">
          <Reveal className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
            <p className="text-[14px] font-bold" style={{ color: C.teal }}>Why Zythex</p>
            <h2 className="mt-2 max-w-[620px] text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[48px]" style={{ color: C.ink }}>Clean compounds you can trace back to the bench.</h2>
            </div>
            <p className="max-w-[420px] text-[16px] leading-relaxed" style={{ color: "rgba(11,42,44,.65)" }}>We started Zythex because researchers deserve to see the data before they order, not after. So we publish all of it.</p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.08}>
                <div className="h-full rounded-[26px] p-7" style={{ background: C.mist }}>
                  <span className="grid size-12 place-items-center rounded-2xl bg-white shadow-sm" style={{ color: C.teal }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden><path d={p.i} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  <h3 className="mt-6 text-[18px] font-extrabold leading-tight tracking-[-0.02em]" style={{ color: C.ink }}>{p.t}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed" style={{ color: "rgba(11,42,44,.62)" }}>{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Reports() {
  const [q, setQ] = useState("");
  const rows = products.filter((p) => (p.name + p.lot).toLowerCase().includes(q.toLowerCase()));
  return (
    <section id="reports" className="mx-auto mt-24 max-w-[1320px] scroll-mt-28 px-4">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] [&>*]:min-w-0">
        <Reveal>
          <p className="text-[14px] font-bold" style={{ color: C.teal }}>Quality and testing</p>
          <h2 className="mt-2 text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-[48px]" style={{ color: C.ink }}>Every lot, on the record.</h2>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed" style={{ color: "rgba(11,42,44,.65)" }}>Search by compound or the lot number printed on your vial. A product without a published report is marked as pending until it is.</p>
          <ol className="mt-8 space-y-4">
            {[["Synthesised", "Solid-phase synthesis, lyophilised in a clean room."], ["Tested", "HPLC purity and LC-MS mass confirmation, two labs."], ["Released", "Report published before the lot goes on sale."]].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: C.ink }}>{i + 1}</span>
                <span><span className="block font-bold" style={{ color: C.ink }}>{t}</span><span className="text-[14px]" style={{ color: "rgba(11,42,44,.6)" }}>{d}</span></span>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="rounded-[30px] bg-white p-3 shadow-[0_30px_80px_-40px_rgba(11,42,44,.35)]">
            <label className="flex items-center gap-3 rounded-full px-5 py-3.5" style={{ background: C.mist }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden style={{ color: C.ink }}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              <span className="sr-only">Search reports</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search compound or lot number" className="w-full bg-transparent text-[15px] outline-none placeholder:text-[#0B2A2C]/40" style={{ color: C.ink }} />
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-[12px] font-semibold" style={{ color: C.ink }}>{rows.length} reports</span>
            </label>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-[14px]" style={{ color: C.ink }}>
                <thead>
                  <tr className="text-[12px] font-semibold" style={{ color: "rgba(11,42,44,.5)" }}>
                    <th className="px-5 py-3 font-semibold">Compound</th><th className="py-3 font-semibold">Lot</th><th className="py-3 font-semibold">HPLC purity</th><th className="py-3 font-semibold">Tested</th><th className="px-5 py-3 text-right font-semibold">Report</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} className="border-t transition-colors hover:bg-[#F3FAF9]" style={{ borderColor: "rgba(11,42,44,.07)" }}>
                      <td className="px-5 py-3.5 font-bold">{p.name} <span className="font-normal opacity-50">{p.mg}</span></td>
                      <td className="py-3.5 tabular-nums opacity-70">{p.lot}</td>
                      <td className="py-3.5"><span className="rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums" style={{ background: `${C.teal}14`, color: C.teal }}><CountUp to={p.purity} decimals={2} suffix="%" /></span></td>
                      <td className="py-3.5 opacity-70">{p.tested}</td>
                      <td className="px-5 py-3.5 text-right"><a href="#reports" className="font-bold" style={{ color: C.teal }}>View</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto mt-24 max-w-[1320px] px-4 pb-4">
      <div className="relative overflow-hidden rounded-[36px] px-6 pb-8 pt-14 text-white sm:px-12" style={{ background: C.tealDeep }}>
        <div className="pointer-events-none absolute -bottom-40 -right-20 size-[520px] rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, #8FD9CF, transparent 60%)" }} />
        <div className="relative grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-[340px] text-[15px] text-white/65">Restock alerts and new lot reports, about twice a month.</p>
            <form className="mt-5 flex max-w-[380px] gap-2 rounded-full bg-white/10 p-1.5" onSubmit={(e) => e.preventDefault()}>
              <label className="sr-only" htmlFor="tide-email">Email</label>
              <input id="tide-email" type="email" placeholder="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-white outline-none placeholder:text-white/45" />
              <button className="rounded-full px-5 py-2.5 text-[14px] font-bold" style={{ background: C.aqua, color: C.ink }}>Subscribe</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[["Shop", ["All compounds", "Research stacks", "Supplies", "Wholesale"]], ["Quality", ["Lab reports", "Testing process", "Storage guide"]], ["Company", ["About", "Contact", "Affiliates"]], ["Help", ["Shipping", "Returns", "FAQ"]]].map(([h, ls]) => (
              <div key={h as string}>
                <p className="text-[13px] font-bold text-white/50">{h as string}</p>
                <ul className="mt-3 space-y-2 text-[14px]">{(ls as string[]).map((l) => <li key={l}><a href="#" className="hover:underline">{l}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <p className="relative mt-14 border-t border-white/10 pt-6 text-[12px] leading-relaxed text-white/45">
          All Zythex Labs products are sold for in vitro laboratory research only. Not for human or veterinary use, not a drug, food or cosmetic, and not evaluated by the FDA. Buyers must be 21 or older. © 2026 Zythex Labs.
        </p>
      </div>
    </footer>
  );
}

export default function Tide() {
  return (
    <CartProvider>
      <div
        className="relative min-h-screen overflow-x-clip pb-2"
        style={{
          ["--font-display" as string]: "var(--font-jakarta)",
          fontFamily: "var(--font-jakarta), system-ui, sans-serif",
          background: `radial-gradient(1200px 700px at 85% -10%, #D2EFEA 0%, transparent 60%), radial-gradient(900px 600px at -10% 30%, #E8F6F3 0%, transparent 60%), ${C.mist}`,
          color: C.ink,
          ["--cart-bg" as string]: "#FFFFFF",
          ["--cart-ink" as string]: C.ink,
          ["--cart-muted" as string]: "rgba(11,42,44,.55)",
          ["--cart-line" as string]: "rgba(11,42,44,.1)",
          ["--cart-soft" as string]: C.mist,
          ["--cart-accent" as string]: C.ink,
          ["--cart-accent-ink" as string]: "#fff",
        }}
      >
        <PromoBar />
        <Nav />
        <main>
          <Hero />
          <Ticker />
          <Shop />
          <Stacks />
          <Why />
          <Reports />
        </main>
        <Footer />
        <CartDrawer thumb={(p) => <Vial skin={skinFor(p)} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" />} />
      </div>
    </CartProvider>
  );
}
