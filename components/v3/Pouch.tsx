"use client";

// "Inside every Zythex order": the pouch sequence and the shipping card, one 5-second timeline.
// Flat image layers with 2D transforms (plus one rotateY on the whole pouch; no nested 3D).
// Stack, bottom to top: back-open, back-closed, vials, front-open, front-closed, reflection, zipper (rails + slider).
// The front layers have a see-through window, so vials between back and front show through it,
// and front-open is cut away above the mouth so vials drop in through the opening, behind the printed front.
// The seal: one progress value (zp, 0 → 1) drives the slider, the seam mask on both closed layers and the
// rails, so the closed foil is always exactly behind the slider and the open mouth ahead of it.
// Plays once when half the stage is in view, pauses while offscreen, and replays when the pouch is tapped,
// clicked or activated with the keyboard. No scroll pinning. Reduced motion and no-JS show the finished state.

import { motion, useAnimate, useInView, useMotionValue, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LINKS, SHIPPING } from "./config";
import { useSafeReduce } from "./useSafeReduce";

const INK = "#0A0A0A", TEAL = "#2357B5", MUTED = "#343B48";
// status dots before they light up (explicit, so a Replay mid-run always starts from these)
const IDLE = "#D5E2F9", CLEAR = "rgba(7,13,24,0)";
const P = "/c5f/pouch/";
// vial slots on the 1254 px pouch canvas: x 300 / 612, y 438, height 612 (vial image is 640 × 1141)
const VIAL_W = (612 * 640) / 1141 / 1254;
const VIALS = [
  { src: "/c5f/vials/bpc-157-10mg", alt: "BPC-157 10 mg vial", left: 300 / 1254 },
  { src: "/c5f/vials/ghk-cu-50mg", alt: "GHK-Cu 50 mg vial", left: 612 / 1254 },
];
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
// zipper track on the 960 × 960 pouch artwork: between the inner edges of the side seams (x 174–786),
// ridges centred on y 117; the mouth band that changes when it seals ends at y 192 (20%)
const TRACK = { from: 0.215, to: 0.785, y: 117 / 960, band: 20 };
const slideX = (v: number) => TRACK.from + v * (TRACK.to - TRACK.from);
/** Closed foil (as a mask): everything left of the slider, and the body below the mouth band. At the right stop the last fold flattens. */
const sealClip = (v: number) => {
  if (v >= 1) return "linear-gradient(#000,#000)";
  // soft edge (about 2% wide) that stays under the slider, so the closed and open foil never show a hard seam
  const e = slideX(v) * 100;
  return `linear-gradient(90deg,#000 ${(e - 1.8).toFixed(2)}%,transparent ${(e + 0.3).toFixed(2)}%) 0 0/100% ${TRACK.band}% no-repeat, linear-gradient(#000,#000) 0 100%/100% ${100 - TRACK.band + 0.5}% no-repeat`;
};
// open front lip, measured from front-open.webp (top edge of the foil at x), for the ridge on the open side
const LIP = [[174, 134], [200, 138], [260, 145], [320, 151], [380, 154], [440, 157], [500, 157], [560, 155], [620, 152], [680, 147], [740, 140], [786, 134]];
const lipY = (x: number) => {
  for (let i = 1; i < LIP.length; i++) if (x <= LIP[i][0]) { const [x0, y0] = LIP[i - 1], [x1, y1] = LIP[i]; return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0); }
  return LIP[LIP.length - 1][1];
};
const ss = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** The two rails of the track as one continuous path each, from the same progress as the slider:
 *  interlocked (y 113 / 121) behind the slider, separating inside it, fully apart ahead of it
 *  (upper rail on the back lip at y 106, lower rail on the front lip). */
