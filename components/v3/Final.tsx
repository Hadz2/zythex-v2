"use client";

// Concept 5 v2 · forked from Concept 5 Final (components/c5f), which stays unchanged.
// This round: option-5 ripple hero with floating vials and particles, the grouped mobile menu,
// the two-stop cart, "Questions, answered." with a searchable FAQ page, and the Launch Case preview.
// Every business fact comes from ./config.ts.

import { AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { BRAND, CATALOG, FLOW, FAQ, LAB, LINKS, SALE, SHIPPING, byCompound, money, type Compound } from "./config";
import { WP, liveVariant, productHref } from "./site";
import { labUrl, libraryHref, lotReport, reportFor } from "./reports";
import { CartDrawer, CartProvider, saleLive, useCart } from "./cart";
import { MixMatch } from "./MixMatch";
import { Pouch } from "./Pouch";
import { inCat, type Cat } from "./Rack";
import { useSafeReduce } from "./useSafeReduce";
import { Particles } from "./Particles";
import { MobileMenu } from "./MobileMenu";
import { FaqSection, FaqPage } from "./Faq";
import { LaunchCase } from "./LaunchCase";
import { Footer } from "./Footer";
import { CertificatePanel } from "./LabResults";
import { I, Icon, Logo, T, VialImg, h2, UpRight } from "./ui";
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
        <><b className="font-bold">BOGO on every peptide</b> · ends {SALE.endsLabel}</>,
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
    <div className="relative z-30 text-white" style={{ background: "#000" }}>
      <a href={LINKS.shop} className="v3-mq block overflow-hidden py-2.5 text-[13px]" aria-label={SALE.active ? `Sale: buy one, get one free, ends ${SALE.endsLabel}. Shop now.` : `Free shipping on orders $${SHIPPING.freeOver}+. Shop now.`}>
        <span className="v3-mq-track" aria-hidden>{run(false)}{run(true)}</span>
      </a>
    </div>
  );
}

const NAV: [string, string][] = ([["Shop", LINKS.shop], ["Lab Results", LINKS.labResults], ["Mix & Match", LINKS.mixMatch], ["Membership", LINKS.membership], ["FAQ", LINKS.faq]] as [string, string][]).filter(([, h]) => h);

