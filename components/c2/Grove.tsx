"use client";

import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { CartDrawer, CartProvider, useCart } from "@/components/cart/Cart";
import { CountUp, EASE, Magnetic, Marquee, Reveal, Tilt, useCountdown } from "@/components/fx";
import { Vial, type VialSkin } from "@/components/Vial";
import { byId, money, products, type Product } from "@/lib/products";

export const G = {
  ink: "#0D241B",
  emerald: "#0F5B43",
  deep: "#093A2B",
  leaf: "#2F8A63",
  mint: "#EDF6F0",
  gold: "#E9C766",
};

const tones: Record<Product["family"], { label: string; band: string; cap: string; tile: string }> = {
  repair: { label: "#D5EADB", band: "#1F7A55", cap: "#1F7A55", tile: "linear-gradient(180deg,#E4F2E8,#CFE6D6)" },
  signal: { label: "#CFEDE3", band: "#137C6B", cap: "#137C6B", tile: "linear-gradient(180deg,#E0F4EC,#C6E9DC)" },
  longevity: { label: "#E4EDC6", band: "#6E8A23", cap: "#7C9A2A", tile: "linear-gradient(180deg,#EEF3DA,#DDE8BA)" },
  cognitive: { label: "#D3E6E8", band: "#2D7380", cap: "#2D7380", tile: "linear-gradient(180deg,#E3F0F1,#CCE2E5)" },
};
export const skinFor = (p: Product): VialSkin => {
  const t = tones[p.family];
  return { capTop: t.cap, capRing: "#b8c2bd", glass: "clear", label: t.label, ink: G.ink, band: t.band, brand: "ZYTHEX", layout: "grove" };
};

export function Logo({ light = false }: { light?: boolean }) {
  const fg = light ? "#fff" : G.ink;
  return (
    <span className="flex items-center gap-2" aria-label="Zythex Labs">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
        <circle cx="16" cy="16" r="16" fill={light ? "#fff" : G.emerald} />
        <path d="M10.5 10.5h11l-11 11h11" stroke={light ? G.emerald : "#fff"} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M22.5 4.5c3 0 5 2 5 5-3 0-5-2-5-5Z" fill={G.gold} />
      </svg>
      <span className="text-[21px] font-extrabold tracking-[-0.045em]" style={{ color: fg }}>zythex</span>
    </span>
  );
}

function Ticker() {
  const { d, h, m, pad } = useCountdown(19 * 24 + 20);
  const items = ["Winter closeout", "2nd vial 50% off", "Any two compounds", "Every size"];
  return (
    <div className="flex items-stretch text-white" style={{ background: G.deep }}>
      <Marquee speed={32} className="flex-1 py-2.5">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="mx-5 flex items-center gap-5 whitespace-nowrap text-[13.5px] font-bold">
            {t}<span className="size-1 rounded-full" style={{ background: G.gold }} />
          </span>
        ))}
      </Marquee>
      <span className="hidden shrink-0 items-center gap-2 px-5 text-[13px] sm:flex" style={{ background: G.emerald }}>
        <span className="opacity-70">Ends in</span>
        <b className="tabular-nums">{d}d {pad(h)}h {pad(m)}m</b>
      </span>
    </div>
  );
}

