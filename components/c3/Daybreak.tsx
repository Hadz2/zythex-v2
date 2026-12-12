"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CartDrawer, CartProvider, useCart } from "@/components/cart/Cart";
import { CountUp, EASE, Magnetic, Marquee, Reveal, Tilt, useCountdown } from "@/components/fx";
import { Vial, type VialSkin } from "@/components/Vial";
import { byId, money, products, type Product } from "@/lib/products";

const Vial3D = dynamic(() => import("./Vial3D"), { ssr: false, loading: () => <HeroFallback /> });

export const D = {
  ink: "#0F1217",
  night: "#171B23",
  sun: "#F2793F",
  amber: "#FFB25E",
  copper: "#C47443",
  porcelain: "#FBF6F2",
  peach: "#FFE8DA",
  text: "#15181E",
};

export const skin: VialSkin = { capTop: D.copper, capRing: "#8d939b", glass: "smoke", label: "#F6EFE7", ink: D.text, band: "#E8743B", brand: "ZYTHEX", layout: "daybreak" };

function HeroFallback() {
  return <div className="grid h-full place-items-center"><div className="w-[34%]"><Vial skin={skin} name="GHK-Cu" mg="50 mg" className="w-full" /></div></div>;
}

export function Logo({ dark = false }: { dark?: boolean }) {
  const fg = dark ? D.text : "#fff";
  return (
    <span className="flex items-center gap-2.5" aria-label="Zythex Labs">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        <defs><linearGradient id="db-sun" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={D.amber} /><stop offset="1" stopColor={D.sun} /></linearGradient></defs>
        <path d="M3 18a12 12 0 0 1 24 0Z" fill="url(#db-sun)" />
        <path d="M2 22.5h26" stroke={fg} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M2 27h26" stroke={fg} strokeWidth="2.4" strokeLinecap="round" opacity=".45" />
      </svg>
      <span className="text-[19px] font-extrabold tracking-[0.14em]" style={{ color: fg, fontStretch: "112%" }}>ZYTHEX</span>
    </span>
  );
}

function TopBars() {
  const { h, m, s, pad } = useCountdown(18);
  const items = ["New: MOTS-c lot ZX-2610 published", "Ships today if ordered by 2 pm ET", "Every lot tested by two labs", "Gift cards now available", "Free cold pack on every order"];
  return (
    <div className="relative z-30">
      <div className="bg-black text-white/80">
        <Marquee speed={50} className="py-1.5">
          {items.map((t) => <span key={t} className="mx-6 whitespace-nowrap text-[12px] font-medium">{t}</span>)}
        </Marquee>
      </div>
      <div className="text-[#2a1206]" style={{ background: `linear-gradient(90deg, ${D.amber}, ${D.sun} 60%, #E3612F)` }}>
        <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-3 px-4 py-2 text-[13px] font-semibold sm:gap-4">
          <span className="hidden rounded-full bg-[#2a1206] px-2.5 py-0.5 text-[11px] font-bold text-[#FFD7B5] sm:inline">The Daybreak Drop</span>
          <span>Buy 2, get 1 free on every compound</span>
          <span className="tabular-nums">{pad(h)}:{pad(m)}:{pad(s)}</span>
          <a href="#shop" className="hidden rounded-full bg-white/90 px-3 py-1 text-[12px] font-bold sm:inline">Shop the drop</a>
        </div>
      </div>
    </div>
  );
}

