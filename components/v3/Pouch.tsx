"use client";

// "Inside every Zythex order": the pouch sequence and the dispatch card.
// Flat image layers with 2D transforms only (no CSS 3D: WebKit rendered the old 3D box blank).
// Stack, bottom to top: back-open, back-closed, vials, front-open, front-closed, light sweep.
// The front layers have a see-through window, so vials between back and front show through it,
// and front-open is cut away above the mouth so vials drop in from above.
// Plays once (about 4.6 s) when half the stage is in view, pauses while offscreen, Replay restarts it.
// No scroll pinning. Reduced motion and no-JS both show the finished, sealed pouch.

import { motion, useAnimate, useInView, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LINKS, SHIPPING } from "./config";
import { Particles } from "./Particles";
import { useSafeReduce } from "./useSafeReduce";

const INK = "#0B2A2C", TEAL = "#0E7F7A", MUTED = "rgba(11,42,44,.64)";
const P = "/c5f/pouch/";
// vial slots on the 1254 px pouch canvas: x 300 / 612, y 438, height 612 (vial image is 640 × 1141)
const VIAL_W = (612 * 640) / 1141 / 1254;
const VIALS = [
  { src: "/c5f/vials/bpc-157-10mg", alt: "BPC-157 10 mg vial", left: 300 / 1254 },
  { src: "/c5f/vials/ghk-cu-50mg", alt: "GHK-Cu 50 mg vial", left: 612 / 1254 },
];
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const CLOSED = "inset(0% 0% 0% 0%)";
const ZIP_START = "inset(0% 86% 0% 0%)";