function Nav() {
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <nav className="mx-auto flex max-w-[1360px] items-center gap-6 rounded-[22px] bg-white/80 px-5 py-3 shadow-[0_8px_30px_-12px_rgba(13,36,27,.15)] backdrop-blur-xl">
        <a href="#"><Logo /></a>
        <ul className="hidden flex-1 items-center gap-7 text-[14.5px] font-semibold lg:flex" style={{ color: G.ink }}>
          {["Research compounds", "Research panels", "Volume pricing", "Lab reports", "Contact"].map((l, i) => (
            <li key={l} className="flex items-center gap-1.5">
              <a href={i === 3 ? "#reports" : "#featured"} className="relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:rounded after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100">{l}</a>
              {(i === 1 || i === 2) && <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold" style={{ background: "#E2F1E7", color: G.emerald }}>New</span>}
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1" style={{ color: G.ink }}>
          <label className="hidden items-center gap-2 rounded-full px-4 py-2 md:flex" style={{ background: G.mint }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="sr-only">Search</span>
            <input placeholder="Search compounds" className="w-36 bg-transparent text-[14px] outline-none placeholder:text-[#0D241B]/45" />
          </label>
          <button aria-label="Account" className="grid size-10 place-items-center rounded-full hover:bg-black/5">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
          <button onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full hover:bg-black/5">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z M9 7a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            <AnimatePresence>{count > 0 && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute right-0.5 top-0.5 grid size-[18px] place-items-center rounded-full text-[10px] font-bold text-white" style={{ background: G.emerald }}>{count}</motion.span>}</AnimatePresence>
          </button>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(70), my = useMotionValue(30);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 }), sy = useSpring(my, { stiffness: 80, damping: 20 });
  const spot = useMotionTemplate`radial-gradient(520px circle at ${sx}% ${sy}%, rgba(190,240,210,.28), transparent 55%)`;
  const lineup = [byId("tb-500"), byId("ipamorelin"), byId("bpc-157"), byId("ghk-cu"), byId("tesamorelin"), byId("semax")];

  return (
    <section className="mx-auto mt-4 max-w-[1360px] px-3 sm:px-5">
      <div
        ref={ref}
        className="relative overflow-hidden rounded-[34px] text-white"
        style={{ background: `radial-gradient(900px 500px at 75% 120%, #1E8A62 0%, transparent 60%), linear-gradient(135deg, ${G.deep} 0%, ${G.emerald} 70%, #157553 100%)` }}
        onPointerMove={(e) => {
          if (reduce || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          mx.set(((e.clientX - r.left) / r.width) * 100);
          my.set(((e.clientY - r.top) / r.height) * 100);
        }}
      >
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: spot }} />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[.07]" aria-hidden>
          <defs><pattern id="grove-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#fff" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#grove-dots)" />
        </svg>

        <div className="relative grid gap-10 px-6 pb-28 pt-10 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:px-14 lg:pb-32 lg:pt-14">
          <div className="relative z-10 flex flex-col justify-center">
            {/* perforated lab ticket */}
            <motion.div initial={{ rotate: -6, y: -30, opacity: 0 }} animate={{ rotate: -3, y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.3 }} className="relative mt-8 w-fit origin-top rounded-[22px] bg-white px-6 pb-5 pt-4 sm:mt-0 sm:px-7 sm:pb-6 sm:pt-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.45)]" style={{ color: G.ink }}>
              <span className="absolute -top-8 left-1/2 h-8 w-px -translate-x-1/2 bg-white/60" />
              <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full border-2 border-white" style={{ background: G.emerald }} />
              <p className="text-[15px] font-bold">Winter closeout</p>
              <p className="flex items-baseline gap-2 font-extrabold leading-none tracking-[-0.05em]">
                <span className="text-[22px] sm:text-[28px]">2nd vial</span>
                <span className="text-[52px] sm:text-[72px]">50%</span>
                <span className="text-[22px]">off</span>
              </p>
              <div className="mt-3 border-t border-dashed pt-3 text-[12.5px] font-medium" style={{ borderColor: "rgba(13,36,27,.2)", color: "rgba(13,36,27,.6)" }}>Any two compounds · applied in cart</div>
            </motion.div>

            <h1 className="mt-8 max-w-[520px] text-[40px] sm:mt-10 font-extrabold leading-[1.0] tracking-[-0.045em] sm:text-[56px]">
              {"One standard. Every vial.".split(" ").map((w, i) => (
                <motion.span key={i} className="mr-[0.22em] inline-block" initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease: EASE }}>{w}</motion.span>
              ))}
            </h1>
            <p className="mt-4 max-w-[440px] text-[16px] leading-relaxed text-white/70">Research compounds with a published lab report for every lot, and the lot number printed on every label.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Magnetic><a href="#featured" className="inline-block rounded-full bg-white px-7 py-4 text-[15px] font-bold" style={{ color: G.ink }}>Browse the library</a></Magnetic>
              <a href="#reports" className="rounded-full border border-white/25 px-6 py-4 text-[15px] font-bold text-white hover:bg-white/10">Find your lot report</a>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Tested 12 ways, certificate on every lot", "Free 2-day shipping at $150+"].map((t) => (
                <span key={t} className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-[13px] font-semibold backdrop-blur-md">{t}</span>
              ))}
            </div>
          </div>

          <div className="relative order-first min-h-[250px] sm:min-h-[460px] lg:order-none">
            <div className="pointer-events-none absolute inset-x-[8%] bottom-[2%] h-[18%] rounded-[50%] opacity-60 blur-2xl" style={{ background: "radial-gradient(closest-side, #7FE0B0, transparent)" }} />
            <div className="absolute inset-x-0 bottom-[4%] flex items-end justify-center">
              {lineup.map((p, i) => {
                const center = Math.abs(i - 2.5);
                return (
                  <motion.div
                    key={p.id}
                    initial={reduce ? false : { y: 120, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 1.1, delay: 0.25 + center * 0.08, ease: EASE }}
                    whileHover={{ y: -14 }}
                    className="-mx-[1.6%] cursor-pointer"
                    style={{ width: `${23 - center * 2.2}%`, zIndex: 10 - Math.floor(center) }}
                  >
                    <Vial skin={skinFor(p)} name={p.name} mg={p.mg} lot={p.lot} className="w-full drop-shadow-[0_30px_30px_rgba(0,0,0,.35)]" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

function Stats() {
  const stats: [number, number, string, string][] = [[50, 0, "k+", "researchers ordering monthly"], [12, 0, "", "assays on every lot"], [99, 0, "%+", "purity, verified by HPLC"], [2, 0, " pm", "same-day dispatch cut-off"]];
  return (
    <div className="relative z-10 mx-auto -mt-10 max-w-[1120px] px-5">
      <Reveal className="grid grid-cols-2 gap-y-6 rounded-[26px] bg-white px-6 py-6 shadow-[0_20px_60px_-25px_rgba(13,36,27,.3)] md:grid-cols-4 md:divide-x" >
        {stats.map(([n, dec, suf, l]) => (
          <div key={l} className="px-4 text-center" style={{ borderColor: "rgba(13,36,27,.08)" }}>
            <p className="text-[32px] font-extrabold tracking-[-0.04em]" style={{ color: G.ink }}><CountUp to={n} decimals={dec} suffix={suf} /></p>
            <p className="text-[13px]" style={{ color: "rgba(13,36,27,.55)" }}>{l}</p>
          </div>
        ))}
      </Reveal>
    </div>
  );
}

function Areas() {
  const areas = [
    { t: "All", p: byId("bpc-157") },
    { t: "Tissue repair", p: byId("tb-500") },
    { t: "GH signalling", p: byId("ipamorelin") },
    { t: "Longevity", p: byId("nad") },
    { t: "Cognitive", p: byId("semax") },
    { t: "Supplies", p: byId("mots-c") },
  ];
  const [a, setA] = useState(0);
  return (
    <div className="mx-auto mt-16 flex max-w-[1360px] gap-4 overflow-x-auto px-5 pb-2 sm:justify-center sm:gap-7">
      {areas.map((x, i) => (
        <button key={x.t} onClick={() => setA(i)} className="group flex shrink-0 flex-col items-center gap-2" aria-pressed={a === i}>
          <span className="relative grid size-[76px] place-items-center rounded-full transition-transform duration-300 group-hover:-translate-y-1" style={{ background: tones[x.p.family].tile, boxShadow: a === i ? `0 0 0 2.5px ${G.mint}, 0 0 0 4.5px ${G.emerald}` : "none" }}>
            <span className="h-[56px] w-[30px]"><Vial skin={skinFor(x.p)} name={x.p.name} mg={x.p.mg} shadow={false} className="h-full w-full" /></span>
          </span>
          <span className="text-[13px] font-semibold" style={{ color: a === i ? G.emerald : G.ink }}>{x.t}</span>
        </button>
      ))}
    </div>
  );
}

function Card({ p }: { p: Product }) {
  const { add } = useCart();
  const t = tones[p.family];
  return (
    <article className="group w-[264px] shrink-0 snap-start sm:w-[282px]">
      <Tilt max={5} className="relative">
        <div className="relative grid aspect-[1/1.12] place-items-center overflow-hidden rounded-[26px]" style={{ background: t.tile }}>
          <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold text-white" style={{ background: G.deep }}>2nd 50% off</span>
          <button className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[11.5px] font-bold backdrop-blur" style={{ color: G.ink }}>
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden><circle cx="6" cy="6" r="6" fill={G.leaf} /><path d="M3.4 6.2l1.7 1.6 3.4-3.4" stroke="#fff" strokeWidth="1.4" fill="none" /></svg>
            View COA
          </button>
          <div className="w-[46%] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-2 group-hover:rotate-[-3deg]" style={{ transform: "translateZ(30px)" }}>
            <Vial skin={skinFor(p)} name={p.name} mg={p.mg} lot={p.lot} className="w-full drop-shadow-xl" />
          </div>
        </div>
      </Tilt>
      <div className="px-1 pt-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-[17px] font-bold" style={{ color: G.ink }}>{p.name}</h3>
          <span className="text-[13px]" style={{ color: "rgba(13,36,27,.5)" }}>{p.mg}</span>
        </div>
        <p className="mt-1 text-[15px]" style={{ color: G.ink }}><span className="text-[12px] opacity-50">From </span><b>{money(p.price)}</b></p>
        <p className="mt-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold" style={{ background: "#E2F1E7", color: G.emerald }}>2 for {money(p.price * 1.5)}</p>
        <button onClick={() => add(p.id)} className="mt-3 w-full rounded-full py-3 text-[14px] font-bold text-white transition-colors hover:brightness-110 active:scale-[.98]" style={{ background: G.ink }} aria-label={`Add ${p.name} to cart`}>Add</button>
      </div>
    </article>
  );
}

function Featured() {
  const row = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => row.current?.scrollBy({ left: d * 300, behavior: "smooth" });
  return (
    <section id="featured" className="mx-auto mt-14 max-w-[1360px] scroll-mt-24 px-5">
      <div className="flex items-end justify-between">
        <Reveal><h2 className="text-[34px] font-extrabold tracking-[-0.04em] sm:text-[42px]" style={{ color: G.ink }}>Featured compounds</h2></Reveal>
        <div className="flex items-center gap-2">
          {[-1, 1].map((d) => (
            <button key={d} onClick={() => scroll(d)} aria-label={d < 0 ? "Previous" : "Next"} className="grid size-11 place-items-center rounded-full bg-white shadow-sm transition-transform hover:scale-105" style={{ color: G.ink }}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d={d < 0 ? "M9 2L4 7l5 5" : "M5 2l5 5-5 5"} stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
            </button>
          ))}
          <a href="#" className="ml-2 hidden rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold shadow-sm sm:block" style={{ color: G.ink }}>View all</a>
        </div>
      </div>
      <div ref={row} className="-mx-5 mt-8 flex snap-x gap-5 overflow-x-auto px-5 pb-6 [scrollbar-width:none]">
        {products.map((p) => <Card key={p.id} p={p} />)}
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="mx-auto mt-20 max-w-[1360px] px-5">
      <div className="grid items-center gap-10 overflow-hidden rounded-[34px] bg-white p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
        <Reveal className="relative order-2 aspect-[5/4] overflow-hidden rounded-[28px] lg:order-1" >
          <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 30%, #F6FBF7 0%, #DCEFE3 60%, #C3E2CF 100%)" }} />
          {/* plinth */}
          <div className="absolute bottom-[12%] left-1/2 h-[16%] w-[48%] -translate-x-1/2 rounded-[50%]" style={{ background: "linear-gradient(180deg,#FFFFFF,#D7EADF)", boxShadow: "0 30px 50px -20px rgba(13,36,27,.35)" }} />
          <div className="absolute bottom-[12%] left-1/2 h-[24%] w-[48%] -translate-x-1/2" style={{ background: "linear-gradient(90deg,#CFE5D7,#F3FAF5 45%,#C8DFD1)", borderRadius: "0 0 50% 50% / 0 0 30% 30%" }} />
          <div className="float-y absolute bottom-[26%] left-1/2 w-[26%] -translate-x-1/2">
            <Vial skin={skinFor(byId("ghk-cu"))} name="GHK-Cu" mg="50 mg" lot="ZX-2612-G" className="w-full drop-shadow-2xl" />
          </div>
          <div className="absolute right-[8%] top-[14%] rounded-2xl bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
            <p className="text-[11px] font-bold" style={{ color: G.leaf }}>Lot ZX-2612-G</p>
            <p className="text-[22px] font-extrabold tracking-[-0.03em]" style={{ color: G.ink }}>99.86%</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="order-1 lg:order-2">
          <p className="text-[14px] font-bold" style={{ color: G.leaf }}>About Zythex</p>
          <h2 className="mt-3 text-[36px] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-[46px]" style={{ color: G.ink }}>Fewer compounds, made properly.</h2>
          <p className="mt-5 max-w-[480px] text-[16px] leading-relaxed" style={{ color: "rgba(13,36,27,.65)" }}>
            We keep a focused library so every compound gets the same treatment: synthesised in small lots, tested twelve ways, and labelled with a lot number you can look up in seconds.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {["Small-lot synthesis", "Cold-chain packing", "Report before release", "Real people on support"].map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[14.5px] font-semibold" style={{ background: G.mint, color: G.ink }}>
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><circle cx="9" cy="9" r="9" fill={G.emerald} /><path d="M5.2 9.3l2.5 2.4 5-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function CoaCard({ p }: { p: Product }) {
  const [open, setOpen] = useState(false);
  const { add } = useCart();
  const assays = ["HPLC purity", "LC-MS identity", "Peptide content", "Endotoxin (LAL)", "Sterility", "Heavy metals"];
  return (
    <div className="rounded-[24px] bg-white p-5 shadow-[0_14px_40px_-24px_rgba(13,36,27,.35)]">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-12 place-items-center rounded-xl" style={{ background: tones[p.family].tile }}><span className="h-11 w-6"><Vial skin={skinFor(p)} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" /></span></span>
        <div><p className="font-bold" style={{ color: G.ink }}>{p.name}</p><p className="text-[12.5px]" style={{ color: "rgba(13,36,27,.5)" }}>{p.mg}</p></div>
      </div>
      <div className="mt-5 flex items-end justify-between">
        <div><p className="text-[34px] font-extrabold leading-none tracking-[-0.04em]" style={{ color: G.ink }}><CountUp to={p.purity} decimals={2} suffix="%" /></p><p className="mt-1 text-[12px]" style={{ color: "rgba(13,36,27,.5)" }}>HPLC purity</p></div>
        <div className="text-right text-[12px]" style={{ color: "rgba(13,36,27,.55)" }}><p>Lot {p.lot}</p><p>Tested {p.tested}</p></div>
      </div>
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-4 flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold" style={{ background: G.mint, color: G.emerald }}>
        12 assays · 12 passed
        <motion.svg animate={{ rotate: open ? 180 : 0 }} width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden text-[13px]" style={{ color: G.ink }}>
            {assays.map((a) => <li key={a} className="flex justify-between border-b px-1 py-2" style={{ borderColor: "rgba(13,36,27,.06)" }}>{a}<span style={{ color: G.leaf }} className="font-semibold">Pass</span></li>)}
          </motion.ul>
        )}
      </AnimatePresence>
      <div className="mt-4 flex gap-2">
        <button className="flex-1 rounded-full py-2.5 text-[13.5px] font-bold text-white" style={{ background: G.ink }}>View COA</button>
        <button onClick={() => add(p.id)} className="rounded-full border px-4 py-2.5 text-[13.5px] font-bold" style={{ borderColor: "rgba(13,36,27,.15)", color: G.ink }}>Add</button>
      </div>
    </div>
  );
}

function Reports() {
  return (
    <section id="reports" className="relative mt-24 scroll-mt-24 overflow-hidden py-20" style={{ background: `linear-gradient(180deg, ${G.mint} 0%, #DDEFE4 100%)` }}>
      <div className="pointer-events-none absolute -left-20 top-10 w-[180px] rotate-[-18deg] opacity-90 sm:w-[220px]"><Vial skin={skinFor(byId("nad"))} name="NAD+" mg="500 mg" className="w-full drop-shadow-2xl" /></div>
      <div className="pointer-events-none absolute -right-16 top-24 hidden w-[200px] rotate-[22deg] sm:block"><Vial skin={skinFor(byId("semax"))} name="Semax" mg="5 mg" className="w-full drop-shadow-2xl" /></div>
      <div className="relative mx-auto max-w-[1200px] px-5">
        <Reveal className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-semibold" style={{ color: G.emerald }}>Certificates of analysis</span>
          <h2 className="mx-auto mt-4 max-w-[640px] text-[38px] font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-[54px]" style={{ color: G.ink }}>The lab report behind your vial.</h2>
          <p className="mx-auto mt-4 max-w-[480px] text-[16px]" style={{ color: "rgba(13,36,27,.62)" }}>173 certificates across 51 compounds. Search by compound or the lot number on your label.</p>
          <label className="mx-auto mt-7 flex max-w-[460px] items-center gap-3 rounded-full bg-white px-5 py-3.5 shadow-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden style={{ color: G.ink }}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="sr-only">Search certificates</span>
            <input placeholder="Compound or lot number" className="flex-1 bg-transparent text-[15px] outline-none" />
          </label>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[byId("bpc-157"), byId("ghk-cu"), byId("ipamorelin"), byId("semax")].map((p, i) => <Reveal key={p.id} delay={i * 0.06}><CoaCard p={p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

function Volume() {
  const tiers = [{ n: 3, off: 10, note: "Starter" }, { n: 5, off: 15, note: "Most chosen" }, { n: 10, off: 20, note: "Lab supply" }];
  const [sel, setSel] = useState(1);
  return (
    <section className="mx-auto mt-24 max-w-[1360px] px-5">
      <div className="relative overflow-hidden rounded-[34px] px-6 py-12 text-white sm:px-12" style={{ background: `linear-gradient(120deg, ${G.deep}, ${G.emerald})` }}>
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <span className="rounded-full px-3 py-1 text-[12px] font-bold" style={{ background: G.gold, color: G.deep }}>Volume pricing</span>
            <h2 className="mt-5 text-[34px] font-extrabold leading-[1.04] tracking-[-0.04em] sm:text-[44px]">Mix any compounds. The more vials, the lower the price.</h2>
            <p className="mt-4 max-w-[420px] text-white/70">Discounts apply across the whole cart, any compound, any size.</p>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Volume tier">
            {tiers.map((t, i) => (
              <button key={t.n} role="radio" aria-checked={sel === i} onClick={() => setSel(i)} className="relative rounded-[24px] p-5 text-left transition-colors" style={{ background: sel === i ? "#fff" : "rgba(255,255,255,.08)", color: sel === i ? G.ink : "#fff" }}>
                <p className="text-[12.5px] font-semibold opacity-70">{t.note}</p>
                <p className="mt-6 text-[44px] font-extrabold leading-none tracking-[-0.05em]">{t.off}%</p>
                <p className="mt-1 text-[14px] font-semibold">off {t.n}+ vials</p>
                {sel === i && <motion.span layoutId="grove-tier" className="absolute right-4 top-4 grid size-6 place-items-center rounded-full" style={{ background: G.emerald }}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 6.2l2.2 2.1 4.6-4.6" stroke="#fff" strokeWidth="1.6" fill="none" /></svg></motion.span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mt-24 overflow-hidden bg-white pt-16">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 lg:grid-cols-[1.1fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[320px] text-[14.5px]" style={{ color: "rgba(13,36,27,.6)" }}>New lots, restocks and reports. One short email when something changes.</p>
          <form className="mt-5 flex max-w-[360px] gap-2" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="grove-email" className="sr-only">Email</label>
            <input id="grove-email" type="email" placeholder="Email address" className="min-w-0 flex-1 rounded-full px-5 text-[14px] outline-none" style={{ background: G.mint, color: G.ink }} />
            <button className="rounded-full px-5 py-3 text-[14px] font-bold text-white" style={{ background: G.emerald }}>Join</button>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4" style={{ color: G.ink }}>
          {[["Library", ["Compounds", "Research panels", "Supplies"]], ["Quality", ["Lab reports", "How we test", "Storage"]], ["Support", ["Shipping", "Returns", "Contact"]], ["Company", ["About", "Wholesale", "Affiliates"]]].map(([h, ls]) => (
            <div key={h as string}><p className="text-[13px] font-bold opacity-50">{h as string}</p><ul className="mt-3 space-y-2 text-[14px]">{(ls as string[]).map((l) => <li key={l}><a href="#" className="hover:underline">{l}</a></li>)}</ul></div>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-[1360px] px-5 text-[12px] leading-relaxed" style={{ color: "rgba(13,36,27,.5)" }}>
        Products are for in vitro laboratory research only. Not for human or veterinary use, not for diagnostic procedures, and not evaluated by the FDA. 21+ only. © 2026 Zythex Labs.
      </p>
      <div aria-hidden className="mt-6 select-none whitespace-nowrap text-center font-extrabold leading-[0.86] tracking-[-0.07em]" style={{ fontSize: "clamp(120px, 26vw, 420px)", background: `linear-gradient(180deg, ${G.emerald} 0%, #B9DEC8 100%)`, WebkitBackgroundClip: "text", color: "transparent" }}>zythex</div>
    </footer>
  );
}

export default function Grove() {
  return (
    <CartProvider>
      <div
        className="min-h-screen overflow-x-clip"
        style={{
          ["--font-display" as string]: "var(--font-manrope)",
          fontFamily: "var(--font-manrope), system-ui, sans-serif",
          background: `radial-gradient(1000px 600px at 10% 0%, #E3F3E9 0%, transparent 60%), radial-gradient(900px 600px at 100% 40%, #E9F5EE 0%, transparent 60%), ${G.mint}`,
          color: G.ink,
          ["--cart-bg" as string]: "#FFFFFF",
          ["--cart-ink" as string]: G.ink,
          ["--cart-muted" as string]: "rgba(13,36,27,.55)",
          ["--cart-line" as string]: "rgba(13,36,27,.1)",
          ["--cart-soft" as string]: G.mint,
          ["--cart-accent" as string]: G.emerald,
          ["--cart-accent-ink" as string]: "#fff",
          ["--cart-scrim" as string]: "rgba(9,58,43,.35)",
        }}
      >
        <Ticker />
        <Nav />
        <main>
          <Hero />
          <Stats />
          <Areas />
          <Featured />
          <Story />
          <Reports />
          <Volume />
        </main>
        <Footer />
        <CartDrawer title="Your order" checkoutLabel="Continue to checkout" thumb={(p) => <Vial skin={skinFor(p)} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" />} />
      </div>
    </CartProvider>
  );
}