const RAIL_X = Array.from({ length: 103 }, (_, i) => 174 + i * 6);
const rails = (v: number) => {
  const j = v >= 1 ? 2000 : slideX(v) * 960; // junction = slider centre; sealed end: no open part
  const xs = [...RAIL_X, j - 10, j, j + 10, j + 20, j + 32].filter((x) => x >= 174 && x <= 786).sort((p, q) => p - q);
  const top = xs.map((x) => [x, 113 + (106 - 113) * ss((x - j + 12) / 64)]);
  const bot = xs.map((x) => [x, 121 + (lipY(x) + 5 - 121) * ss((x - j + 12) / 150)]);
  const d = (pts: number[][], dy = 0) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${(y + dy).toFixed(2)}`).join(" ");
  return { t: d(top), ts: d(top, 3.5), b: d(bot), bs: d(bot, 3.5) };
};

function Layer({ name, alt = "", data, clip }: { name: string; alt?: string; data?: string; clip?: MotionValue<string> }) {
  return (
    <motion.img
      src={`${P}${name}.webp`}
      srcSet={`${P}${name}-sm.webp 560w, ${P}${name}.webp 960w`}
      sizes="(min-width: 1024px) 520px, 88vw"
      alt={alt}
      data-p={data}
      width={960}
      height={960}
      draggable={false}
      className="absolute inset-0 h-full w-full select-none"
      style={clip ? { WebkitMask: clip, mask: clip } : undefined}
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

  const zp = useMotionValue(1); // 0 open … 1 sealed; starts sealed so no-JS and reduced motion show the finished pouch
  const clip = useTransform(zp, sealClip);
  const sliderLeft = useTransform(zp, (v) => `${slideX(v) * 100}%`);
  const crease = useTransform(zp, (v) => (v <= 0 || v >= 1 ? 0 : Math.min(1, v * 8, (1 - v) * 8)));
  const railT = useTransform(zp, (v) => rails(v).t);
  const railTs = useTransform(zp, (v) => rails(v).ts);
  const railB = useTransform(zp, (v) => rails(v).b);
  const railBs = useTransform(zp, (v) => rails(v).bs);
  const set = (sel: string, kf: Record<string, unknown>) => animate(sel, kf as never, { duration: 0 });
  const DOTS = ["[data-s=d0]", "[data-s=d1]", "[data-s=d2]"];
  /** Start of the sequence: an empty, sealed pouch out of view and the card tucked behind it. */
  const reset = () => {
    set("[data-p=group]", { opacity: 0, y: "9%", rotate: -4, scale: 0.96, scaleY: 1, rotateY: 0, transformPerspective: 1100 });
    set("[data-p=lift]", { y: "0%" });
    zp.set(1);
    set("[data-p=v0]", { opacity: 0, y: "-84%", rotate: -7, scale: 0.94 });
    set("[data-p=v1]", { opacity: 0, y: "-84%", rotate: 6, scale: 0.94 });
    set("[data-p=shadow]", { opacity: 0, scaleX: 0.8 });
    set("[data-p=amb]", { opacity: 0, scale: 0.9 });
    set("[data-p=sheen]", { x: "-130%" });
    set("[data-c=card]", { y: 18, opacity: 0, scale: 0.98 });
    set("[data-c=bar]", { clipPath: "inset(0 100% 0 0)" });
    set("[data-c=cut]", { opacity: 0 });
    set("[data-s=line]", { scaleX: 0 });
    DOTS.forEach((d) => set(d, { backgroundColor: IDLE, color: CLEAR }));
  };

  /** One timeline, 5.0 s, pouch and card side by side and moving together:
   *  pouch in and open + card in (0–0.7), vials in (0.7–2.1), zipper closes while the barcode prints at the same
   *  pace (2.1–3.0), sealed = Packed; turn and reflection while the line runs to Shipped (3.0–3.7);
   *  the pouch lifts off while the line runs to Delivered (3.7–5.0). */
  const play = () => {
    ctl.current?.stop();
    reset();
    const e = [0.16, 1, 0.3, 1] as const;
    const io = [0.65, 0, 0.35, 1] as const;
    const drop = [0.45, 0, 0.2, 1] as const;
    const land = (at: number) => [
      ["[data-p=group]", { y: ["0%", "0.7%", "0%"], scaleY: [1, 0.994, 1] }, { duration: 0.26, ease: "easeOut", at }],
      ["[data-p=shadow]", { scaleX: [1, 1.04, 1] }, { duration: 0.26, ease: "easeOut", at }],
    ] as const;
    ctl.current = animate([
      // 1. the empty pouch rises, tilted, and settles upright; light crosses the foil; the zipper slides open
      ["[data-p=group]", { opacity: [0, 1], y: ["9%", "0%"], rotate: [-4, 0], scale: [0.96, 1] }, { duration: 0.65, ease: e, at: 0 }],
      ["[data-p=shadow]", { opacity: [0, 1], scaleX: [0.8, 1] }, { duration: 0.65, ease: e, at: 0 }],
      ["[data-p=amb]", { opacity: [0, 0.7], scale: [0.9, 1] }, { duration: 0.7, ease: e, at: 0.05 }],
      ["[data-p=sheen]", { x: ["-130%", "130%"] }, { duration: 0.7, ease: io, at: 0.05 }],
      [zp, [1, 0], { duration: 0.4, ease: io, at: 0.3 }],
      ["[data-c=card]", { opacity: [0, 1], y: [18, 0], scale: [0.98, 1] }, { duration: 0.65, ease: e, at: 0.08 }],
      ["[data-c=cut]", { opacity: [0, 1] }, { duration: 0.4, at: 0.35 }],
      // 2. two vials above the mouth at slightly different angles; the second follows 300 ms later
      ["[data-p=v0]", { opacity: [0, 1], scale: [0.94, 1] }, { duration: 0.25, ease: e, at: 0.7 }],
      ["[data-p=v1]", { opacity: [0, 1], scale: [0.94, 1] }, { duration: 0.25, ease: e, at: 0.95 }],
      ["[data-p=v0]", { y: ["-84%", "1.2%", "0%"], rotate: [-7, 0, 0] }, { duration: 0.75, times: [0, 0.82, 1], ease: drop, at: 0.82 }],
      ["[data-p=v1]", { y: ["-84%", "1.2%", "0%"], rotate: [6, 0, 0] }, { duration: 0.75, times: [0, 0.82, 1], ease: drop, at: 1.12 }],
      ...land(1.44),
      ...land(1.74),
      // 3. the slider closes the track left to right; zp drives slider, seam mask and rails together
      [zp, [0, 1], { duration: 0.8, ease: [0.45, 0, 0.55, 1], at: 2.12 }],
      ["[data-c=bar]", { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, { duration: 0.8, ease: [0.45, 0, 0.55, 1], at: 2.12 }],
      ["[data-p=group]", { scaleY: [1, 0.993, 1] }, { duration: 0.14, ease: "easeOut", at: 2.92 }],
      [DOTS[0], { backgroundColor: [IDLE, TEAL], color: [CLEAR, "#fff"] }, { duration: 0.18, at: 2.94 }],
      ["[data-s=line]", { scaleX: [0, 0.5] }, { duration: 0.66, ease: io, at: 3.02 }],
      // 4. the sealed pouch turns a few degrees to show its depth; a reflection crosses the foil and logo
      ["[data-p=group]", { rotateY: [0, 7, 0] }, { duration: 0.66, ease: io, at: 3.02 }],
      ["[data-p=sheen]", { x: ["-130%", "130%"] }, { duration: 0.62, ease: io, at: 3.04 }],
      ["[data-p=shadow]", { scaleX: [1, 0.93, 1], x: ["0%", "-2%", "0%"] }, { duration: 0.66, ease: io, at: 3.02 }],
      ["[data-p=amb]", { opacity: [0.7, 1, 0.75] }, { duration: 0.66, ease: io, at: 3.02 }],
      // 5. the pouch lifts off and the order is on its way: Shipped → Delivered
      ["[data-p=lift]", { y: ["0%", "-3%"] }, { duration: 0.6, ease: e, at: 3.7 }],
      [DOTS[1], { backgroundColor: [IDLE, TEAL], color: [CLEAR, "#fff"] }, { duration: 0.18, at: 3.66 }],
      ["[data-s=line]", { scaleX: [0.5, 1] }, { duration: 0.7, ease: io, at: 3.9 }],
      [DOTS[2], { backgroundColor: [IDLE, TEAL], color: [CLEAR, "#fff"] }, { duration: 0.18, at: 4.6 }],
      ["[data-c=card]", { scale: [1, 1.012, 1] }, { duration: 0.4, ease: "easeOut", at: 4.6 }],
    ] as never);
    setPlaying(true);
    const id = ++run.current;
    ctl.current.finished.then(() => { if (run.current === id) setPlaying(false); }, () => {});
  };

  // Tap or click the pouch (or Enter / Space on it) to replay; a replay mid-run stops the run and resets everything together.
  const replay = () => { if (!reduce) play(); };

  // The sealed, finished pouch with the card out, all at once (reduced motion).
  const finish = () => {
    ctl.current?.stop(); ctl.current = null; setPlaying(false);
    set("[data-p=group]", { opacity: 1, y: "0%", rotate: 0, scale: 1, scaleY: 1, rotateY: 0 });
    set("[data-p=lift]", { y: "-3%" });
    set("[data-p=shadow]", { opacity: 1, scaleX: 1, x: "0%" });
    set("[data-p=amb]", { opacity: 0.75, scale: 1 });
    set("[data-p=v0]", { opacity: 1, y: "0%", rotate: 0, scale: 1 });
    set("[data-p=v1]", { opacity: 1, y: "0%", rotate: 0, scale: 1 });
    zp.set(1);
    set("[data-c=card]", { y: 0, opacity: 1, scale: 1 });
    set("[data-c=bar]", { clipPath: "inset(0 0% 0 0)" });
    set("[data-c=cut]", { opacity: 1 });
    set("[data-s=line]", { scaleX: 1 });
    DOTS.forEach((d) => set(d, { backgroundColor: TEAL, color: "#fff" }));
  };
  useEffect(() => {
    if (reduce && armed.current) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // Hide the finished state before the section comes into view, so the first play starts clean.
  useEffect(() => {
    if (reduce || armed.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

  // offscreen: pause; back in view: carry on from the same frame
  useEffect(() => {
    const c = ctl.current;
    if (!c || !playing) return;
    if (visible) c.play(); else c.pause();
  }, [visible, playing]);

  const idle = !playing && !reduce;
  return (
    <section id="inside" className="mx-auto mt-6 max-w-[1320px] scroll-mt-24 px-4 sm:mt-8" aria-labelledby="v3-inside">
      <div ref={scope} className="relative isolate overflow-hidden rounded-[32px] px-5 pb-6 pt-7 sm:rounded-[36px] sm:px-10 sm:pb-10 sm:pt-10 lg:px-14" style={{ background: "#FFFFFF", boxShadow: "0 24px 50px -36px rgba(7,13,24,.35), inset 0 0 0 1px rgba(7,13,24,.05)" }}>
        <div className="relative">
          <h2 id="v3-inside" className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[44px]" style={{ color: INK }}>Inside every Zythex order</h2>
          <p className="mt-3 max-w-[560px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: MUTED }}>{SHIPPING.packaging}</p>
        </div>
        {/* pouch and card side by side (stacked on phones), both on screen for the whole sequence */}
        <div className="relative mt-2 grid items-center gap-4 sm:mt-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:gap-8 lg:gap-14">
          <div className="relative mx-auto w-full max-w-[400px] pt-[12%] sm:pt-[8%]">
            {/* the pouch: tap, click, Enter or Space replays the sequence */}
            <div ref={stage} role="button" tabIndex={0} aria-label="A sealed Zythex pouch holding a BPC-157 vial and a GHK-Cu vial. Activate to replay the packing animation."
              onClick={replay} onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); replay(); } }}
              className="relative z-[2] mx-auto aspect-[1/0.94] w-full max-w-[250px] cursor-pointer rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-[#2357B5] focus-visible:ring-offset-4 min-[400px]:max-w-[270px] sm:max-w-[340px] lg:max-w-[380px]">
              <div aria-hidden data-p="amb" className="absolute inset-[2%_-10%_4%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(37,99,235,.2) 0%, rgba(120,171,237,.16) 45%, rgba(217,232,252,0) 100%)" }} />
              <div className={`absolute inset-0 ${idle ? "zx-pouch-idle" : ""}`}>
                <div data-p="lift" className="absolute inset-0">
                  <div aria-hidden data-p="shadow" className="absolute inset-x-[20%] bottom-[2%] h-[5%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(7,13,24,.32), transparent)" }} />
                  <div aria-hidden data-p="group" className="absolute inset-x-0 bottom-0 aspect-square will-change-transform" style={{ transformOrigin: "50% 80%" }}>
                    <Layer name="back-open" />
                    <Layer name="back-closed" clip={clip} />
                    {VIALS.map((v, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={v.src}
                        data-p={`v${i}`}
                        src={`${v.src}-sm.webp`}
                        srcSet={`${v.src}-sm.webp 320w, ${v.src}.webp 640w`}
                        sizes="(min-width: 1024px) 130px, 26vw"
                        alt=""
                        width={320}
                        height={570}
                        draggable={false}
                        className="absolute select-none will-change-transform"
                        style={{ left: pct(v.left), top: pct(438 / 1254), width: pct(VIAL_W) }}
                      />
                    ))}
                    <Layer name="front-open" />
                    <Layer name="front-closed" clip={clip} />
                    {/* studio reflection, masked to the printed front (the clear window stays clear) */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ WebkitMaskImage: `url(${P}front-closed-sm.webp)`, maskImage: `url(${P}front-closed-sm.webp)`, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}>
                      <div data-p="sheen" className="absolute inset-y-0 left-0 w-full" style={{ transform: "translateX(-130%)", background: "linear-gradient(100deg, transparent 30%, rgba(255,255,255,.55) 46%, rgba(255,255,255,.12) 54%, transparent 66%)", mixBlendMode: "soft-light" }} />
                    </div>
                    {/* resealable track: two rails, interlocked behind the slider, converging inside it, apart ahead of it (one path each, no seams) */}
                    <svg viewBox="0 0 960 960" className="pointer-events-none absolute inset-0 h-full w-full">
                      <motion.path d={railT} fill="none" stroke="rgba(255,255,255,.82)" strokeWidth="2.2" strokeLinejoin="round" />
                      <motion.path d={railTs} fill="none" stroke="rgba(7,13,24,.2)" strokeWidth="1.4" strokeLinejoin="round" />
                      <motion.path d={railB} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2.2" strokeLinejoin="round" />
                      <motion.path d={railBs} fill="none" stroke="rgba(7,13,24,.2)" strokeWidth="1.4" strokeLinejoin="round" />
                      {[170, 782].map((x) => <rect key={x} x={x} y={104} width={8} height={26} rx={3} fill="#D7DDDD" stroke="rgba(7,13,24,.25)" strokeWidth="1" />)}
                    </svg>
                    <motion.span aria-hidden className="pointer-events-none absolute block h-[4.5%] w-[14%] -translate-x-full -translate-y-1/2 rounded-[50%]" style={{ left: sliderLeft, top: `${TRACK.y * 100 + 0.6}%`, opacity: crease, background: "radial-gradient(closest-side, rgba(255,255,255,.75), rgba(255,255,255,0))", mixBlendMode: "soft-light" }} />
                    {/* the slider: matte frosted silver, grip ribs, contact shadow; always on the junction of the rails */}
                    <motion.span className="absolute z-[1] block h-[5.2%] w-[6.6%] -translate-x-1/2 -translate-y-1/2" style={{ left: sliderLeft, top: `${TRACK.y * 100}%` }}>
                      <span className="absolute left-[-30%] right-[-30%] top-[78%] h-[55%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(7,13,24,.32), transparent)" }} />
                      <span className="absolute inset-0 rounded-[30%/40%]" style={{ background: "linear-gradient(180deg,#F3F5F5 0%,#DCE1E1 45%,#BCC4C4 100%)", boxShadow: "inset 0 0 0 1px rgba(7,13,24,.22), inset 0 1.5px 0 rgba(255,255,255,.9), 0 2px 3px rgba(7,13,24,.28)" }} />
                      <span className="absolute inset-x-[24%] inset-y-[26%] rounded-[3px]" style={{ background: "repeating-linear-gradient(90deg, rgba(7,13,24,.24) 0 1.5px, transparent 1.5px 4px)" }} />
                    </motion.span>
                  </div>
                </div>
              </div>
            </div>

          </div>
          {/* the shipping card: each step moves with the pouch beside it */}
          <div className="relative mx-auto w-full max-w-[480px] pb-2">
            <div data-c="card" className="will-change-transform"><Dispatch /></div>
          </div>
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

function Dispatch() {
  const cutoff = useCutoff();
  // an illustration of how every order moves (not a real order's status, and no tracking number)
  const steps = [["Packed", "Sealed in its pouch"], ["Shipped", "Tracking emailed"], ["Delivered", SHIPPING.delivery || SHIPPING.carriers[0]]];
  return (
    <div className="rounded-[24px] bg-white p-4 sm:p-5" style={{ boxShadow: "0 24px 50px -30px rgba(7,13,24,.45), inset 0 0 0 1px rgba(7,13,24,.06)", color: INK }}>
      <div className="flex items-start justify-between gap-3">
        <div data-c="cut">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/c5f/logo/logo-teal-320.png" alt="Zythex Labs" width={320} height={66} className="h-[18px] w-auto" />
          <p className="mt-2.5 text-[15px] font-bold leading-snug sm:text-[16px]" aria-live="polite">{cutoff ?? `Orders before 2 PM CT, ${SHIPPING.daysLabel}, ship the same day`}</p>
          <p className="mt-0.5 text-[12.5px]" style={{ color: MUTED }}>Same-day cut-off 2 PM Central, {SHIPPING.daysLabel}</p>
        </div>
        <div className="shrink-0 text-right">
          <div data-c="bar"><Barcode /></div>
          <p className="mt-1 text-[9.5px] font-semibold tracking-[0.12em]" style={{ color: MUTED }}>LOMBARD, IL</p>
        </div>
      </div>

      <ol className="relative mt-4 grid grid-cols-3 sm:mt-5" aria-label="How an order moves">
        <span aria-hidden className="absolute left-[16.6%] right-[16.6%] top-[13px] h-[2px] rounded-full" style={{ background: "#D5E2F9" }} />
        <span aria-hidden data-s="line" className="absolute left-[16.6%] top-[13px] h-[2px] w-[66.8%] origin-left rounded-full" style={{ background: TEAL }} />
        {steps.map(([t, d], i) => (
          <li key={t} className="relative flex flex-col items-center text-center">
            <span data-s={`d${i}`} className="grid size-7 place-items-center rounded-full" style={{ background: TEAL, color: "#fff" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="mt-2 text-[13px] font-bold">{t}</span>
            <span className="text-[11.5px] leading-tight" style={{ color: MUTED }}>{d}</span>
          </li>
        ))}
      </ol>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t pt-3 text-[13px] sm:mt-5 sm:pt-4" style={{ borderColor: "rgba(7,13,24,.08)" }}>
        {[["Carriers", SHIPPING.carriers.join(" and ")], ["Ships to", "United States"], ["Shipping", `Free over $${SHIPPING.freeOver}`], ["Insured", `Up to $${SHIPPING.insurance}`]].map(([k, v]) => (
          <div key={k}><dt className="text-[11.5px]" style={{ color: MUTED }}>{k}</dt><dd className="font-semibold">{v}</dd></div>
        ))}
      </dl>

      <div className="mt-3 flex items-center">
        <a href={LINKS.shipping} className="inline-flex h-11 items-center gap-1.5 text-[14px] font-semibold underline-offset-4 hover:underline" style={{ color: TEAL }}>Shipping details
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        </a>
      </div>
    </div>
  );
}
