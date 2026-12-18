"use client";

// Concept 5 v2 · forked from Concept 5 Final (components/c5f), which stays unchanged.
// This round: option-5 ripple hero with floating vials and particles, the grouped mobile menu,
// the two-stop cart, "Questions, answered." with a searchable FAQ page, and the Launch Case preview.
// Every business fact comes from ./config.ts.

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { memo, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import { BRAND, CATALOG, FLOW, FAQ, LAB, LINKS, SALE, SHIPPING, byCompound, money, type Compound } from "./config";
import { WP, liveVariant, productHref } from "./site";
import { ReportModal, hasReport } from "./ReportModal";
import { CartDrawer, CartProvider, saleLive, useCart } from "./cart";
import { MixMatch } from "./MixMatch";
import { Pouch } from "./Pouch";
import { Rack, inCat, type Cat } from "./Rack";
import { useSafeReduce } from "./useSafeReduce";
import { Particles } from "./Particles";
import { MobileMenu } from "./MobileMenu";
import { FaqSection, FaqPage } from "./Faq";
import { LaunchCase } from "./LaunchCase";
import { Footer } from "./Footer";
import { CertificateScan } from "./LabResults";
import { I, Icon, Logo, T, VialImg, h2 } from "./ui";
import { GradientWave } from "@/components/ui/gradient-wave";
import { MotionFx } from "./MotionFx";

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

/** Announcement bar: one continuous, seamless scroll of store messages. Pauses on hover or touch;
 *  reduced motion shows the first message, still. */
function PromoBar() {
  const msgs = SALE.active
    ? [
        <><b className="font-bold">{WP ? "BOGO on every vial" : "BOGO on every peptide"}</b> · ends {SALE.endsLabel}</>,
        <>Free GHK-Cu on orders <b className="font-bold">${SALE.gift.threshold}+</b></>,
        <>Free shipping on orders <b className="font-bold">${SHIPPING.freeOver}+</b></>,
        <>Order by <b className="font-bold">2 PM CT</b> for same-day dispatch</>,
        <>A published lab report for every lot</>,
      ]
    : [
        <>Free shipping on orders <b className="font-bold">${SHIPPING.freeOver}+</b></>,
        <>Order by <b className="font-bold">2 PM CT</b> for same-day dispatch</>,
        <>A published lab report for every lot</>,
      ];
  const run = (hidden: boolean) => (
    <span className="v3-mq-run" aria-hidden={hidden || undefined}>
      {msgs.map((m, i) => <span key={i} className="v3-mq-item"><span>{m}</span></span>)}
    </span>
  );
  return (
    <div className="relative z-30 text-white" style={{ background: T.deep }}>
      <a href={LINKS.shop} className="v3-mq block overflow-hidden py-2.5 text-[13px]" aria-label={SALE.active ? `Sale: buy one, get one free, ends ${SALE.endsLabel}. Shop now.` : `Free shipping on orders $${SHIPPING.freeOver}+. Shop now.`}>
        <span className="v3-mq-track" aria-hidden>{run(false)}{run(true)}</span>
      </a>
    </div>
  );
}

const NAV: [string, string][] = ([["Shop", LINKS.shop], ["Lab Results", LINKS.labResults], ["Mix & Match", LINKS.mixMatch], ["Membership", LINKS.membership], ["FAQ", LINKS.faq]] as [string, string][]).filter(([, h]) => h);

function Nav() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  // slide the floating nav away once the footer reaches the top, so no glass pill floats over it
  const [overFooter, setOverFooter] = useState(false);
  useEffect(() => {
    const f = document.querySelector("footer"); if (!f) return;
    const on = () => setOverFooter(f.getBoundingClientRect().top < 96);
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  // hide & return: slides away while you scroll down the page, comes back the moment you scroll up
  const [away, setAway] = useState(false);
  useEffect(() => {
    let last = scrollY, raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = scrollY, d = y - last;
        if (y < 160 || d < -6) setAway(false);
        else if (d > 6) setAway(true);
        if (Math.abs(d) > 6 || y < 160) last = y;
      });
    };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);
  const hide = (overFooter || away) && !menu;
  return (
    <header className={`sticky top-3 z-40 mx-auto mt-4 max-w-[1320px] px-3 transition-[transform,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:duration-0 sm:px-4 ${hide ? "pointer-events-none -translate-y-[130%] opacity-0" : ""}`} inert={hide}>
      <nav aria-label="Main" className="flex items-center justify-between gap-3 rounded-full border border-white/70 bg-white/80 py-2 pl-5 pr-2 shadow-[0_10px_40px_-12px_rgba(11,42,44,.18)] backdrop-blur-xl">
        <a href={LINKS.home} className="flex h-11 shrink-0 items-center" aria-label="Zythex Labs home"><Logo className="h-[22px] w-auto sm:h-[26px]" /></a>
        <ul className="hidden items-center gap-1 rounded-full p-1 lg:flex" style={{ background: "rgba(11,42,44,.05)" }}>
          {NAV.map(([l, h]) => (
            <li key={l}><a href={h} className="block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors hover:bg-white" style={{ color: T.ink }}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <a href={LINKS.account} className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-white sm:grid" aria-label="My account" style={{ color: T.ink }}><Icon d={I.user} size={19} /></a>
          <button data-cart-target onClick={() => setOpen(true)} className="zb flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[14px] font-semibold transition-transform active:scale-[.97]" aria-label={`Open cart, ${count} items`}>
            <Icon d={I.bag} size={16} />
            <span className="hidden min-[360px]:inline">Cart</span>
            <motion.span key={count} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="grid h-7 min-w-7 place-items-center rounded-full px-1 text-[12px] font-bold tabular-nums" style={{ background: T.aqua, color: T.ink }}>{count}</motion.span>
          </button>
          <button className="grid size-11 place-items-center rounded-full lg:hidden" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-label="Menu" style={{ color: T.ink }}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><motion.path initial={false} animate={{ d: menu ? "M4 4l12 12M16 4L4 16" : "M3 7h14M3 13h14" }} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
      </nav>
      <MobileMenu open={menu} onClose={closeMenu} />
    </header>
  );
}

/* ------------------------------------------------------------------ hero */

function Dial() {
  const ticks = Array.from({ length: 72 }, (_, i) => i);
  const r = (v: number) => Math.round(v * 100) / 100;
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
      <g>
        <circle cx="200" cy="200" r="192" fill="none" stroke={T.ink} strokeOpacity="0.1" />
        {ticks.map((i) => {
          const long = i % 6 === 0, a = (i * 5 * Math.PI) / 180, r2 = long ? 178 : 185;
          return <line key={i} x1={r(200 + 192 * Math.cos(a))} y1={r(200 + 192 * Math.sin(a))} x2={r(200 + r2 * Math.cos(a))} y2={r(200 + r2 * Math.sin(a))} stroke={T.ink} strokeOpacity={long ? 0.32 : 0.14} strokeWidth={long ? 1.4 : 1} />;
        })}
      </g>
    </svg>
  );
}

/** Hero background: the brand's mist, aqua and teal tints, with one warm wave from the old peach glow. */
const HERO_WAVE = ["#E6F4F1", "#BFE7E0", "#F7FBFB", "#FFE7D2", "#93D8CD"];
const HERO_DEFORM = { incline: 0.35, noiseAmp: 220, noiseFlow: 4 };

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
    { c: r3, s: back, w: "w-[30%]", cls: "-mr-[7%] -translate-y-[7%]", d: 0.45, f: { amp: "6px", dur: "6.6s", delay: "-2.2s" } },
    { c: bpc, s: front, w: "w-[38%]", cls: "relative z-10", d: 0.25, f: { amp: "8px", dur: "6.5s", delay: "0s" } },
    { c: ghk, s: mid, w: "w-[30%]", cls: "-ml-[7%] -translate-y-[3%]", d: 0.35, f: { amp: "6px", dur: "6.8s", delay: "-4.4s" } },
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
      aria-labelledby="v3-hero"
    >
      <div className="relative overflow-hidden rounded-[32px] px-5 pb-8 pt-5 sm:rounded-[36px] sm:px-12 sm:pt-12 lg:px-16 lg:pb-16 lg:pt-16" style={{ background: "linear-gradient(160deg,#F7FBFB 0%,#E4F3F1 55%,#D3ECE8 100%)", boxShadow: "inset 0 1px 0 #fff, 0 30px 80px -40px rgba(11,42,44,.35)" }}>
        <GradientWave colors={HERO_WAVE} noiseSpeed={0.000007} deform={HERO_DEFORM} />
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spot }} aria-hidden />
        <Particles />

        <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[1.08fr_1fr] lg:gap-12 [&>*]:min-w-0">
          <div>
            {SALE.active && (
              <motion.a href={LINKS.mixMatch} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE }} className="hidden max-w-full items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-semibold shadow-sm transition-shadow hover:shadow-md sm:inline-flex" style={{ color: T.ink }}>
                <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white" style={{ background: T.teal }}>Sale</span>
                <span className="truncate">{WP ? `Buy one, get one free until ${SALE.endsLabel}` : "Buy one, get one free on every peptide"}</span>
              </motion.a>
            )}
            <h1 id="v3-hero" className="text-[clamp(28px,9.4vw,46px)] font-extrabold leading-[0.98] tracking-[-0.045em] sm:mt-6 sm:text-[60px] lg:text-[50px] xl:text-[64px]" style={{ color: T.ink }}>
              {/* word rise: each word slides up out of its own mask, a beat after the one before */}
              {["Research peptides,", "made for the", "modern lab."].map((line, i, all) => {
                const before = all.slice(0, i).join(" ").split(" ").filter(Boolean).length;
                return (
                  <span key={line} className="block whitespace-nowrap" style={i === 2 ? { color: T.teal } : undefined}>
                    {line.split(" ").map((w, j) => (
                      <span key={j} className="inline-block overflow-hidden pb-1 align-top">
                        <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.12 + (before + j) * 0.06, ease: EASE }}>{w}</motion.span>
                        {j < line.split(" ").length - 1 && "\u00a0"}
                      </span>
                    ))}
                  </span>
                );
              })}
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? { duration: 0 } : { delay: 0.5, duration: 0.8 }} className="mt-3.5 max-w-[470px] text-[15.5px] leading-relaxed sm:mt-6 sm:text-[17px]" style={{ color: T.muted }}>
              Lyophilised research compounds with a published lab report for every lot. Same-day dispatch before 2 PM CT. For laboratory research use only.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { delay: 0.6, duration: 0.8, ease: EASE }} className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7">
              <a href={LINKS.shop} className="zb group inline-flex h-14 items-center gap-3 rounded-full pl-7 pr-2 text-[15px] font-bold">
                Shop compounds
                <span className="grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-45deg]" style={{ background: T.aqua, color: T.ink }}><Icon d={I.arrow} size={15} /></span>
              </a>
              <a href="#certificates" className="zb2 hidden h-14 items-center rounded-full px-6 text-[15px] font-bold min-[400px]:inline-flex">Lab results</a>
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
              <motion.div style={back} className="absolute inset-[11%] overflow-hidden rounded-full" >
                {/* option 5 ripple texture: rotates once every FLOW.heroRotateS seconds; ticks and lighting stay still */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/c5v/hero/ripple-disc.webp" srcSet="/c5v/hero/ripple-disc-sm.webp 640w, /c5v/hero/ripple-disc.webp 1200w" sizes="(min-width: 640px) 420px, 260px" alt="" width={1200} height={1200} draggable={false} className="v3-rotate block h-full w-full select-none" style={{ ["--rot" as string]: `${FLOW.heroRotateS}s` }} />
                {/* stationary light: soft top-left sheen and teal rim, never rotates */}
                <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 34% 28%, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 46%), radial-gradient(circle at 50% 50%, transparent 62%, rgba(14,127,122,.22) 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6), 0 40px 80px -30px rgba(14,127,122,.5)" }} />
              </motion.div>
            </motion.div>
            <div className="absolute inset-0 flex items-end justify-center pb-[12%]">
              {trio.map(({ c, s, w, cls, d, f }) => {
                const vars = { ["--amp" as string]: f.amp, ["--dur" as string]: f.dur, ["--delay" as string]: f.delay };
                return (
                  <motion.div key={c.id} style={s} className={`relative ${w} ${cls}`}>
                    {/* contact shadow: grows as the vial sinks, shrinks as it rises (same timing) */}
                    <div aria-hidden className="v3-shadow absolute -bottom-[5%] left-[14%] h-[7%] w-[72%] rounded-[50%]" style={{ ...vars, background: "radial-gradient(closest-side, rgba(10,61,62,.32), transparent)" }} />
                    <motion.div initial={{ y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { duration: 1.1, delay: d, ease: EASE }}>
                      <div className="v3-float" style={vars}>
                        <VialImg src={c.variants[0].image} alt={`${c.name} ${c.variants[0].strength} vial`} eager sizes="(min-width: 640px) 210px, 40vw" className="h-auto w-full drop-shadow-[0_22px_20px_rgba(11,42,44,.22)]" />
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
            {SALE.active && (
              <motion.div style={front} className="absolute -left-8 top-[1%] z-20 hidden sm:block xl:-left-12">
                <motion.a href={LINKS.mixMatch} initial={{ rotate: -8, y: -30, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 14, delay: 0.7 }} className="block w-[112px] origin-top-left rounded-[16px] bg-white px-3 pb-2.5 pt-2 shadow-[0_24px_50px_-18px_rgba(11,42,44,.45)] max-[359px]:scale-[.84] sm:w-[160px] sm:rounded-[22px] sm:px-4 sm:pb-4 sm:pt-3.5" style={{ color: T.ink }}>
                  <p className="text-[11px] font-bold sm:text-[12.5px]" style={{ color: T.teal }}>{WP ? `Until ${SALE.endsLabel}` : "On every peptide"}</p>
                  <p className="mt-0.5 text-[30px] font-extrabold leading-none tracking-[-0.05em] sm:text-[46px]">BOGO</p>
                  <p className="mt-2 border-t border-dashed pt-2 text-[10.5px] font-medium leading-snug sm:text-[11.5px]" style={{ borderColor: "rgba(11,42,44,.2)", color: T.muted }}>{WP ? "Cheaper vial of each pair free" : "Same compound and strength"}</p>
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
      <span className="zb grid size-9 place-items-center rounded-full"><Icon d={I.plus} size={15} /></span>
      <span>
        <span className="block text-[12.5px] font-bold sm:text-[13px]" style={{ color: T.ink }}>{c.name} {v.strength}</span>
        <span className="block text-[11.5px] sm:text-[12px]" style={{ color: T.muted }}>{money(v.price)} · add to cart</span>
      </span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ featured products */

export const Card = memo(function Card({ c, grid = false }: { c: Compound; grid?: boolean }) {
  const { add } = useCart();
  const [sku, setSku] = useState(c.variants[0].sku);
  const [done, setDone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [live, setLive] = useState(SALE.active);
  const [report, setReport] = useState(false);
  useEffect(() => { setMounted(true); setLive(saleLive()); }, []);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1600); return () => clearTimeout(t); }, [done]);
  // live price/stock per strength from WooCommerce (after mount, so hydration matches the static build)
  const info = (s: string) => {
    const x = c.variants.find((y) => y.sku === s)!;
    const l = mounted ? liveVariant(c.id, x.strength, c.variants.length === 1) : null;
    return { ...x, price: l?.price || x.price, stock: l ? l.stock : c.inStock };
  };
  const v = info(sku);
  const bogo = live && SALE.bogo.kinds.includes(c.kind);
  const doc = hasReport(c.id);
  return (
    <article className={`group relative flex flex-col ${grid ? "min-w-0" : "w-[236px] shrink-0 snap-start sm:w-[272px]"}`}>
      <div className="relative">
        <a href={productHref(c.id)} aria-label={`${c.name}: view details`} className="relative grid aspect-[1/1.1] place-items-center overflow-hidden rounded-[22px] sm:rounded-[26px]" style={{ background: "linear-gradient(180deg,#EAF6F4 0%,#CCE9E3 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 18px 40px -30px rgba(11,42,44,.5)" }}>
          <div className="pointer-events-none absolute left-1/2 top-[10%] size-[70%] -translate-x-1/2 rounded-full opacity-70 blur-2xl" style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />
          {bogo && v.stock && <span className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-white sm:left-3 sm:top-3 sm:text-[11.5px]" style={{ background: "linear-gradient(160deg,#15847C,#0B5553)" }}>BOGO</span>}
          <div className="pointer-events-none absolute bottom-[21%] left-1/2 h-[6%] w-[42%] -translate-x-1/2 rounded-[50%] transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-90" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.3), transparent)" }} />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={v.sku} data-vt-vial className="relative mb-[16%] w-[44%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-active:-translate-y-1.5 [@media(hover:hover)]:group-hover:-translate-y-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <VialImg src={v.image} alt={`${c.name} ${v.strength} vial`} sizes="(min-width: 640px) 130px, 110px" className={`h-auto w-full ${v.stock ? "" : "opacity-60 grayscale-[.3]"}`} />
            </motion.div>
          </AnimatePresence>
        </a>
        {/* status bar: lab report (only when a document exists) | availability for the chosen strength */}
        <div className="absolute inset-x-2 bottom-2 flex h-9 items-center rounded-[13px] px-1 text-[11.5px] font-semibold sm:inset-x-2.5 sm:bottom-2.5 sm:text-[12px]" style={{ background: "rgba(255,255,255,.62)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.85), 0 8px 18px -14px rgba(11,42,44,.6)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
          {doc && (
            <>
              <button onClick={() => setReport(true)} className="flex h-full min-w-0 flex-1 items-center justify-center gap-1 rounded-[10px] transition-colors hover:bg-white/60" style={{ color: T.teal }} aria-label={`${c.name} lab report`}>
                <Icon d={I.doc} size={13} className="shrink-0" /><span className="truncate">Lab report</span><span aria-hidden>↗</span>
              </button>
              <span className="h-4 w-px shrink-0" style={{ background: "rgba(14,127,122,.25)" }} aria-hidden />
            </>
          )}
          <span key={v.sku} className="v3-xfade flex min-w-0 flex-1 items-center justify-center gap-1.5" style={{ color: v.stock ? T.ink : T.muted }}>
            <span className={`size-1.5 shrink-0 rounded-full ${v.stock ? "zx-live" : ""}`} style={{ background: v.stock ? "#18B37E" : "#A8B8B5" }} />{v.stock ? "Available" : "Sold out"}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 sm:pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 text-[15px] font-bold leading-snug sm:text-[17px]" style={{ color: T.ink }}><a href={productHref(c.id)} className="hover:underline">{c.name}</a></h3>
          <span key={v.sku} className="v3-xfade shrink-0 text-right text-[15px] font-bold leading-snug tabular-nums" style={{ color: T.ink }}>{money(v.price)}</span>
        </div>
        <p className="mt-0.5 h-[18px] truncate text-[12px] font-semibold" style={{ color: T.teal }}>{bogo && v.stock ? `2 for ${money(v.price)} · save ${money(v.price)}` : ""}</p>
        {c.variants.length > 1 ? (
          <div className="relative mt-1.5">
            <label htmlFor={`v3-str-${c.id}-${grid ? "g" : "r"}`} className="sr-only">{c.name} strength</label>
            <select id={`v3-str-${c.id}-${grid ? "g" : "r"}`} value={sku} onChange={(e) => setSku(e.target.value)} className="h-9 w-full appearance-none rounded-[12px] bg-white/90 pl-3 pr-8 text-[16px] font-semibold shadow-[inset_0_1px_3px_rgba(11,42,44,.08)] ring-1 ring-[rgba(11,42,44,.1)] focus:outline-none focus:ring-2 focus:ring-[#0E7F7A] sm:text-[13px]" style={{ color: T.ink }}>
              {c.variants.map((x) => { const xi = info(x.sku); return <option key={x.sku} value={x.sku}>{x.strength} · {xi.stock ? money(xi.price) : "Sold out"}</option>; })}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-90" style={{ color: T.ink }}><Icon d={I.chev} size={13} /></span>
          </div>
        ) : <p className="mt-1.5 flex h-9 items-center px-1 text-[13px]" style={{ color: T.muted }}>{v.strength}</p>}
        <div className="min-h-2.5 flex-1" />
        <button
          disabled={!v.stock}
          onClick={() => { add(v.sku); setDone(true); }}
          data-state={done ? "ok" : undefined}
          className="zb zb-sq mt-1 flex h-11 w-full items-center justify-center gap-1.5 text-[13.5px] font-bold"
          aria-label={v.stock ? `Add ${c.name} ${v.strength} to cart` : `${c.name} ${v.strength} is sold out`}
        >
          {!v.stock ? "Sold out" : done ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="zb-tick" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>Added</> : <><Icon d={I.bag} size={15} />Add to cart</>}
        </button>
      </div>
      {doc && <ReportModal id={c.id} open={report} onClose={() => setReport(false)} />}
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
    <section id="featured" className="mx-auto mt-14 max-w-[1320px] scroll-mt-24 px-4 sm:mt-20" aria-labelledby="v3-featured">
      <div className="flex items-end justify-between gap-4">
        <h2 id="v3-featured" className={h2} style={{ color: T.ink }}>{title}</h2>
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
        <a href={LINKS.shop} className="zlink text-[16px]"><span>View all products</span><span className="zlink-a" aria-hidden><Icon d={I.arrow} size={17} /></span></a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

/** Every v3 page: announcement bar, nav, cart, footer and the Launch Case button around the content. */
export function Shell({ children, floatingCase = true }: { children: React.ReactNode; floatingCase?: boolean }) {
  return (
    <CartProvider>
      <div className="c5f v3 min-h-screen overflow-x-clip pb-0 font-[family-name:var(--font-jakarta)]" style={{ background: T.mist, color: T.ink }}>
        <Particles global />
        <MotionFx />
        <PromoBar />
        <Nav />
        <main className="relative z-[1]">{children}</main>
        <Footer />
        <CartDrawer />
        <LaunchCase floating={floatingCase} />
      </div>
    </CartProvider>
  );
}

export function FaqRoute() {
  return <Shell floatingCase={false}><FaqPage /></Shell>;
}

export default function Final() {
  return (
    <CartProvider>
      <div className="c5f v3 min-h-screen overflow-x-clip pb-0 font-[family-name:var(--font-jakarta)]" style={{ background: T.mist, color: T.ink }}>
        <Particles global />
        <MotionFx />
        <PromoBar />
        <Nav />
        <main className="relative z-[1]">
          <Hero />
          <Shop />
          <Pouch />
          <CertificateScan />
          <MixMatch />
          <FaqSection />
        </main>
        <Footer />
        <CartDrawer />
        <LaunchCase invite />
      </div>
    </CartProvider>
  );
}