function Nav({ onDark }: { onDark: boolean }) {
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-3 z-40 mx-auto -mb-[76px] mt-3 max-w-[1320px] px-4">
      <nav className={`flex items-center justify-between gap-4 rounded-full border py-2 pl-5 pr-2 backdrop-blur-xl transition-colors duration-500 ${onDark ? "border-white/10 bg-white/[.06]" : "border-black/5 bg-white/80 shadow-[0_10px_40px_-15px_rgba(0,0,0,.2)]"}`}>
        <a href="#"><Logo dark={!onDark} /></a>
        <ul className={`hidden items-center gap-7 text-[14px] font-medium lg:flex ${onDark ? "text-white/75" : "text-[#15181E]/75"}`}>
          {["Shop all", "Stacks", "Lab reports", "Membership", "About"].map((l) => (
            <li key={l}><a href="#shop" className={`transition-colors ${onDark ? "hover:text-white" : "hover:text-black"}`}>{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <button aria-label="Search" className={`grid size-10 place-items-center rounded-full ${onDark ? "text-white hover:bg-white/10" : "text-[#15181E] hover:bg-black/5"}`}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full py-2.5 pl-4 pr-2.5 text-[14px] font-semibold" style={{ background: onDark ? "#fff" : D.text, color: onDark ? D.text : "#fff" }} aria-label={`Open cart, ${count} items`}>
            Cart
            <motion.span key={count} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="grid size-6 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: D.sun }}>{count}</motion.span>
          </button>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const { add } = useCart();
  const { h, m, s, pad } = useCountdown(18);
  return (
    <section className="relative overflow-hidden pb-16 pt-[120px] text-white" style={{ background: D.ink }}>
      {/* sunrise */}
      <motion.div initial={reduce ? false : { y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 2.2, ease: EASE }} className="pointer-events-none absolute left-1/2 top-[40%] aspect-square w-[900px] -translate-x-1/2 rounded-full lg:left-[72%]" style={{ background: `radial-gradient(circle at 50% 50%, ${D.amber} 0%, ${D.sun} 20%, rgba(201,84,46,.6) 36%, rgba(120,40,30,.28) 52%, transparent 68%)`, filter: "blur(18px)", opacity: 0.9 }} />
      <div className="pointer-events-none absolute inset-x-0 top-[72%] h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[72%]" style={{ background: "linear-gradient(180deg, rgba(15,18,23,.2), #0F1217 70%)", backdropFilter: "blur(2px)" }} />
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[.06]" aria-hidden><defs><pattern id="db-grid" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M64 0H0V64" fill="none" stroke="#fff" strokeWidth=".6" /></pattern></defs><rect width="100%" height="100%" fill="url(#db-grid)" /></svg>

      <div className="relative mx-auto grid max-w-[1320px] items-center gap-6 px-5 lg:grid-cols-[1fr_1.05fr]">
        <div className="relative z-10 lg:pt-0">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[12.5px] font-medium text-white/80 backdrop-blur">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full opacity-60" style={{ background: D.amber }} /><span className="relative inline-flex size-2 rounded-full" style={{ background: D.amber }} /></span>
            1,284 researchers ordered this week
          </motion.p>
          <h1 className="mt-6 text-[44px] font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-[68px] lg:text-[80px]" style={{ fontStretch: "88%" }}>
            {["Small lots.", "Proven in", "every one."].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.1, ease: EASE }} style={i === 2 ? { background: `linear-gradient(90deg, #FFD3A8, ${D.amber} 40%, ${D.sun})`, WebkitBackgroundClip: "text", color: "transparent" } : undefined}>{l}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.9 }} className="mt-6 max-w-[460px] text-[17px] leading-relaxed text-white/65">
            Research peptides synthesised in lots of 500 vials or fewer, each one verified by two independent labs before it leaves us.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.9, ease: EASE }} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a href="#shop" className="relative inline-flex items-center gap-2 overflow-hidden rounded-full px-7 py-4 text-[15px] font-bold text-[#2a1206]" style={{ background: `linear-gradient(90deg, ${D.amber}, ${D.sun})`, boxShadow: "0 12px 40px -10px rgba(242,121,63,.7)" }}>
                Shop the drop
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
              </a>
            </Magnetic>
            <button onClick={() => add("ghk-cu")} className="rounded-full border border-white/15 bg-white/5 px-6 py-4 text-[15px] font-semibold text-white backdrop-blur hover:bg-white/10">Add GHK-Cu · {money(34)}</button>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.9, ease: EASE }} className="mt-10 inline-flex items-center gap-5 rounded-[22px] border border-white/10 bg-white/[.04] p-4 pr-6 backdrop-blur-md">
            <div className="text-[12px] leading-tight text-white/60">Drop<br />ends in</div>
            {[[h, "hrs"], [m, "min"], [s, "sec"]].map(([v, u]) => (
              <div key={u as string} className="text-center">
                <div className="min-w-[54px] rounded-xl bg-white/[.07] px-2 py-1.5 text-[26px] font-bold tabular-nums" style={{ fontStretch: "90%" }}>{pad(v as number)}</div>
                <div className="mt-1 text-[10.5px] text-white/50">{u as string}</div>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative order-first -mt-4 h-[380px] sm:h-[560px] lg:order-none lg:mt-0 lg:h-[680px]">
          <Vial3D name="GHK-Cu" mg="50 mg" />
          {[
            { t: "Copper flip-off seal", s: "Tamper evident", c: "left-[4%] top-[14%]" },
            { t: "99.86% HPLC", s: "Lot ZX-2612-G", c: "right-[2%] top-[34%]" },
            { t: "Smoked borosilicate", s: "Blocks 98% of UV", c: "left-[2%] bottom-[22%]" },
          ].map((a, i) => (
            <motion.div key={a.t} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.2 + i * 0.15, duration: 0.7, ease: EASE }} className={`pointer-events-none absolute ${a.c} hidden rounded-2xl border border-white/10 bg-black/35 px-4 py-2.5 backdrop-blur-md sm:block`}>
              <p className="text-[13px] font-semibold">{a.t}</p>
              <p className="text-[11.5px] text-white/55">{a.s}</p>
            </motion.div>
          ))}
          <p className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 text-[12px] text-white/45">Drag to turn the vial</p>
        </div>
      </div>
    </section>
  );
}

