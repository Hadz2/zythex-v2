"use client";

/**
 * "From checkout to your doorstep." Five order stages on a horizontal track, each with its own
 * animated visual. Advances on its own while in view until the visitor picks a stage.
 * Order numbers, items and tracking states are illustrative placeholders.
 */

import { animate, AnimatePresence, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "@/lib/products";
import { Box3D, Mark } from "./Box3D";
import { JOURNEY } from "./content";

const DEEP = "#0A3D3E", INK = "#0B2A2C", TEAL = "#0E7F7A", AQUA = "#8FD9CF";
const muted = "rgba(11,42,44,.64)";
const EASE = [0.16, 1, 0.3, 1] as const;

type R = (p: Product) => ReactNode;

function Check({ size = 18, delay = 0, draw = true }: { size?: number; delay?: number; draw?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      <motion.circle cx="10" cy="10" r="10" fill={TEAL} initial={draw ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 22, delay }} />
      <motion.path d="M5.6 10.4l2.9 2.8 5.9-6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: delay + 0.15, ease: EASE }} />
    </svg>
  );
}

function Confirmed({ items, render }: { items: Product[]; render: R }) {
  return (
    <div className="relative grid h-full place-items-center">
      <div className="absolute left-[12%] top-[16%] size-[42%] rounded-full opacity-60 blur-2xl" style={{ background: `radial-gradient(circle, ${AQUA}, transparent 70%)` }} />
      <motion.div initial={{ y: 30, opacity: 0, rotate: -4 }} animate={{ y: 0, opacity: 1, rotate: -4 }} transition={{ duration: 0.7, ease: EASE }} className="absolute left-[8%] top-[18%] hidden w-[34%] rounded-2xl bg-white/80 p-3 shadow-lg backdrop-blur sm:block">
        <div className="flex items-center gap-1.5"><Mark size={14} invert /><span className="text-[10px] font-bold" style={{ color: INK }}>Zythex Labs</span></div>
        <p className="mt-1.5 text-[11px] font-bold" style={{ color: INK }}>Your order is confirmed</p>
        <p className="text-[9.5px]" style={{ color: muted }}>Order ZX-000000 · sample email</p>
      </motion.div>
      <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.1, ease: EASE }} className="relative w-[min(62%,250px)] rounded-[30px] bg-[#0B2A2C] p-[7px] shadow-[0_40px_60px_-30px_rgba(11,42,44,.6)]">
        <div className="rounded-[24px] bg-white px-4 pb-5 pt-6">
          <div className="mx-auto w-fit"><Check size={44} delay={0.35} /></div>
          <p className="mt-3 text-center text-[17px] font-extrabold tracking-[-0.03em]" style={{ color: INK }}>Order confirmed</p>
          <p className="mt-0.5 text-center text-[11.5px]" style={{ color: muted }}>Order ZX-000000</p>
          <ul className="mt-4 space-y-2">
            {items.slice(0, 2).map((p, i) => (
              <motion.li key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.12, duration: 0.4 }} className="flex items-center gap-2.5 rounded-xl bg-[#EEF6F5] p-2">
                <span className="h-9 w-5">{render(p)}</span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-bold" style={{ color: INK }}>{p.name}</span>
                <span className="text-[11px]" style={{ color: muted }}>×1</span>
              </motion.li>
            ))}
          </ul>
          <p className="mt-3 text-center text-[10px]" style={{ color: muted }}>Sample order for illustration</p>
        </div>
      </motion.div>
    </div>
  );
}

function Preparing({ items, render }: { items: Product[]; render: R }) {
  return (
    <div className="relative grid h-full place-items-center">
      <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }} className="relative w-[min(78%,330px)] rounded-[24px] bg-white p-4 shadow-[0_34px_60px_-34px_rgba(11,42,44,.55)] sm:p-5">
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-extrabold tracking-[-0.02em]" style={{ color: INK }}>Picking list</p>
          <span className="rounded-full bg-[#E3F2EF] px-2.5 py-1 text-[11px] font-bold" style={{ color: TEAL }}>ZX-000000</span>
        </div>
        <ul className="mt-4 space-y-2.5">
          {items.slice(0, 3).map((p, i) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-[#F3F9F8] p-2.5">
              <span className="h-11 w-6">{render(p)}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-bold" style={{ color: INK }}>{p.name}</span><span className="block text-[11px]" style={{ color: muted }}>{p.mg} · Lot {p.lot}</span></span>
              <Check size={20} delay={0.5 + i * 0.55} />
            </li>
          ))}
        </ul>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#E3F2EF]"><motion.div className="h-full rounded-full" style={{ background: TEAL }} initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 1.9, delay: 0.3, ease: "easeInOut" }} /></div>
        <p className="mt-2 text-[11px]" style={{ color: muted }}>Each item checked against the order</p>
      </motion.div>
    </div>
  );
}

