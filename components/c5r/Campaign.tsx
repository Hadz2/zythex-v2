"use client";

/**
 * Reusable campaign slot for the promotions row: seasonal notes, restocks, shipping updates,
 * announcements. Copy, link and tone come from content.ts. Artwork is a stack of independent layers
 * (orb, layered type, products, notification card); set `campaign.image` to use one photographic
 * artwork instead. Pointer parallax on devices with a mouse; still on touch and reduced motion.
 */

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { ReactNode } from "react";
import type { Product } from "@/lib/products";
import { Mark } from "./Box3D";
import type { Campaign } from "./content";

const INK = "#0B2A2C", TEAL = "#0E7F7A";

export function CampaignCard({ campaign, products, render }: { campaign: Campaign; products: Product[]; render: (p: Product) => ReactNode }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 20 }), sy = useSpring(py, { stiffness: 120, damping: 20 });
  const layer = (depth: number) => ({ x: useTransform(sx, (v) => v * depth), y: useTransform(sy, (v) => v * depth) });
  /* eslint-disable react-hooks/rules-of-hooks */
  const l1 = layer(6), l2 = layer(14), l3 = layer(24);
  /* eslint-enable react-hooks/rules-of-hooks */
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const deep = campaign.tone === "deep";
  return (
    <div onPointerMove={onMove} onPointerLeave={() => { px.set(0); py.set(0); }} className="group relative isolate flex min-h-[380px] flex-col overflow-hidden rounded-[30px] p-7 sm:min-h-[420px] sm:rounded-[32px] sm:p-10" style={{ background: deep ? "linear-gradient(150deg,#0A3D3E,#0E6763)" : "linear-gradient(160deg,#F4FBFA 0%,#D5EEE9 70%,#BFE4DD 100%)", color: deep ? "#fff" : INK }}>
      {campaign.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={campaign.image} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      ) : (
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
          <motion.div style={l1} className="absolute -bottom-[18%] -right-[12%] size-[78%] rounded-full opacity-70 blur-2xl" ><div className="h-full w-full rounded-full" style={{ background: "radial-gradient(circle, #9BE5DA, transparent 65%)" }} /></motion.div>
          <motion.p style={l1} className="absolute -bottom-[4%] right-[-2%] select-none text-[min(30vw,150px)] font-extrabold leading-none tracking-[-0.07em] text-transparent [-webkit-text-stroke:1.5px_rgba(14,127,122,.22)]">restock</motion.p>
          <motion.div style={l2} className="absolute bottom-[16%] right-[30%] w-[15%] max-w-[64px] -rotate-[10deg]"><div className="float-y" style={{ animationDuration: "6.5s" }}>{render(products[0])}</div></motion.div>
          <motion.div style={l2} className="absolute bottom-[22%] right-[8%] w-[18%] max-w-[78px] rotate-[8deg]"><div className="float-y" style={{ animationDuration: "7.5s", animationDelay: "-3s" }}>{render(products[1])}</div></motion.div>
          <motion.div style={l3} className="absolute bottom-[8%] right-[8%] w-[min(76%,250px)] sm:right-[12%] sm:w-[min(62%,250px)]">
            <div className="rounded-[18px] bg-white/85 p-3 shadow-[0_24px_40px_-20px_rgba(11,42,44,.5)] ring-1 ring-white backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-1.5">
              <div className="flex items-center gap-2.5">
                <Mark size={30} invert />
                <div className="min-w-0 flex-1">
                  <p className="whitespace-nowrap text-[12.5px] font-bold" style={{ color: INK }}>Back in stock</p>
                  <p className="truncate text-[11.5px]" style={{ color: "rgba(11,42,44,.6)" }}>{products[0].name} {products[0].mg}</p>
                </div>
                <span className="relative grid size-7 place-items-center rounded-full bg-[#E3F2EF]" style={{ color: TEAL }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0" /></svg>
                  <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full ring-2 ring-white" style={{ background: TEAL }} />
                </span>
              </div>
              <p className="mt-2 text-[10px]" style={{ color: "rgba(11,42,44,.5)" }}>Sample notification</p>
            </div>
          </motion.div>
        </div>
      )}
      <div className="relative max-w-[78%] sm:max-w-[62%]">
        <h3 className="text-[26px] font-extrabold leading-[1.05] tracking-[-0.03em] text-balance sm:text-[30px]">{campaign.title}</h3>
        <p className="mt-3 text-[14.5px]" style={{ color: deep ? "rgba(255,255,255,.72)" : "rgba(11,42,44,.64)" }}>{campaign.body}</p>
      </div>
      <a href={campaign.cta.href} className="relative mt-6 inline-flex h-11 w-fit items-center gap-2 rounded-full px-5 text-[14px] font-bold transition-transform hover:-translate-y-0.5 active:scale-[.97]" style={{ background: deep ? "#fff" : INK, color: deep ? INK : "#fff" }}>
        {campaign.cta.label}
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </a>
      {/* on phones the artwork gets its own band below the copy instead of sitting under the button */}
      {!campaign.image && <div aria-hidden className="h-[150px] shrink-0 sm:hidden" />}
    </div>
  );
}