function ProductTile({ p, big = false }: { p: Product; big?: boolean }) {
  const { add } = useCart();
  return (
    <Tilt max={big ? 4 : 7} className={`group relative overflow-hidden rounded-[30px] ${big ? "lg:col-span-2 lg:row-span-2" : ""}`}>
      <div className="relative h-full overflow-hidden rounded-[30px] p-5" style={{ background: "linear-gradient(180deg,#FFFFFF 0%,#FFF1E8 100%)", boxShadow: "inset 0 0 0 1px rgba(21,24,30,.05)" }}>
        <div className="pointer-events-none absolute left-1/2 top-[62%] aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 transition-all duration-700 group-hover:scale-110 group-hover:opacity-100" style={{ background: `radial-gradient(circle, ${D.amber}66 0%, ${D.sun}22 45%, transparent 70%)` }} />
        <div className="relative flex items-start justify-between">
          <div>
            {p.tag && <span className="mb-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold text-white" style={{ background: D.text }}>{p.tag}</span>}
            <h3 className={`${big ? "text-[34px]" : "text-[20px]"} font-extrabold leading-none tracking-[-0.03em]`} style={{ fontStretch: "90%" }}>{p.name}</h3>
            <p className="mt-1.5 text-[13px] text-black/50">{p.mg} · {p.purity}% HPLC</p>
          </div>
          <p className={`${big ? "text-[22px]" : "text-[16px]"} font-bold tabular-nums`}>{money(p.price)}</p>
        </div>
        <div className={`relative mx-auto ${big ? "my-6 w-[38%]" : "my-3 w-[42%]"} transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-3 group-hover:rotate-[4deg]`} style={{ transform: "translateZ(40px)" }}>
          <Vial skin={skin} name={p.name} mg={p.mg} lot={p.lot} className="w-full drop-shadow-[0_24px_24px_rgba(60,25,10,.35)]" />
        </div>
        {big && <p className="relative max-w-[360px] text-[14.5px] leading-relaxed text-black/60">The compound researchers reorder most. Lot ZX-2611-B passed all twelve assays, with the full report published.</p>}
        <button onClick={() => add(p.id)} className="relative mt-4 flex w-full items-center justify-between rounded-full py-3 pl-5 pr-2 text-[14px] font-semibold text-white transition-[filter] hover:brightness-125" style={{ background: D.text }} aria-label={`Add ${p.name} to cart`}>
          Add to cart
          <span className="grid size-8 place-items-center rounded-full text-[#2a1206] transition-transform duration-300 group-hover:rotate-90" style={{ background: D.amber }}>+</span>
        </button>
      </div>
    </Tilt>
  );
}