function Packed() {
  const reduce = useReducedMotion();
  const cy = useMotionValue(-38);
  useEffect(() => {
    if (reduce) return;
    const a = animate(cy, [-38, -22], { duration: 3.2, ease: [0.16, 1, 0.3, 1] });
    return () => a.stop();
  }, [reduce, cy]);
  return (
    <div className="relative h-full">
      <div className="absolute inset-x-[15%] bottom-[12%] top-[20%] rounded-full opacity-70 blur-3xl" style={{ background: `radial-gradient(circle, #FFFFFF, transparent 70%)` }} />
      <motion.div className="absolute inset-0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
        <Box3D className="h-full [--s:.62] sm:[--s:.8] [&>div]:scale-[var(--s)]" W={280} D={196} H={140} cx={-24} cy={cy} lid={0} label={1} />
      </motion.div>
      <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, type: "spring", stiffness: 300, damping: 20 }} className="absolute right-[8%] top-[10%] flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold shadow-md" style={{ color: TEAL }}><Check size={14} draw={false} /> Sealed</motion.span>
    </div>
  );
}

const ROUTE = "M44 196 C 96 196, 104 128, 160 128 S 236 70, 296 56";

function Dispatched() {
  const reduce = useReducedMotion();
  const route = useRef<SVGPathElement>(null);
  const t = useMotionValue(reduce ? 1 : 0);
  const mx = useMotionValue(44), my = useMotionValue(196);
  useEffect(() => {
    const place = (v: number) => {
      const el = route.current; if (!el) return;
      const pt = el.getPointAtLength(el.getTotalLength() * v);
      mx.set(pt.x); my.set(pt.y);
    };
    place(t.get());
    const unsub = t.on("change", place);
    const a = reduce ? (t.set(1), null) : animate(t, 1, { duration: 2.2, delay: 0.3, ease: "easeInOut" });
    return () => { unsub(); a?.stop(); };
  }, [reduce, t, mx, my]);
  return (
    <div className="relative grid h-full place-items-center">
      <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }} className="relative aspect-[340/250] w-[min(92%,440px)] overflow-hidden rounded-[24px] bg-[#F4FAF9] shadow-[0_34px_60px_-34px_rgba(11,42,44,.55)] ring-1 ring-[#0B2A2C]/5">
        <svg viewBox="0 0 340 250" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect width="340" height="250" fill="#EEF6F5" />
          {[[18, 20, 70, 50], [104, 18, 90, 56], [226, 96, 96, 60], [20, 92, 92, 56], [128, 158, 80, 70], [236, 176, 88, 56], [214, 14, 108, 26]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="8" fill="#DDEEEA" />)}
          {["M0 80 H340", "M0 150 H340", "M110 0 V250", "M214 0 V250"].map((d) => <path key={d} d={d} stroke="#fff" strokeWidth="9" />)}
          <path ref={route} d={ROUTE} stroke="#C5E3DD" strokeWidth="5" fill="none" strokeLinecap="round" />
          <motion.path d={ROUTE} stroke={TEAL} strokeWidth="5" fill="none" strokeLinecap="round" style={{ pathLength: t }} />
          <circle cx="296" cy="56" r="14" fill={TEAL} opacity=".16" />
          <circle cx="44" cy="196" r="7" fill={DEEP} />
          <g transform="translate(296 44)"><path d="M0 8 C 0 8 -9 -1 -9 -7 a 9 9 0 1 1 18 0 c 0 6 -9 15 -9 15 Z" fill={TEAL} /><circle cy="-7" r="3.2" fill="#fff" /></g>
          {/* parcel travelling along the route */}
          <motion.g style={{ x: mx, y: my }}>
            <rect x="-11" y="-9" width="22" height="18" rx="4" fill={DEEP} />
            <path d="M-11 -2 H11" stroke={AQUA} strokeWidth="1.6" />
          </motion.g>
        </svg>
        <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold shadow-sm" style={{ color: TEAL }}><span className="size-1.5 animate-pulse rounded-full" style={{ background: TEAL }} />In transit</span>
        <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold shadow-sm" style={{ color: muted }}>Illustrative route</span>
      </motion.div>
    </div>
  );
}

