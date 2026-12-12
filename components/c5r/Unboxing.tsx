"use client";

/**
 * "Inside every Zythex order": a scroll-scrubbed packing sequence. The sticky stage pins for a short
 * run (about 1.4 screens of travel) and every stage of the box is a pure function of scroll progress,
 * so scrolling back reverses it exactly and nothing traps the page. Reduced motion shows the open box
 * as a still composition with the full step list.
 * TEMPORARY CONCEPT PACKAGING: see ZYTHEX-FINAL-ASSET-REQUIREMENTS.md for the final layers.
 */

import { AnimatePresence, cubicBezier, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { useSafeReduce } from "./useSafeReduce";
import type { Product } from "@/lib/products";
import { Box3D, type BoxItemSpec } from "./Box3D";

const settle = cubicBezier(0.3, 1.18, 0.6, 1);

export const UNBOX_STEPS = [
  { at: 0, t: "The Zythex box", d: "A deep-teal mailer printed with the Zythex mark." },
  { at: 0.1, t: "A protective insert", d: "The lid lifts and the tissue opens onto a moulded insert." },
  { at: 0.27, t: "Your compounds, set in place", d: "Each vial stands upright in its own well." },
  { at: 0.46, t: "A note from us", d: "An insert card slides in behind the vials." },
  { at: 0.57, t: "Wrapped in tissue", d: "Branded tissue folds over the contents." },
  { at: 0.7, t: "Closed and labelled", d: "The lid closes and the shipping label goes on." },
  { at: 0.86, t: "Ready to ship", d: "Sealed and on its way to you." },
];

function useItems(p: MotionValue<number>, products: Product[], render: (p: Product) => ReactNode): BoxItemSpec[] {
  const make = (i: number) => {
    const s = 0.28 + i * 0.05;
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const drop = useTransform(p, [s, s + 0.12], [250, 0], { ease: settle });
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const opacity = useTransform(p, [s, s + 0.025], [0, 1]);
    return { p: products[i], x: (i - 1) * 78, z: -22, drop, opacity, render };
  };
  return [make(0), make(1), make(2)];
}

export function Unboxing(props: { products: Product[]; render: (p: Product) => ReactNode }) {
  const reduce = useSafeReduce();
  return <UnboxingStage key={reduce ? "still" : "scroll"} reduce={reduce} {...props} />;
}

function UnboxingStage({ products, render, reduce }: { products: Product[]; render: (p: Product) => ReactNode; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const still = useMotionValue(0.53);
  const p = reduce ? still : scrollYProgress;

  const enterY = useTransform(p, [0, 0.1], [90, 0]);
  const zoom = useTransform(p, [0.86, 1], [1, 1.06]);
  const cy = useTransform(p, [0, 0.1, 0.86, 1], [-64, -30, -30, -20]);
  const cx = useTransform(p, [0, 0.2, 0.28, 0.52, 0.62, 0.72, 0.86, 1], [-20, -36, -54, -54, -44, -34, -24, -16]);
  const lid = useTransform(p, [0.1, 0.22, 0.7, 0.8], [0, 112, 112, 0]);
  const tissueL = useTransform(p, [0.16, 0.26, 0.57, 0.64], [0, -240, -240, 0]);
  const tissueR = useTransform(p, [0.18, 0.28, 0.61, 0.68], [0, 240, 240, 0]);
  const insertDrop = useTransform(p, [0.46, 0.56], [220, 0], { ease: settle });
  const insertO = useTransform(p, [0.46, 0.49], [0, 1]);
  const label = useTransform(p, [0.8, 0.87], [0, 1]);
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const items = useItems(p, products, render);

  const [step, setStep] = useState(reduce ? 2 : 0);
  useMotionValueEvent(p, "change", (v) => {
    let i = 0;
    UNBOX_STEPS.forEach((s, k) => { if (v >= s.at) i = k; });
    setStep(i);
  });

  const stage = (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[30px] text-white sm:rounded-[36px] lg:grid lg:grid-cols-[0.82fr_1.18fr]" style={{ background: "radial-gradient(800px 520px at 70% 110%, #138A82 0%, transparent 62%), linear-gradient(160deg, #0A3D3E 0%, #0B4A4A 55%, #0E6763 100%)" }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[.06]" aria-hidden><defs><pattern id="c5r-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#fff" /></pattern></defs><rect width="100%" height="100%" fill="url(#c5r-dots)" /></svg>
      <div className="pointer-events-none absolute right-[8%] top-[18%] size-[46vmin] rounded-full opacity-30 blur-3xl" style={{ background: "radial-gradient(circle, #9BE5DA, transparent 65%)" }} aria-hidden />

      <div className="relative z-10 flex flex-col px-6 pt-7 sm:px-12 sm:pt-12 lg:justify-center lg:pb-12">
        <h2 id="c5r-unbox" className="text-[30px] font-extrabold leading-[1.02] tracking-[-0.04em] text-balance sm:text-[46px]">Inside every Zythex order.</h2>
        <p className="mt-3 max-w-[400px] text-[15px] text-white/70 sm:text-[15.5px]">How an order comes together, from the box to the label.</p>
        <ol className="mt-8 hidden space-y-1 lg:block">
          {UNBOX_STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-4 rounded-2xl px-3 py-2.5 transition-colors duration-300" style={{ background: i === step ? "rgba(255,255,255,.08)" : "transparent" }}>
              <span className="mt-0.5 text-[12px] font-bold tabular-nums transition-colors duration-300" style={{ color: i <= step ? "#8FD9CF" : "rgba(255,255,255,.35)" }}>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-[15px] font-bold transition-colors duration-300" style={{ color: i === step ? "#fff" : "rgba(255,255,255,.5)" }}>{s.t}</span>
                <span className="grid transition-[grid-template-rows,opacity] duration-300" style={{ gridTemplateRows: i === step ? "1fr" : "0fr", opacity: i === step ? 1 : 0 }}><span className="overflow-hidden text-[13.5px] text-white/65">{s.d}</span></span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="relative min-h-0 flex-1">
        <motion.div className="absolute inset-0" style={{ y: enterY, scale: zoom }}>
          <Box3D className="h-full w-full [--s:.6] min-[400px]:[--s:.66] sm:[--s:1] lg:[--s:1.12] [&>div]:scale-[var(--s)]" cx={cx} cy={cy} lid={lid} tissueL={tissueL} tissueR={tissueR} items={items} insert={{ drop: insertDrop, opacity: insertO }} label={label} />
        </motion.div>
      </div>

      {/* mobile caption + progress */}
      <div className="relative z-10 px-6 pb-8 lg:hidden">
        <div className="h-[66px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              <p className="text-[15px] font-bold"><span className="mr-2 text-[12px] tabular-nums text-[#8FD9CF]">{String(step + 1).padStart(2, "0")}</span>{UNBOX_STEPS[step].t}</p>
              <p className="mt-0.5 text-[13px] text-white/65">{UNBOX_STEPS[step].d}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="absolute inset-x-6 bottom-3 h-[3px] overflow-hidden rounded-full bg-white/10 sm:inset-x-12 sm:bottom-5" aria-hidden>
        <motion.div className="h-full rounded-full bg-[#8FD9CF]" style={{ width: bar }} />
      </div>
      <p className="absolute right-6 top-7 hidden text-[11.5px] text-white/45 sm:block sm:right-12 sm:top-12">Concept packaging</p>
    </div>
  );

  return (
    <section className="mx-auto mt-16 max-w-[1320px] px-4 sm:mt-24" aria-labelledby="c5r-unbox">
      {reduce ? (
        <div ref={ref} className="relative flex h-[100svh] max-h-[920px] min-h-[680px] flex-col py-4 sm:py-6">{stage}</div>
      ) : (
        <div ref={ref} className="relative h-[240svh] lg:h-[260vh]">
          <div className="sticky top-0 flex h-[100svh] flex-col pb-4 pt-[84px] sm:pb-6 sm:pt-[96px]">{stage}</div>
        </div>
      )}
    </section>
  );
}