function Shop() {
  const list = products.slice(1, 7);
  return (
    <section id="shop" className="relative scroll-mt-24 px-5 pb-24 pt-24" style={{ background: `radial-gradient(900px 500px at 80% 0%, ${D.peach} 0%, transparent 60%), radial-gradient(700px 500px at 0% 60%, #FCEFE6 0%, transparent 60%), ${D.porcelain}`, color: D.text }}>
      <div className="mx-auto max-w-[1320px]">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[14px] font-semibold" style={{ color: D.sun }}>The library</p>
            <h2 className="mt-2 text-[44px] font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-[60px]" style={{ fontStretch: "88%" }}>Compounds in this drop</h2>
          </div>
          <p className="max-w-[380px] text-[15px] text-black/60">Every vial below is part of Buy 2, get 1 free. Mix compounds freely; the free vial is the lowest priced one.</p>
        </Reveal>
        <div className="mt-12 grid auto-rows-auto gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <ProductTile p={products[0]} big />
          {list.slice(0, 4).map((p) => <ProductTile key={p.id} p={p} />)}
        </div>
      </div>
    </section>
  );
}

function WindowReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const inset = useTransform(scrollYProgress, [0, 0.6], reduce ? [0, 0] : [22, 0]);
  const radius = useTransform(scrollYProgress, [0, 0.6], reduce ? [0, 0] : [48, 0]);
  const clip = useTransform([inset, radius], ([i, r]) => `inset(${i}% ${(i as number) * 1.4}% ${i}% ${(i as number) * 1.4}% round ${r}px)`);
  const wordL = useTransform(scrollYProgress, [0, 0.6], ["0%", "-22%"]);
  const wordR = useTransform(scrollYProgress, [0, 0.6], ["0%", "22%"]);
  const textOp = useTransform(scrollYProgress, [0.45, 0.7], [0, 1]);
  const textY = useTransform(scrollYProgress, [0.45, 0.7], [40, 0]);

  return (
    <section ref={ref} className="relative h-[200vh]" style={{ background: D.porcelain }}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[44vw] text-[12vw] font-extrabold leading-none tracking-[-0.05em]" style={{ color: D.text, fontStretch: "80%" }} aria-hidden>
          <motion.span style={{ x: wordL }}>Two</motion.span>
          <motion.span style={{ x: wordR }}>labs</motion.span>
        </div>
        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          <div className="absolute inset-0" style={{ background: `radial-gradient(60% 70% at 50% 110%, ${D.amber} 0%, ${D.sun} 30%, #7A2E1C 62%, ${D.ink} 100%)` }} />
          <div className="absolute inset-x-0 top-[68%] h-px bg-white/30" />
          <div className="absolute left-1/2 top-1/2 flex w-[min(90vw,1100px)] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-10 text-white lg:flex-row lg:justify-between">
            <motion.div style={{ opacity: textOp, y: textY }} className="max-w-[440px] text-center lg:text-left">
              <p className="text-[14px] font-semibold text-white/70">Why Zythex</p>
              <h2 className="mt-3 text-[38px] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[54px]" style={{ fontStretch: "88%" }}>Two labs sign off on every lot. Then we ship it.</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-white/75">One lab measures purity by HPLC. A second confirms identity by mass spectrometry. If they disagree, the lot never goes on sale.</p>
            </motion.div>
            <div className="float-y w-[150px] sm:w-[190px]"><Vial skin={skin} name="BPC-157" mg="10 mg" lot="ZX-2611-B" className="w-full drop-shadow-[0_40px_40px_rgba(0,0,0,.5)]" /></div>
            <motion.ul style={{ opacity: textOp, y: textY }} className="grid gap-3 text-[14px]">
              {[["≤ 500", "vials per lot"], ["12", "assays per lot"], ["2", "independent labs"]].map(([a, b]) => (
                <li key={b} className="flex min-w-[220px] items-baseline gap-3 rounded-2xl border border-white/15 bg-black/20 px-5 py-3 backdrop-blur"><b className="text-[26px] tracking-[-0.03em]" style={{ fontStretch: "90%" }}>{a}</b><span className="text-white/70">{b}</span></li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function StackBuilder() {
  const { add } = useCart();
  const [picked, setPicked] = useState<string[]>(["bpc-157"]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 3 ? [...p, id] : p));
  const total = picked.reduce((a, id) => a + byId(id).price, 0);
  const free = picked.length === 3 ? Math.min(...picked.map((id) => byId(id).price)) : 0;
  return (
    <section className="px-5 py-24" style={{ background: D.porcelain, color: D.text }}>
      <div className="mx-auto grid max-w-[1320px] gap-10 rounded-[36px] bg-white p-6 shadow-[0_40px_100px_-50px_rgba(60,25,10,.35)] sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:p-14">
        <Reveal>
          <span className="rounded-full px-3 py-1 text-[12px] font-bold text-[#2a1206]" style={{ background: D.peach }}>Build a stack</span>
          <h2 className="mt-5 text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]" style={{ fontStretch: "88%" }}>Pick three. The third one is on us.</h2>
          <p className="mt-4 max-w-[420px] text-[15.5px] text-black/60">Tap compounds to fill your tray. When it is full, the lowest priced vial comes off the total.</p>
          <div className="mt-8 flex gap-3">
            {[0, 1, 2].map((i) => {
              const id = picked[i];
              return (
                <div key={i} className="relative grid h-[150px] flex-1 place-items-center rounded-[22px] border-2 border-dashed" style={{ borderColor: id ? "transparent" : "rgba(21,24,30,.12)", background: id ? "linear-gradient(180deg,#FFF6EF,#FFE6D5)" : "transparent" }}>
                  <AnimatePresence mode="popLayout">
                    {id ? (
                      <motion.div key={id} layoutId={`stack-${id}`} initial={{ y: -20, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} className="w-[46%]">
                        <Vial skin={skin} name={byId(id).name} mg={byId(id).mg} className="w-full" />
                      </motion.div>
                    ) : (
                      <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] text-black/35">Slot {i + 1}</motion.span>
                    )}
                  </AnimatePresence>
                  {i === 2 && <span className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5 text-[10.5px] font-bold text-white" style={{ background: D.sun }}>Free</span>}
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px]">
              <span className="text-black/50">Stack total </span>
              <b className="text-[24px] tabular-nums">{money(total - free)}</b>
              {free > 0 && <span className="ml-2 text-[14px] text-black/40 line-through">{money(total)}</span>}
            </p>
            <button disabled={!picked.length} onClick={() => picked.forEach(add)} className="rounded-full px-6 py-3.5 text-[14px] font-bold text-white disabled:opacity-40" style={{ background: D.text }}>Add stack to cart</button>
          </div>
        </Reveal>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {products.map((p) => {
            const on = picked.includes(p.id);
            return (
              <button key={p.id} onClick={() => toggle(p.id)} aria-pressed={on} className="group relative flex flex-col items-center rounded-[20px] p-3 text-center transition-colors" style={{ background: on ? "#FFF0E6" : "#F7F3F0", boxShadow: on ? `inset 0 0 0 2px ${D.sun}` : "none" }}>
                <span className="w-[52%] transition-transform duration-300 group-hover:-translate-y-1"><Vial skin={skin} name={p.name} mg={p.mg} shadow={false} className="w-full" /></span>
                <span className="mt-2 text-[13px] font-bold">{p.name}</span>
                <span className="text-[12px] text-black/50">{money(p.price)}</span>
                {on && <span className="absolute right-2 top-2 grid size-5 place-items-center rounded-full text-white" style={{ background: D.sun }}><svg width="10" height="10" viewBox="0 0 12 12" aria-hidden><path d="M2.5 6.2l2.2 2.1 4.6-4.6" stroke="#fff" strokeWidth="1.8" fill="none" /></svg></span>}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Chromatogram() {
  const reduce = useReducedMotion();
  const d = "M0 180 L60 178 L110 176 L150 172 L170 160 L180 168 L200 176 L260 175 L300 170 L318 150 L326 20 L334 150 L352 172 L420 176 L470 174 L488 166 L496 174 L560 177 L640 178";
  return (
    <svg viewBox="0 0 640 200" className="h-auto w-full" aria-label="HPLC chromatogram showing a single dominant peak">
      <defs><linearGradient id="db-peak" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={D.amber} stopOpacity=".45" /><stop offset="1" stopColor={D.sun} stopOpacity="0" /></linearGradient></defs>
      {[40, 80, 120, 160].map((y) => <line key={y} x1="0" x2="640" y1={y} y2={y} stroke="#fff" strokeOpacity=".06" />)}
      <motion.path d={`${d} L640 200 L0 200 Z`} fill="url(#db-peak)" initial={{ opacity: reduce ? 1 : 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.2, duration: 1 }} />
      <motion.path d={d} fill="none" stroke={D.amber} strokeWidth="2.2" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 2, ease: [0.65, 0, 0.35, 1] }} />
      <motion.g initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 1.6, duration: 0.7 }}>
        <line x1="326" x2="326" y1="20" y2="8" stroke="#fff" strokeOpacity=".5" />
        <text x="336" y="14" fill="#fff" fontSize="12" fontWeight="700">GHK-Cu · 99.86% area</text>
        <text x="336" y="30" fill="#fff" fillOpacity=".5" fontSize="10.5">Retention 7.42 min</text>
      </motion.g>
    </svg>
  );
}

function Quality() {
  return (
    <section id="reports" className="relative overflow-hidden px-5 py-24 text-white" style={{ background: D.ink }}>
      <div className="pointer-events-none absolute -right-60 -top-60 size-[700px] rounded-full opacity-30 blur-3xl" style={{ background: `radial-gradient(circle, ${D.sun}, transparent 60%)` }} />
      <div className="relative mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="text-[14px] font-semibold" style={{ color: D.amber }}>Quality and testing</p>
          <h2 className="mt-3 text-[40px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[56px]" style={{ fontStretch: "88%" }}>Read the report before you order.</h2>
          <p className="mt-5 max-w-[440px] text-[16px] leading-relaxed text-white/60">Every lot page shows the chromatogram, the mass spectrum and the lab that ran them. Scan the code on your vial to open the same report.</p>
          <div className="mt-8 grid max-w-[460px] grid-cols-3 gap-3">
            {[[99.6, 1, "%", "average purity"], [173, 0, "", "reports published"], [0, 0, "", "lots withheld this year"]].map(([v, dec, suf, l]) => (
              <div key={l as string} className="rounded-2xl border border-white/10 bg-white/[.04] p-4">
                <p className="text-[28px] font-bold tracking-[-0.03em]" style={{ fontStretch: "90%" }}><CountUp to={v as number} decimals={dec as number} suffix={suf as string} /></p>
                <p className="mt-1 text-[12px] text-white/50">{l as string}</p>
              </div>
            ))}
          </div>
          <a href="#reports" className="mt-8 inline-flex rounded-full bg-white px-6 py-3.5 text-[14px] font-bold" style={{ color: D.text }}>Browse all lab reports</a>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-[30px] border border-white/10 bg-white/[.03] p-6 backdrop-blur sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-14 w-9"><Vial skin={skin} name="GHK-Cu" mg="50 mg" shadow={false} className="h-full w-full" /></div>
                <div><p className="font-bold">GHK-Cu 50 mg</p><p className="text-[12.5px] text-white/50">Lot ZX-2612-G · tested Dec 02, 2026</p></div>
              </div>
              <span className="rounded-full px-3 py-1 text-[12px] font-bold text-[#2a1206]" style={{ background: D.amber }}>12 of 12 passed</span>
            </div>
            <div className="mt-8"><Chromatogram /></div>
            <div className="mt-6 grid gap-2 text-[13px] sm:grid-cols-3">
              {[["HPLC purity", "99.86%"], ["Mass (LC-MS)", "340.38 Da ✓"], ["Endotoxin", "< 0.5 EU/mg"]].map(([a, b]) => (
                <div key={a} className="flex justify-between rounded-xl bg-white/[.05] px-4 py-3"><span className="text-white/55">{a}</span><b>{b}</b></div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative overflow-hidden px-5 pb-8 pt-20 text-white" style={{ background: D.ink }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${D.sun}, transparent)` }} />
      <div className="pointer-events-none absolute -bottom-[480px] left-1/2 aspect-square w-[900px] -translate-x-1/2 rounded-full opacity-50 blur-2xl" style={{ background: `radial-gradient(circle, ${D.sun} 0%, rgba(201,84,46,.3) 35%, transparent 60%)` }} />
      <div className="relative mx-auto max-w-[1320px]">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-[340px] text-[15px] text-white/60">Get the next drop a day early, plus new lot reports as they publish.</p>
            <form className="mt-5 flex max-w-[400px] gap-2 rounded-full border border-white/10 bg-white/5 p-1.5" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="db-email" className="sr-only">Email</label>
              <input id="db-email" type="email" placeholder="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-[14px] outline-none placeholder:text-white/40" />
              <button className="rounded-full px-5 py-2.5 text-[14px] font-bold text-[#2a1206]" style={{ background: `linear-gradient(90deg, ${D.amber}, ${D.sun})` }}>Get early access</button>
            </form>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[["Shop", ["All compounds", "Stacks", "Supplies", "Gift cards"]], ["Science", ["Lab reports", "How we test", "Storage guide"]], ["Company", ["About", "Membership", "Wholesale"]], ["Help", ["Shipping", "Returns", "Contact"]]].map(([h, ls]) => (
              <div key={h as string}><p className="text-[13px] font-semibold text-white/45">{h as string}</p><ul className="mt-3 space-y-2 text-[14px]">{(ls as string[]).map((l) => <li key={l}><a href="#" className="hover:text-white text-white/85">{l}</a></li>)}</ul></div>
            ))}
          </div>
        </div>
        <p className="mt-20 border-t border-white/10 pt-6 text-[12px] leading-relaxed text-white/40">Zythex Labs products are intended for in vitro laboratory research only. Not for human or veterinary use, not a drug, food or cosmetic, and not evaluated by the FDA. Buyers must be 21 or older. © 2026 Zythex Labs.</p>
      </div>
    </footer>
  );
}

function SocialToast() {
  const feed = [["Austin, TX", "BPC-157"], ["Denver, CO", "GHK-Cu"], ["Raleigh, NC", "a 3-vial stack"], ["Portland, OR", "NAD+"]];
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    const show = setTimeout(() => setI(0), 6000);
    const t = setInterval(() => setI((v) => (v === null ? 0 : (v + 1) % feed.length)), 9000);
    return () => { clearTimeout(show); clearInterval(t); };
  }, [feed.length]);
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-50 hidden sm:block" aria-live="polite">
      <AnimatePresence mode="wait">
        {i !== null && (
          <motion.div key={i} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.45, ease: EASE }} className="flex items-center gap-3 rounded-2xl bg-white/95 py-2.5 pl-2.5 pr-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,.35)] backdrop-blur" style={{ color: D.text }}>
            <span className="grid h-11 w-9 place-items-center rounded-xl" style={{ background: D.peach }}><span className="h-9 w-5"><Vial skin={skin} name="" mg="" shadow={false} className="h-full w-full" /></span></span>
            <span className="text-[12.5px] leading-snug"><b>Someone in {feed[i][0]}</b><br /><span className="text-black/55">ordered {feed[i][1]} · {3 + i * 4} min ago</span></span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Daybreak() {
  const [onDark, setOnDark] = useState(true);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const hero = typeof window !== "undefined" ? window.innerHeight * 0.92 : 800;
    setOnDark(y < hero);
  });
  return (
    <CartProvider>
      <div
        className="min-h-screen overflow-x-clip"
        style={{
          ["--font-display" as string]: "var(--font-bricolage)",
          fontFamily: "var(--font-bricolage), system-ui, sans-serif",
          background: D.ink,
          ["--cart-bg" as string]: D.porcelain,
          ["--cart-ink" as string]: D.text,
          ["--cart-muted" as string]: "rgba(21,24,30,.55)",
          ["--cart-line" as string]: "rgba(21,24,30,.1)",
          ["--cart-soft" as string]: "#F3EAE3",
          ["--cart-accent" as string]: D.text,
          ["--cart-accent-ink" as string]: "#fff",
          ["--cart-scrim" as string]: "rgba(10,8,6,.5)",
        }}
      >
        <TopBars />
        <Nav onDark={onDark} />
        <main>
          <Hero />
          <Shop />
          <WindowReveal />
          <StackBuilder />
          <Quality />
        </main>
        <Footer />
        <SocialToast />
        <CartDrawer thumb={(p) => <Vial skin={skin} name={p.name} mg={p.mg} shadow={false} className="h-full w-full" />} />
      </div>
    </CartProvider>
  );
}