function Layer({ name, alt = "", data, style }: { name: string; alt?: string; data?: string; style?: React.CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${P}${name}.webp`}
      srcSet={`${P}${name}-sm.webp 560w, ${P}${name}.webp 960w`}
      sizes="(min-width: 1024px) 520px, 88vw"
      alt={alt}
      data-p={data}
      width={960}
      height={960}
      draggable={false}
      className="absolute inset-0 h-full w-full select-none"
      style={style}
    />
  );
}

export function Pouch() {
  const reduce = useSafeReduce();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { amount: 0.5, once: true });
  const visible = useInView(stage, { amount: 0.15 });
  const ctl = useRef<AnimationPlaybackControls | null>(null);
  const [playing, setPlaying] = useState(false);
  const armed = useRef(false);
  const run = useRef(0);

  const set = (sel: string, kf: Record<string, unknown>) => animate(sel, kf as never, { duration: 0 });
  const reset = () => {
    set("[data-p=group]", { opacity: 0, y: "7%", rotate: 0, scale: 1 });
    set("[data-p=closed]", { opacity: 1, clipPath: CLOSED });
    set("[data-p=v0]", { opacity: 0, y: "-114%", rotate: -11, scale: 0.92 });
    set("[data-p=v1]", { opacity: 0, y: "-114%", rotate: 10, scale: 0.92 });
    set("[data-p=zip]", { opacity: 0, left: "14%" });
    set("[data-p=sweep]", { x: "-130%" });
    set("[data-p=shadow]", { opacity: 0, scaleX: 0.8 });
    set("[data-s=line]", { scaleX: 0 });
    set("[data-s=d0]", { backgroundColor: "#D9E7E4", color: "rgba(11,42,44,0)" });
    set("[data-s=d1]", { backgroundColor: "#D9E7E4", color: "rgba(11,42,44,0)" });
  };

  const play = () => {
    ctl.current?.stop();
    reset();
    const e = [0.16, 1, 0.3, 1] as const;
    const io = [0.65, 0, 0.35, 1] as const;
    ctl.current = animate([
      // 1. pouch rises, closed, then opens
      ["[data-p=group]", { opacity: [0, 1], y: ["7%", "0%"] }, { duration: 0.6, ease: e, at: 0 }],
      ["[data-p=shadow]", { opacity: [0, 1], scaleX: [0.8, 1] }, { duration: 0.6, ease: e, at: 0 }],
      ["[data-p=closed]", { opacity: [1, 0] }, { duration: 0.3, ease: "easeOut", at: 0.55 }],
      // 2. two vials appear above the mouth, staggered, with a little rotation
      ["[data-p=v0]", { opacity: [0, 1], scale: [0.92, 1], rotate: [-11, -6] }, { duration: 0.4, ease: e, at: 0.7 }],
      ["[data-p=v1]", { opacity: [0, 1], scale: [0.92, 1], rotate: [10, 5] }, { duration: 0.4, ease: e, at: 0.88 }],
      // 3. they drop in behind the printed front panel and settle in the window
      ["[data-p=v0]", { y: ["-114%", "0%"], rotate: [-6, 0] }, { duration: 0.75, ease: [0.5, 0, 0.2, 1], at: 1.15 }],
      ["[data-p=v1]", { y: ["-114%", "0%"], rotate: [5, 0] }, { duration: 0.75, ease: [0.5, 0, 0.2, 1], at: 1.3 }],
      // 4. the zipper closes left to right, with a highlight riding the track and a small ripple
      ["[data-p=closed]", { clipPath: ZIP_START, opacity: 1 }, { duration: 0.001, at: 2.1 }],
      ["[data-p=closed]", { clipPath: [ZIP_START, "inset(0% 13% 0% 0%)", CLOSED] }, { duration: 0.75, times: [0, 0.96, 1], ease: io, at: 2.12 }],
      ["[data-p=zip]", { opacity: [0, 1, 1, 0], left: ["14%", "50%", "86%", "86%"] }, { duration: 0.82, times: [0, 0.45, 0.92, 1], ease: "easeInOut", at: 2.1 }],
      ["[data-p=group]", { scaleY: [1, 0.994, 1.004, 1] }, { duration: 0.8, ease: "easeInOut", at: 2.12 }],
      // 5. a slight turn toward the viewer, then the light sweep
      ["[data-p=group]", { rotate: [0, -3, -1.5], scale: [1, 1.035, 1.02] }, { duration: 0.8, ease: e, at: 2.95 }],
      ["[data-p=shadow]", { scaleX: [1, 1.08, 1.04], opacity: [1, 0.8, 0.9] }, { duration: 0.8, ease: e, at: 2.95 }],
      ["[data-p=sweep]", { x: ["-130%", "130%"] }, { duration: 0.9, ease: "easeInOut", at: 3.2 }],
      // 6. dispatch status: packed, then on its way to shipped
      ["[data-s=d0]", { backgroundColor: TEAL, color: "#fff" }, { duration: 0.25, at: 3.7 }],
      ["[data-s=line]", { scaleX: [0, 1] }, { duration: 0.6, ease: io, at: 3.85 }],
      ["[data-s=d1]", { backgroundColor: TEAL, color: "#fff" }, { duration: 0.25, at: 4.4 }],
    ]);
    setPlaying(true);
    const id = ++run.current;
    ctl.current.finished.then(() => { if (run.current === id) setPlaying(false); }, () => {});
  };

  // Hide the finished state before the section comes into view, so the first play starts clean.
  useEffect(() => {
    if (reduce || armed.current) return;
    const r = stage.current?.getBoundingClientRect();
    if (r && r.top < window.innerHeight * 0.6) return; // already on screen at load: keep the finished pouch
    armed.current = true;
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  useEffect(() => {
    if (seen && armed.current && !reduce && !ctl.current) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduce]);

  useEffect(() => {
    const c = ctl.current;
    if (!c || !playing) return;
    if (visible) c.play(); else c.pause();
  }, [visible, playing]);

  return (
    <section id="inside" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby="v3-inside">
      <div ref={scope} className="relative overflow-hidden rounded-[32px] px-5 pb-6 pt-9 sm:rounded-[36px] sm:px-10 sm:pb-10 sm:pt-12 lg:px-14" style={{ background: "radial-gradient(60% 70% at 30% 70%, #D7EFEA 0%, transparent 70%), linear-gradient(180deg,#F8FCFB 0%,#EAF5F3 100%)", boxShadow: "inset 0 0 0 1px rgba(11,42,44,.05), 0 30px 70px -45px rgba(11,42,44,.4)" }}>
        <Particles />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <div className="lg:order-2">
            <h2 id="v3-inside" className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[44px]" style={{ color: INK }}>Inside every Zythex order</h2>
            <p className="mt-3 max-w-[460px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: MUTED }}>{SHIPPING.packaging}</p>
            <div className="mt-6 hidden lg:block"><Dispatch onReplay={play} canReplay={!reduce} playing={playing} /></div>
          </div>

          <div ref={stage} className="relative mx-auto aspect-[1/1.25] w-full max-w-[300px] min-[400px]:max-w-[340px] sm:max-w-[440px] lg:order-1 lg:max-w-[520px]" role="img" aria-label="A sealed Zythex pouch holding a BPC-157 vial and a GHK-Cu vial, seen through its clear window">
            <div aria-hidden data-p="shadow" className="absolute inset-x-[18%] bottom-[1.5%] h-[5%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.32), transparent)" }} />
            <div aria-hidden data-p="group" className="absolute inset-x-0 bottom-0 aspect-square will-change-transform" style={{ transformOrigin: "50% 80%" }}>
              <Layer name="back-open" />
              <Layer name="back-closed" data="closed" />
              {VIALS.map((v, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={v.src}
                  data-p={`v${i}`}
                  src={`${v.src}-sm.webp`}
                  srcSet={`${v.src}-sm.webp 320w, ${v.src}.webp 640w`}
                  sizes="(min-width: 1024px) 150px, 26vw"
                  alt=""
                  width={320}
                  height={570}
                  draggable={false}
                  className="absolute select-none will-change-transform"
                  style={{ left: pct(v.left), top: pct(438 / 1254), width: pct(VIAL_W) }}
                />
              ))}
              <Layer name="front-open" />
              <Layer name="front-closed" data="closed" />
              {/* zipper highlight */}
              <span data-p="zip" className="absolute top-[11.4%] h-[3%] w-[9%] -translate-x-1/2 rounded-full opacity-0" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,.95), rgba(143,217,207,.5) 60%, transparent)" }} />
              {/* light sweep, masked to the pouch silhouette */}
              <span className="pointer-events-none absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: `url(${P}back-closed-sm.webp)`, maskImage: `url(${P}back-closed-sm.webp)`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}>
                <span data-p="sweep" className="absolute inset-y-0 left-0 w-full" style={{ transform: "translateX(-130%)", background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,.55) 48%, rgba(255,255,255,.1) 56%, transparent 66%)" }} />
              </span>
            </div>
          </div>

          <div className="lg:hidden"><Dispatch onReplay={play} canReplay={!reduce} playing={playing} compact /></div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ dispatch card */

/** Next same-day cut-off, worked out in Chicago time from the shipping config. Holidays are not modelled. */
function useCutoff() {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: SHIPPING.timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const day = days.indexOf(parts.weekday);
      const mins = Number(parts.hour) * 60 + Number(parts.minute);
      const left = SHIPPING.cutoffHour * 60 - mins;
      if (SHIPPING.shipDays.includes(day) && left > 0) {
        const h = Math.floor(left / 60), m = left % 60;
        setText(`Order in the next ${h ? `${h} h ` : ""}${m} min to ship today`);
      } else {
        let d = (day + 1) % 7;
        while (!SHIPPING.shipDays.includes(d)) d = (d + 1) % 7;
        setText(d === (day + 1) % 7 ? "Order now to ship tomorrow" : `Order now to ship ${names[d]}`);
      }
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, []);
  return text;
}

function Barcode() {
  // decorative, generated from a fixed pattern (not a tracking number)
  const bars = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 3, 2, 1, 1, 2, 2, 1, 3, 1];
  let x = 0;
  return (
    <svg viewBox="0 0 96 28" className="h-7 w-24" aria-hidden>
      {bars.map((w, i) => { const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={28} fill={INK} /> : null; x += w + (i % 3 === 0 ? 1.4 : 1); return r; })}
    </svg>
  );
}

function Dispatch({ onReplay, canReplay, playing, compact = false }: { onReplay: () => void; canReplay: boolean; playing: boolean; compact?: boolean }) {
  const cutoff = useCutoff();
  const steps = [["Packed", "Sealed in its pouch"], ["Shipped", "Tracking emailed"], ["Delivered", SHIPPING.delivery || SHIPPING.carriers[0]]];
  return (
    <div className={`rounded-[24px] bg-white ${compact ? "p-4" : "p-6"}`} style={{ boxShadow: "0 24px 50px -30px rgba(11,42,44,.45), inset 0 0 0 1px rgba(11,42,44,.06)", color: INK }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/c5f/logo/logo-teal-320.png" alt="Zythex Labs" width={320} height={66} className="h-[18px] w-auto" />
          <p className={`mt-2.5 font-bold leading-snug ${compact ? "text-[15px]" : "text-[17px]"}`} aria-live="polite">{cutoff ?? `Orders before 2 PM CT, ${SHIPPING.daysLabel}, ship the same day`}</p>
          <p className="mt-0.5 text-[12.5px]" style={{ color: MUTED }}>Same-day cut-off 2 PM Central, {SHIPPING.daysLabel}</p>
        </div>
        <div className="shrink-0 text-right">
          <Barcode />
          <p className="mt-1 text-[9.5px] font-semibold tracking-[0.12em]" style={{ color: MUTED }}>LOMBARD, IL</p>
        </div>
      </div>

      <ol className={`relative grid grid-cols-3 ${compact ? "mt-4" : "mt-6"}`} aria-label="How an order moves">
        <span aria-hidden className="absolute left-[16.6%] right-[16.6%] top-[13px] h-[2px] rounded-full" style={{ background: "#D9E7E4" }} />
        <span aria-hidden data-s="line" className="absolute left-[16.6%] top-[13px] h-[2px] w-[33.3%] origin-left rounded-full" style={{ background: TEAL }} />
        {steps.map(([t, d], i) => (
          <li key={t} className="relative flex flex-col items-center text-center">
            <span data-s={i < 2 ? `d${i}` : undefined} className="grid size-7 place-items-center rounded-full" style={i < 2 ? { background: TEAL, color: "#fff" } : { background: "#fff", boxShadow: "inset 0 0 0 2px #D9E7E4" }}>
              {i < 2 ? <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : <span className="size-2 rounded-full" style={{ background: "#B8CFCB" }} />}
            </span>
            <span className="mt-2 text-[13px] font-bold">{t}</span>
            <span className="text-[11.5px] leading-tight" style={{ color: MUTED }}>{d}</span>
          </li>
        ))}
      </ol>

      <dl className={`grid grid-cols-2 gap-x-4 gap-y-2 border-t text-[13px] ${compact ? "mt-4 pt-3" : "mt-6 pt-4"}`} style={{ borderColor: "rgba(11,42,44,.08)" }}>
        {[["Carriers", SHIPPING.carriers.join(" and ")], ["Ships to", "United States"], ["Shipping", `Free over $${SHIPPING.freeOver}`], ["Insured", `Up to $${SHIPPING.insurance}`]].map(([k, v]) => (
          <div key={k}><dt className="text-[11.5px]" style={{ color: MUTED }}>{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>

      <div className={`flex items-center justify-between gap-3 ${compact ? "mt-4" : "mt-5"}`}>
        <a href={LINKS.shipping} className="inline-flex h-11 items-center gap-1.5 text-[14px] font-semibold underline-offset-4 hover:underline" style={{ color: TEAL }}>Shipping details
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        </a>
        {canReplay && (
          <button onClick={onReplay} disabled={playing} className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-[transform,opacity] active:scale-[.97] disabled:opacity-45" style={{ background: "#EEF6F5", color: INK }}>
            <motion.svg width="15" height="15" viewBox="0 0 24 24" aria-hidden animate={{ rotate: playing ? -360 : 0 }} transition={playing ? { duration: 1.2, repeat: Infinity, ease: "linear" } : { duration: 0 }}><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></motion.svg>
            Replay
          </button>
        )}
      </div>
    </div>
  );
}