function Delivered() {
  const steps = ["Order confirmed", "Being prepared", "Packed", "Dispatched", "Delivered"];
  return (
    <div className="relative grid h-full grid-cols-[1.05fr_1fr] items-center gap-2 px-[4%]">
      <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }} className="relative z-10 rounded-[22px] bg-white p-4 shadow-[0_34px_60px_-34px_rgba(11,42,44,.55)]">
        <p className="text-[11px] font-semibold" style={{ color: muted }}>Tracking ZX 0000 0000</p>
        <p className="mt-0.5 text-[19px] font-extrabold tracking-[-0.03em]" style={{ color: INK }}>Delivered</p>
        <ul className="mt-3 space-y-[7px]">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-[11.5px] font-semibold" style={{ color: i === 4 ? INK : muted }}><Check size={14} delay={0.2 + i * 0.12} />{s}</li>
          ))}
        </ul>
      </motion.div>
      <div className="relative h-full">
        <div className="absolute inset-x-[6%] bottom-[22%] h-[16%] rounded-[50%]" style={{ background: "linear-gradient(180deg,#CFE5E0,#B9D8D1)", boxShadow: "inset 0 2px 0 rgba(255,255,255,.6)" }} />
        <motion.div className="absolute inset-0" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.25 }}>
          <Box3D className="h-full [--s:.42] sm:[--s:.55] [&>div]:scale-[var(--s)]" W={250} D={176} H={128} cx={-18} cy={-28} lid={0} label={1} />
        </motion.div>
      </div>
    </div>
  );
}

export function Journey({ items, render }: { items: Product[]; render: R }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || !inView || reduce) return;
    const t = setTimeout(() => setI((v) => (v + 1) % JOURNEY.length), 4600);
    return () => clearTimeout(t);
  }, [i, auto, inView, reduce]);
  const pick = (k: number) => { setAuto(false); setI(k); };
  const visual = [<Confirmed key="c" items={items} render={render} />, <Preparing key="p" items={items} render={render} />, <Packed key="k" />, <Dispatched key="d" />, <Delivered key="v" />][i];
  const n = JOURNEY.length;

  return (
    <div ref={ref}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="text-[32px] font-extrabold leading-[1.03] tracking-[-0.04em] text-balance sm:text-[46px]" style={{ color: INK }}>From checkout<br className="hidden sm:block" /> to your doorstep.</h2>
        <p className="max-w-[400px] text-[15.5px] leading-relaxed" style={{ color: muted }}>What you will see at each stage of an order, from the confirmation email to delivery.</p>
      </div>

      {/* track */}
      <div className="relative mt-8 sm:mt-10" role="tablist" aria-label="Order stages">
        <div className="absolute left-[22px] right-[22px] top-[21px] h-[3px] rounded-full bg-[#0B2A2C]/10" aria-hidden />
        <motion.div className="absolute left-[22px] top-[21px] h-[3px] rounded-full" style={{ background: TEAL }} animate={{ width: `calc((100% - 44px) * ${i / (n - 1)})` }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} aria-hidden />
        <ol className="relative flex justify-between">
          {JOURNEY.map((s, k) => {
            const on = k === i, done = k < i;
            return (
              <li key={s.id} className="flex flex-col items-center">
                <button role="tab" aria-selected={on} aria-label={s.t} onClick={() => pick(k)} className="relative grid size-11 place-items-center rounded-full text-[14px] font-bold transition-colors duration-300 [-webkit-tap-highlight-color:transparent]" style={{ background: on || done ? TEAL : "#fff", color: on || done ? "#fff" : INK, boxShadow: on ? `0 0 0 5px ${AQUA}66` : "0 4px 12px -6px rgba(11,42,44,.35)" }}>
                  {done ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden><path d="M3.5 8.4l3 2.9 6-6.2" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : k + 1}
                </button>
                <span className="mt-2.5 hidden text-center text-[13px] font-semibold sm:block" style={{ color: on ? INK : muted }}>{s.t}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-6 grid items-center gap-5 sm:mt-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10">
        <div className="relative aspect-[4/3.3] overflow-hidden rounded-[24px] sm:aspect-[16/10] sm:rounded-[28px]" style={{ background: "radial-gradient(80% 70% at 50% 40%, #FFFFFF 0%, #E4F3F0 60%, #CDE8E2 100%)" }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.01 }} transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}>
              {visual}
            </motion.div>
          </AnimatePresence>
        </div>
        <div aria-live="polite">
          <p className="text-[13px] font-semibold tabular-nums" style={{ color: TEAL }}>Stage {i + 1} of {n}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: reduce ? 0 : 0.25 }}>
              <h3 className="mt-1 text-[24px] font-extrabold tracking-[-0.035em] sm:text-[30px]" style={{ color: INK }}>{JOURNEY[i].t}</h3>
              <p className="mt-2 max-w-[380px] text-[15.5px] leading-relaxed" style={{ color: muted }}>{JOURNEY[i].d}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 flex gap-2">
            <button onClick={() => pick((i - 1 + n) % n)} className="h-11 rounded-full bg-white px-5 text-[14px] font-semibold shadow-sm" style={{ color: INK }}>Previous</button>
            <button onClick={() => pick((i + 1) % n)} className="h-11 rounded-full px-5 text-[14px] font-semibold text-white" style={{ background: INK }}>Next stage</button>
          </div>
        </div>
      </div>
    </div>
  );
}
