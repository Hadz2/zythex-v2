"use client";

// Falling particles for the hero. CSS-only animation (transform + opacity), rendered after mount
// so server and client markup match, paused while the hero is off screen, off for reduced motion.

import { useEffect, useRef, useState } from "react";
import { PARTICLES as P } from "./particles.config";

type Dot = { left: number; size: number; dur: number; delay: number; op: number; color: string; dx: number; speck: boolean };

function rand(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function make(mobile: boolean, global = false): Dot[] {
  const c = global ? (mobile ? P.site.mobile : P.site.desktop) : mobile ? P.mobile : P.desktop;
  const r = rand(P.seed + (mobile ? 1 : 0) + (global ? 7 : 0));
  const lerp = ([a, b]: readonly number[], t: number) => a + (b - a) * t;
  return Array.from({ length: c.count }, () => {
    const speck = r() < P.speckShare;
    const dur = lerp(c.duration, r());
    return {
      left: r() * 100,
      size: speck ? lerp([1, 2], r()) : lerp(c.size, r()),
      dur,
      delay: -r() * dur,
      op: speck ? lerp(c.opacity, r()) * 0.6 : lerp(c.opacity, r()),
      color: speck ? P.speckColor : P.colors[Math.floor(r() * P.colors.length)],
      dx: (r() - 0.5) * 2 * P.drift,
      speck,
    };
  });
}

/** `global`: one fixed layer over the whole page (under the header, menus and dialogs), so particles fall everywhere. */
export function Particles({ global = false }: { global?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [dots, setDots] = useState<Dot[] | null>(null);
  const [run, setRun] = useState(true);

  useEffect(() => {
    if (!P.enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mq = matchMedia(`(max-width: ${P.mobileBelow - 1}px)`);
    const set = () => setDots(make(mq.matches, global));
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [global]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; setRun(seen && !document.hidden); }, { threshold: 0 });
    io.observe(el);
    const vis = () => setRun(seen && !document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [dots]);

  if (!dots) return null;
  return (
    <div ref={box} aria-hidden className={`v3-particles pointer-events-none inset-0 overflow-hidden ${global ? "fixed z-[35]" : "absolute"}`} data-run={run ? "1" : "0"}>
      {dots.map((d, i) => (
        <span
          key={i}
          className="v3-p"
          style={{
            left: `${d.left}%`,
            width: d.size,
            height: d.speck ? d.size * 0.8 : d.size,
            background: d.color,
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
            ["--o" as string]: d.op,
            ["--dx" as string]: `${d.dx}px`,
            boxShadow: d.speck || d.size < 2.5 ? undefined : `0 0 ${d.size * 2}px ${d.color}`,
          }}
        />
      ))}
    </div>
  );
}