function Nav() {
  const { count, setOpen, ready } = useCart();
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
      <nav aria-label="Main" className="flex items-center justify-between gap-3 rounded-full border border-white/70 bg-white/80 py-2 pl-5 pr-2 shadow-[0_10px_40px_-12px_rgba(7,13,24,.18)] backdrop-blur-xl">
        <a href={LINKS.home} className="flex h-11 shrink-0 items-center" aria-label="Zythex Labs home"><Logo className="h-[22px] w-auto sm:h-[26px]" /></a>
        <ul className="hidden items-center gap-1 rounded-full p-1 lg:flex" style={{ background: "rgba(7,13,24,.05)" }}>
          {NAV.map(([l, h]) => (
            <li key={l}><a href={h} className="block rounded-full px-4 py-2 text-[14px] font-semibold transition-colors hover:bg-white" style={{ color: T.ink }}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <a href={LINKS.account} className="hidden size-11 place-items-center rounded-full transition-colors hover:bg-white sm:grid" aria-label="My account" style={{ color: T.ink }}><Icon d={I.user} size={19} /></a>
          <button data-cart-target onClick={() => setOpen(true)} className="zb flex h-11 items-center gap-2 rounded-full pl-4 pr-2 text-[14px] font-semibold transition-transform active:scale-[.97]" aria-label={ready ? `Open cart, ${count} items` : "Open cart"}>
            <Icon d={I.bag} size={16} />
            <span className="hidden min-[360px]:inline">Cart</span>
            <motion.span key={ready ? count : "x"} initial={ready ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} className="grid h-7 min-w-7 place-items-center rounded-full px-1 text-[12px] font-bold tabular-nums" style={{ background: "#fff", color: "#000" }}>{ready ? count : ""}</motion.span>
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

/** Hero background: Arctic, Glacier and ice only. */
const HERO_WAVE = ["#2357B5", "#78ABED", "#FFFFFF", "#A8D4FF", "#EDF5FF"];
const HERO_DEFORM = { incline: 0.35, noiseAmp: 220, noiseFlow: 4 };
/** Teal concentrated around the vials: strongest upper right, softer wash left, white by the headline. */
const HERO_BG = {
  background: "radial-gradient(ellipse 46% 26% at 50% 70%, #FFFFFF 0%, #FFFFFFE6 45%, transparent 100%), radial-gradient(ellipse 70% 34% at 50% 40%, #C6DEFA 0%, #C6DEFA99 40%, transparent 80%), radial-gradient(ellipse 70% 52% at 102% -4%, #78ABED 0%, #A8CBF4 38%, transparent 78%), radial-gradient(ellipse 66% 46% at -6% 4%, #D9E8FC 0%, #E3EEFD 45%, transparent 85%), radial-gradient(ellipse 80% 30% at 50% 104%, #EDF5FF 0%, transparent 80%), linear-gradient(180deg, #E7F0FC 0%, #F4F8FE 55%, #FFFFFF 72%, #EDF5FF 100%)",
  boxShadow: "0 14px 36px -20px #070D1830, inset 0 0 0 1px #070D180b",
};

/** Thin chemical-structure outlines in the two hero corners: static, softly blurred, partly cropped
 *  behind the vials (6-10% opacity). Decorative only. */
function Molecules() {
  const ring = (x: number, y: number, r: number) => {
    const p = Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; });
    return <polygon points={p.join(" ")} />;
  };
  const art = (
    <g fill="none" stroke="#2357B5" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      {ring(80, 80, 34)}{ring(139, 114, 34)}{ring(139, 182, 34)}
      <path d="M80 46V12M46 80L18 64M173 96l30-17M203 79l26 15M139 216v30M110 199l-26 15M173 199l28 16" />
      <path d="M62 72l18-10 18 10M121 106l18-10 18 10" opacity=".7" />
      <circle cx="229" cy="94" r="5" /><circle cx="18" cy="64" r="5" /><circle cx="201" cy="215" r="5" />
    </g>
  );
  return (
    <div aria-hidden className="zx-mol pointer-events-none absolute inset-0 z-0">
      <svg viewBox="0 0 250 260" className="absolute -left-[9%] -top-[6%] w-[46%] max-w-[300px] sm:left-[2%] sm:w-[30%]">{art}</svg>
      <svg viewBox="0 0 250 260" className="absolute -bottom-[8%] -right-[9%] w-[46%] max-w-[300px] rotate-180 sm:bottom-[2%] sm:right-[2%] sm:w-[30%]">{art}</svg>
    </div>
  );
}

function Hero() {
  const reduce = useSafeReduce();
  // three vials placed exactly as in the original home hero (measured from it): left edge, width and lift are
  // percentages of the group box; the vial images carry 12.5% transparent margin each side, already allowed for
  const duo = [
    { c: byCompound("zl-r3"), pos: { left: "0%", width: "35.27%", bottom: "8.37%", zIndex: 1 }, d: 0.38, dur: "7.6s", delay: "-2s" },
    { c: byCompound("bpc-157"), pos: { left: "26.82%", width: "45.65%", bottom: "1.5%", zIndex: 2 }, d: 0.25, dur: "7s", delay: "0s" },
    { c: byCompound("ghk-cu"), pos: { left: "64.27%", width: "35.73%", bottom: "0%", zIndex: 3 }, d: 0.48, dur: "7.8s", delay: "-3s" },
  ];
  const lines = ["Precision You Can Trust.", "Quality You Can Verify."];

  return (
    <section
      className="relative mx-auto mt-5 max-w-[1320px] px-3 sm:px-4"
      aria-labelledby="v3-hero"
    >
      <div className="relative overflow-hidden rounded-[32px] px-5 pb-10 pt-6 max-[359px]:px-3 sm:rounded-[36px] sm:px-12 sm:pt-10 lg:px-16 lg:pb-16" style={HERO_BG}>
        {/* slow Arctic/ice accent over the complete CSS base; faded out before the heading */}
        <div aria-hidden className="zx-hero-wave pointer-events-none absolute inset-0"><GradientWave colors={HERO_WAVE} noiseSpeed={0.000007} deform={HERO_DEFORM} /></div>
        <Particles />

        <div className="relative flex flex-col items-center text-center">
          {/* stage: the two vials float in front of the ZYTHEX watermark */}
          <div className="relative h-[400px] w-full sm:h-[500px] lg:h-[580px]">
            <div aria-hidden className="zx-hero-word"><HeroWord /></div>
            <Molecules />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative aspect-[580/479] w-[75%] max-w-[560px] sm:w-[60%] lg:w-[46%]">
                {duo.map(({ c, pos, d, dur, delay }) => {
                  const src = c.variants[0].image;
                  const t = { animationDuration: dur, animationDelay: delay };
                  return (
                    <motion.div key={c.id} data-vt-vial className="absolute" style={pos} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? { duration: 0 } : { duration: 1.1, delay: d, ease: EASE }}>
                      <div className="zx-sway" style={t}>
                        <VialImg src={src} alt={`${c.name} ${c.variants[0].strength} vial`} eager sizes="(min-width: 640px) 260px, 34vw" className="h-auto w-full drop-shadow-[0_30px_26px_rgba(7,13,24,.3)]" />
                        {/* light passing across the glass, masked to the vial's own outline */}
                        <span aria-hidden className="zx-glint" style={{ ...t, WebkitMaskImage: `url(${src}-sm.webp)`, maskImage: `url(${src}-sm.webp)` }} />
                      </div>
                      <div aria-hidden className="zx-sway-sh" style={t} />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          <h1 id="v3-hero" className="mt-6 text-[7.42vw] font-extrabold leading-[1.04] tracking-[-0.045em] sm:mt-8 sm:text-[min(6.55vw,64px)]" style={{ color: T.ink }}>
            {/* word rise: each word slides up out of its own mask, a beat after the one before */}
            {lines.map((line, i) => {
              const before = lines.slice(0, i).join(" ").split(" ").filter(Boolean).length;
              return (
                <span key={line} className="block" style={i === 1 ? { color: T.teal } : undefined}>
                  {line.split(" ").map((w, j, ws) => (
                    <span key={j}>
                      <span className="inline-block overflow-hidden pb-1 align-top" style={j < ws.length - 1 ? { marginRight: ".07em" } : undefined}>
                        <motion.span className="inline-block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.12 + (before + j) * 0.06, ease: EASE }}>{w}</motion.span>
                      </span>
                      {j < ws.length - 1 && " "}
                    </span>
                  ))}
                </span>
              );
            })}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? { duration: 0 } : { delay: 0.5, duration: 0.8 }} className="mt-3.5 max-w-[520px] text-[15.5px] leading-relaxed sm:mt-5 sm:text-[17px]" style={{ color: T.muted }}>
            Every batch independently tested. Every report publicly available.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? { duration: 0 } : { delay: 0.6, duration: 0.8, ease: EASE }} className="mt-6 flex w-full max-w-[320px] flex-col items-stretch gap-3 sm:mt-8">
            <a href={LINKS.shop} className="zb group relative inline-flex h-14 items-center justify-center rounded-full px-14 text-[15px] font-bold">
              Shop compounds
              <span className="absolute right-2 top-2 grid size-10 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-[-45deg]" style={{ background: "#fff", color: "#000" }}><Icon d={I.arrow} size={15} /></span>
            </a>
            <a href="#certificates" className="zb2 inline-flex h-14 items-center justify-center rounded-full px-6 text-[15px] font-bold">Lab results</a>
          </motion.div>
          <ul className="mt-9 hidden max-w-[640px] grid-cols-3 gap-6 border-t pt-6 text-left sm:grid" style={{ borderColor: "rgba(7,13,24,.1)" }}>
            {[[I.doc, "Lab report for every lot"], [I.truck, "Ships same day before 2 PM CT"], [I.tag, `Free shipping over $${SHIPPING.freeOver}`]].map(([d, t]) => (
              <li key={t} className="flex items-start gap-2.5 text-[13px] font-semibold leading-snug" style={{ color: T.ink }}>
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white shadow-sm" style={{ color: T.teal }}><Icon d={d} size={16} /></span>{t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export const Card = memo(function Card({ c, grid = false }: { c: Compound; grid?: boolean }) {
  const { add } = useCart();
  const [sku, setSku] = useState(c.variants[0].sku);
  const [done, setDone] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [live, setLive] = useState(SALE.active);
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
  // the exact certificate when this lot was tested at this strength, otherwise the compound's report list
  const exact = reportFor(c.id, v.strength);
  const doc = exact ? labUrl(exact.id) : lotReport(c.id) ? libraryHref(c.name) : "";
  return (
    <article className={`group relative flex flex-col ${grid ? "min-w-0" : "zx-fade w-[78%] shrink-0 snap-start min-[360px]:w-[calc(50%-6px)] sm:w-[272px]"}`}>
      <div className="relative">
        <a href={productHref(c.id)} aria-label={`${c.name}: view details`} className="relative grid aspect-[1/1.1] place-items-center overflow-hidden rounded-[22px] sm:rounded-[26px]" style={{ background: "radial-gradient(75% 70% at 50% 42%, #FFFFFF 0%, #E2ECFB 58%, #D6E3FD 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 18px 40px -30px rgba(7,13,24,.5)" }}>
          <div className="pointer-events-none absolute left-1/2 top-[10%] size-[70%] -translate-x-1/2 rounded-full opacity-70 blur-2xl" style={{ background: "radial-gradient(circle, #fff 0%, transparent 70%)" }} />
          {bogo && v.stock && <span className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-white sm:left-3 sm:top-3 sm:text-[11.5px]" style={{ background: "#000" }}>BOGO</span>}
          <div className="pointer-events-none absolute bottom-[21%] left-1/2 h-[6%] w-[42%] -translate-x-1/2 rounded-[50%] transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-90" style={{ background: "radial-gradient(closest-side, rgba(7,13,24,.3), transparent)" }} />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={v.sku} data-vt-vial className="relative mb-[16%] w-[44%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-active:-translate-y-1.5 [@media(hover:hover)]:group-hover:-translate-y-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              <VialImg src={v.image} alt={`${c.name} ${v.strength} vial`} sizes="(min-width: 640px) 130px, 110px" className={`h-auto w-full ${v.stock ? "" : "opacity-60 grayscale-[.3]"}`} />
            </motion.div>
          </AnimatePresence>
        </a>
        {/* status bar: lab report (only when a document exists) | availability for the chosen strength */}
        <div className="absolute inset-x-2 bottom-2 flex h-9 items-center rounded-[13px] px-1 text-[11.5px] font-semibold sm:inset-x-2.5 sm:bottom-2.5 sm:text-[12px]" style={{ background: "rgba(255,255,255,.62)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.85), 0 8px 18px -14px rgba(7,13,24,.6)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
          {doc && (
            <>
              <a href={doc} {...(exact ? { target: "_blank", rel: "noopener" } : {})} className="flex h-full min-w-0 flex-1 items-center justify-center gap-1 rounded-[10px] transition-colors hover:bg-white/60" style={{ color: T.teal }} aria-label={exact ? `${c.name} ${v.strength} lab report, lot ${exact.lot}` : `${c.name} lab reports`}>
                <Icon d={I.doc} size={13} className="shrink-0" /><span className="truncate"><span className="sm:hidden">Report</span><span className="max-sm:hidden">Lab report</span></span><UpRight size={14} />
              </a>
              <span className="h-4 w-px shrink-0" style={{ background: "rgba(35,87,181,.25)" }} aria-hidden />
            </>
          )}
          <span key={v.sku} className="v3-xfade flex min-w-0 flex-1 items-center justify-center gap-1.5" style={{ color: v.stock ? T.ink : T.muted }}>
            <span className={`size-1.5 shrink-0 rounded-full ${v.stock ? "zx-live" : ""}`} style={{ background: v.stock ? "#18B37E" : "#A3ACBA" }} />{v.stock ? "Available" : "Sold out"}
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
            <select id={`v3-str-${c.id}-${grid ? "g" : "r"}`} value={sku} onChange={(e) => setSku(e.target.value)} className="h-9 w-full appearance-none rounded-[12px] bg-white/90 pl-3 pr-8 text-[16px] font-semibold shadow-[inset_0_1px_3px_rgba(7,13,24,.08)] ring-1 ring-[rgba(7,13,24,.1)] focus:outline-none focus:ring-2 focus:ring-[#2357B5] sm:text-[13px]" style={{ color: T.ink }}>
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
    </article>
  );
});

const FEATURED = ["zl-r3", "bpc-157", "ghk-cu", "tb-500", "zl-t2", "glow", "cjc-ipa", "mots-c", "zl-tsm", "semax", "igf-1-lr3", "cjc-dac", "zl-s1", "selank", "zythex-h2o"];

const CATS: { id: Cat; t: string }[] = [{ id: "all", t: "All Compounds" }, { id: "peptides", t: "Peptides" }, { id: "supplies", t: "Lab Supplies" }];

/** Featured products with the category filter built in: arrows beside the heading, a compact filter row
 *  below it. Filtering happens in place (same logic as before), resets to the first slide and fades
 *  the row without changing its height. */
function Shop() {
  const [cat, setCat] = useState<Cat>("all");
  return <Featured cat={cat} setCat={setCat} />;
}

function Featured({ cat, setCat }: { cat: Cat; setCat: (c: Cat) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useSafeReduce();
  const prog = useMotionValue(0);
  const width = useTransform(prog, (v) => `${Math.max(12, v * 100)}%`);
  const list = FEATURED.map(byCompound).filter((c) => inCat(c.kind, cat));
  const scroll = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = row.current; if (!el) return;
    prog.set(el.scrollWidth ? (el.scrollLeft + el.clientWidth) / el.scrollWidth : 1);
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, [prog]);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    measure();
  }, [cat, measure]);
  // arrow keys move between the filters, as in a tab list
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + CATS.length) % CATS.length;
    setCat(CATS[n].id); tabs.current[n]?.focus();
  };
  return (
    <section id="featured" className="mx-auto mt-12 max-w-[1320px] scroll-mt-24 px-4 sm:mt-16" aria-labelledby="v3-featured">
      <div className="flex items-center justify-between gap-3">
        <h2 id="v3-featured" className={h2} style={{ color: T.ink }}>Featured products</h2>
        <div className="flex shrink-0 items-center gap-2">
          {[-1, 1].map((d) => {
            const off = d < 0 ? edge.start : edge.end;
            return (
              <button key={d} onClick={() => scroll(d)} disabled={off} aria-label={d < 0 ? "Previous products" : "Next products"} className="grid size-11 place-items-center rounded-full border bg-white transition-[transform,opacity] active:scale-95 disabled:opacity-35" style={{ color: "#000", borderColor: T.line }}>
                <Icon d={I.chev} size={16} className={d < 0 ? "rotate-180" : ""} />
              </button>
            );
          })}
        </div>
      </div>
      <div role="tablist" aria-label="Filter featured products" className="mt-4 flex gap-2 sm:mt-5">
        {CATS.map((x, i) => {
          const on = cat === x.id;
          return (
            <button key={x.id} ref={(el) => { tabs.current[i] = el; }} role="tab" aria-selected={on} aria-controls="v3-featured-row" tabIndex={on ? 0 : -1}
              onClick={() => setCat(x.id)} onKeyDown={(e) => onKey(e, i)}
              className="h-11 min-w-0 shrink touch-manipulation whitespace-nowrap rounded-full border px-[clamp(10px,3.4vw,18px)] text-[clamp(12.5px,3.6vw,14px)] font-semibold transition-colors duration-200"
              style={on ? { background: "#000", color: "#fff", borderColor: "#000" } : { background: "#fff", color: T.ink, borderColor: T.line }}>
              {x.t}
            </button>
          );
        })}
      </div>
      <div id="v3-featured-row" role="tabpanel" aria-labelledby="v3-featured" ref={row} onScroll={measure} className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-5 [scrollbar-width:none] sm:mt-7 sm:gap-5 [&::-webkit-scrollbar]:hidden">
        {list.map((c) => <Card key={`${cat}-${c.id}`} c={c} />)}
      </div>
      {list.length > 2 && <div className="mx-auto mt-1 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-[#0A0A0A]/10" aria-hidden><motion.div className="h-full rounded-full" style={{ width, background: T.teal }} /></div>}
      <div className="mt-7 flex justify-center">
        <a href={LINKS.shop} className="zlink text-[16px]"><span>View all products</span><span className="zlink-a" aria-hidden><Icon d={I.arrow} size={17} /></span></a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

/** Every v3 page: announcement bar, nav, cart, footer and the Launch Case button around the content. */
/** ZYTHEX behind the hero vials: heavy, tightly spaced capitals drawn in the footer wordmark's geometry
 *  (square terminals, wide stems), filled top to bottom #174BB8 → #2563EB → #4389E8 → #78ABED → ice at 55%.
 *  Full element opacity: the only transparency is the gradient's last stop. */
const HERO_WORD = ["M0 0L270 0L270 80L155 340L270 340L270 420L0 420L0 340L115 80L0 80Z", "M286 0L404 0L436 130.2L468 0L586 0L486 235.2L486 420L386 420L386 235.2Z", "M602 0L872 0L872 80L787 80L787 420L687 420L687 80L602 80Z", "M888 0L988 0L988 170L1080 170L1080 0L1180 0L1180 420L1080 420L1080 250L988 250L988 420L888 420Z", "M1196 0L1434 0L1434 80L1296 80L1296 170L1420 170L1420 250L1296 250L1296 340L1434 340L1434 420L1196 420Z", "M1450 0L1568 0L1606 117.6L1644 0L1762 0L1668 210L1762 420L1644 420L1606 302.4L1568 420L1450 420L1544 210Z"];
function HeroWord() {
  return (
    <svg viewBox="0 0 1762 420" className="zx-hero-svg">
      <defs>
        <linearGradient id="zx-hw" x1="0" x2="0" y1="0" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#174BB8" />
          <stop offset=".35" stopColor="#2563EB" />
          <stop offset=".65" stopColor="#4389E8" />
          <stop offset=".85" stopColor="#78ABED" />
          <stop offset="1" stopColor="#A8D4FF" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <g fill="url(#zx-hw)">{HERO_WORD.map((d) => <path key={d} d={d} />)}</g>
    </svg>
  );
}

export function Shell({ children, floatingCase = true }: { children: React.ReactNode; floatingCase?: boolean }) {
  return (
    <CartProvider>
      <div className="c5f v3 isolate min-h-screen overflow-x-clip pb-0 font-[family-name:var(--font-jakarta)]" style={{ background: T.page, color: T.ink }}>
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
      <div className="c5f v3 isolate min-h-screen overflow-x-clip pb-0 font-[family-name:var(--font-jakarta)]" style={{ background: T.page, color: T.ink }}>
        <Particles global />
        <MotionFx />
        <PromoBar />
        <Nav />
        <main className="relative z-[1]">
          <Hero />
          <Pouch />
          <Shop />
          <CertificatePanel />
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
