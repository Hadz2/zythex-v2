"use client";

/**
 * "Carefully packed. Promptly delivered." Split layout kept from Concept 5's story row.
 * Visual: an exploded packaging composition (CSS 3D box with the lid lifted, vials in the insert,
 * a floating mailer and insert card). Each layer is independent so photography can replace it.
 * Information: shipping topics from content.ts; operational details are placeholders.
 */

import { animate, AnimatePresence, motion, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "@/lib/products";
import { Box3D, Mark } from "./Box3D";
import { SHIPPING_POINTS } from "./content";

const DEEP = "#0A3D3E", INK = "#0B2A2C", TEAL = "#0E7F7A";
const muted = "rgba(11,42,44,.64)";
const EASE = [0.16, 1, 0.3, 1] as const;

const ICONS: Record<string, ReactNode> = {
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  box: <><path d="M4 8.5 12 4.5l8 4v7L12 19.5l-8-4z" /><path d="M4 8.5l8 4 8-4M12 12.5v7" /></>,
  truck: <><path d="M3 6.5h10.5v9H3zM13.5 9.5h4l3 3v3h-7" /><circle cx="7" cy="17" r="1.8" /><circle cx="17" cy="17" r="1.8" /></>,
  pin: <><path d="M12 20.5s6.5-5.6 6.5-10.6a6.5 6.5 0 1 0-13 0c0 5 6.5 10.6 6.5 10.6Z" /><circle cx="12" cy="10" r="2.3" /></>,
  chat: <><path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z" /><path d="M8.5 10.5h7" /></>,
};

export function ShipIcon({ name, open }: { name: string; open?: boolean }) {
  return (
    <span className="grid size-11 shrink-0 place-items-center rounded-2xl transition-colors duration-300 max-[379px]:hidden" style={{ background: open ? TEAL : "#E3F2EF", color: open ? "#fff" : TEAL }}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICONS[name]}</svg>
    </span>
  );
}

export function Mailer({ className = "" }: { className?: string }) {
  return (
    <div className={`relative aspect-[1.45/1] overflow-hidden rounded-[10px] ${className}`} style={{ background: "linear-gradient(150deg,#13605F 0%,#0A3D3E 70%)", boxShadow: "0 24px 40px -18px rgba(3,30,31,.55), inset 0 1px 0 rgba(255,255,255,.15)" }}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 145 100" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0 L72.5 46 L145 0" fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="1.2" />
        <rect x="0" y="0" width="145" height="6" fill="rgba(255,255,255,.08)" />
      </svg>
      <div className="absolute bottom-[14%] left-[9%] flex items-center gap-1.5"><Mark size={16} /><span className="text-[13px] font-extrabold tracking-[-0.04em] text-white">zythex</span></div>
      <div className="absolute bottom-[16%] right-[8%] h-[3px] w-[22%] rounded-full bg-[#8FD9CF]" />
    </div>
  );
}

export function ShippingArt({ products, render }: { products: Product[]; render: (p: Product) => ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const cy = useMotionValue(-34);
  useEffect(() => {
    if (reduce || !inView) return;
    const a = animate(cy, [-34, -24, -34], { duration: 9, ease: "easeInOut", repeat: Infinity });
    return () => a.stop();
  }, [reduce, inView, cy]);
  const items = products.slice(0, 3).map((p, i) => ({ p, x: (i - 1) * 70, z: 20, drop: i === 1 ? 26 : 12, render }));
  return (
    <div ref={ref} className="relative aspect-[5/4.4] overflow-hidden rounded-[24px] sm:aspect-[5/4] sm:rounded-[28px]" style={{ background: "radial-gradient(70% 60% at 55% 38%, #FFFFFF 0%, #E2F2EE 55%, #C6E5DF 100%)" }}>
      <div className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: "radial-gradient(circle, rgba(14,127,122,.12) 1px, transparent 1.4px)", backgroundSize: "18px 18px", maskImage: "radial-gradient(70% 60% at 50% 50%, #000, transparent)" }} aria-hidden />
      {/* back layer: padded mailer */}
      <div className="float-y absolute left-[5%] top-[9%] w-[34%] -rotate-[12deg]" style={{ animationDuration: "7s" }}><Mailer /></div>
      {/* centre: exploded box */}
      <div className="absolute inset-x-0 bottom-[2%] top-[10%]">
        <Box3D className="h-full [--s:.52] min-[380px]:[--s:.64] sm:[--s:.86] lg:[--s:.8] xl:[--s:.94] [&>div]:scale-[var(--s)]" W={280} D={196} H={140} cx={-28} cy={cy} lid={0} lidLift={112} tissueL={-210} tissueR={0} items={items} label={1} />
      </div>
      {/* front layer: insert card */}
      <div className="float-y absolute bottom-[9%] right-[5%] w-[30%] rotate-[8deg] rounded-[10px] bg-white p-[4%] shadow-[0_22px_36px_-16px_rgba(11,42,44,.45)]" style={{ animationDuration: "6s", animationDelay: "-2s" }}>
        <div className="flex items-center gap-1"><Mark size={12} invert /><span className="text-[9px] font-extrabold" style={{ color: DEEP }}>zythex</span></div>
        <p className="mt-[8%] text-[clamp(10px,1.4vw,14px)] font-extrabold leading-[1.05] tracking-[-0.03em]" style={{ color: DEEP }}>Thank you for your order.</p>
        <div className="mt-[10%] h-[3px] w-1/2 rounded-full bg-[#8FD9CF]" />
      </div>
      <span className="absolute left-4 top-4 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold backdrop-blur" style={{ color: muted }}>Concept packaging</span>
    </div>
  );
}

export function ShippingInfo() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      <h2 className="text-[32px] font-extrabold leading-[1.03] tracking-[-0.04em] text-balance sm:text-[46px]" style={{ color: INK }}>Carefully packed.<br />Promptly delivered.</h2>
      <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed" style={{ color: muted }}>What happens after you check out, and where to find help if you need it.</p>
      <ul className="mt-7 divide-y divide-[#0B2A2C]/8 rounded-[22px] bg-[#F3F9F8] px-2 sm:px-3">
        {SHIPPING_POINTS.map((s) => {
          const on = open === s.id;
          return (
            <li key={s.id}>
              <button onClick={() => setOpen(on ? null : s.id)} aria-expanded={on} className="group flex w-full items-center gap-3.5 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-white/70 sm:gap-4">
                <ShipIcon name={s.icon} open={on} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-bold" style={{ color: INK }}>{s.t}</span>
                  <span className="block text-[13.5px] leading-snug" style={{ color: muted }}>{s.d}</span>
                </span>
                <motion.span animate={{ rotate: on ? 45 : 0 }} transition={{ duration: 0.25, ease: EASE }} className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[18px] leading-none shadow-sm" style={{ color: INK }} aria-hidden>+</motion.span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                    <p className="flex flex-wrap items-center gap-2 pb-4 pl-[60px] pr-3 text-[13.5px] sm:pl-[64px]" style={{ color: muted }}>
                      {s.more}
                      {s.placeholder && <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#0E7F7A] ring-1 ring-[#0E7F7A]/25">Placeholder</span>}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
