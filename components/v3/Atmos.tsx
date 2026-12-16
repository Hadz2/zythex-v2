"use client";

// Hero atmosphere: the supplied glass-ribbon artwork (public/c5v/hero/atmos.webp) as the hero background, with
// independent, GPU-friendly layers on top of it. Only transform and opacity animate (no animated blur, no layout).
//   breathing scale on the artwork (1 → 1.025, 26 s) · a light sweep travelling along the ribbon
//   two slow ambient light fields · 2–3 extra glass droplets · the frosted Zythex wordmark behind the vials
// Everything pauses when the hero is off screen (data-off on the section) and stops for prefers-reduced-motion.

import { motion, type MotionValue } from "motion/react";
import { useEffect, type RefObject } from "react";

/** Sets data-off on the element while it is off screen, so its CSS animations pause. */
export function useOffscreenPause(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.removeAttribute("data-off"); else el.setAttribute("data-off", ""); }, { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
}

/** Full-bleed background behind the hero (and behind the floating nav above it). Decorative only. */
export function HeroBackdrop() {
  return (
    <div className="zx-atmos" aria-hidden>
      <div className="zx-atmos-art">
        <div className="zx-atmos-breathe">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/c5v/hero/atmos.webp" srcSet="/c5v/hero/atmos-sm.webp 640w, /c5v/hero/atmos.webp 1024w" sizes="(min-width: 1024px) 1040px, 150vw" alt="" width={1024} height={1536} fetchPriority="high" decoding="async" draggable={false} />
          <span className="zx-atmos-sweep" />
        </div>
      </div>
      <span className="zx-atmos-glow zx-atmos-glow-a" />
      <span className="zx-atmos-glow zx-atmos-glow-b" />
    </div>
  );
}

/** 2–3 extra droplets (the artwork already has its own). Kept to the edges of the vial area, away from text. */
const DROPS = [
  { cls: "left-[2%] top-[14%] size-[22px] sm:size-[30px]", dur: "19s", delay: "-4s", dx: "10px", dy: "-16px", blur: false },
  { cls: "right-[4%] top-[6%] size-[12px] sm:size-[16px]", dur: "15s", delay: "-9s", dx: "-8px", dy: "12px", blur: false },
  { cls: "-right-[6%] bottom-[30%] hidden size-[46px] sm:block", dur: "23s", delay: "-2s", dx: "-12px", dy: "-14px", blur: true },
];

export function Droplets() {
  return (
    <>
      {DROPS.map((d, i) => (
        <span key={i} aria-hidden className={`zx-drop absolute ${d.cls} ${d.blur ? "zx-drop-soft" : ""}`} style={{ ["--dur" as string]: d.dur, ["--delay" as string]: d.delay, ["--dx" as string]: d.dx, ["--dy" as string]: d.dy }} />
      ))}
    </>
  );
}

/** One oversized frosted Zythex wordmark (the logo's own letterforms, without LABS), behind the vial caps.
 *  Outer layer: cursor parallax (desktop). Inner layer: slow float, drift and tilt. A light band crosses it now and then. */
export function Wordmark({ style }: { style?: { x: MotionValue<number>; y: MotionValue<number> } }) {
  return (
    <motion.div style={style} className="zx-wm-pos pointer-events-none absolute" aria-hidden>
      <div className="zx-wm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/c5v/hero/wordmark.svg" alt="" width={1522} height={472} draggable={false} className="block h-auto w-full select-none" />
        <span className="zx-wm-shine"><span /></span>
      </div>
    </motion.div>
  );
}
