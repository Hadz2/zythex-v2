"use client";

// Launch Case: the approved handoff demo (assets/case/START-HERE.md) ported to React.
// One continuous back-and-forth swipe charges the case: distance accumulates along the pointer path,
// reversals included; jitter, taps and extra fingers are ignored, lifting the finger keeps progress,
// and pointerup never counts. Latches release at 32% and 68%, the case trembles under the finger and
// settles when motion stops, the lid turns on its rear hinge to 99° and settles at 96° over 1.05 s,
// then the card rises from the slot (760 ms) and bobs on a 3 s cycle. Sound is off by default.
// The reward is fictional: nothing is issued, claimed or redeemed.

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAUNCH_CASE as C } from "./case.config";
import { CAMPAIGN, LIVE_CASE, RARITY_LABEL, REWARDS, forceReward, oddsPct, pickReward, revealSequence, revealTimings, type Reward } from "./reward.config";
import { LINKS } from "./config";
import { lockScroll } from "./scrollLock";
import { wpData } from "./site";
import { FLOW } from "./config";
import { markInvited, isVerified, overlayOpen, wasInvited } from "./gate";
import { Particles } from "./Particles";
import { I, Icon, T } from "./ui";

/* ------------------------------------------------------------------ lid geometry (from hinge.js) */
// Coordinates live in the square artwork's 1254-unit space. The rear hinge edge stays pinned.

type Pt = [number, number];

function lidMatrix(width: number, pts: Pt[]): string | null {
  const [[x, y], [a, b], [c, d], [e, f]] = pts;
  const A = a - c, B = e - c, Cc = x - a + c - e, D = b - d, E = f - d, F = y - b + d - f;
  const det = A * E - B * D;
  if (Math.abs(det) < 5) return null;
  const g = (Cc * E - B * F) / det, h = (A * F - Cc * D) / det, k = width / 1254;
  return "matrix3d(" + [(a - x + g * a) / 1254, (b - y + g * b) / 1254, 0, g / width, (e - x + h * e) / 1254, (f - y + h * f) / 1254, 0, h / width, 0, 0, 1, 0, x * k, y * k, 0, 1].join(",") + ")";
}

function faceAt(deg: number) {
  const t = (deg * Math.PI) / 180, s = Math.sin(t), c = Math.cos(t);
  const depth = 240 * c - 441 * s, side = -100 * c - 59 * s;
  const dx = 17 * s + 2 * c, dy = -80 * c - 43 * s;
  const face = (z: number): Pt[] => {
    const point = (u: number, v: number): Pt => {
      const half = 316 + v * (44 * c + 28 * s);
      const x = u * half + v * side + z * dx, y = v * depth + z * dy;
      return [674 + x * 0.995 - y * 0.1, 613 + x * 0.1 + y * 0.995];
    };
    return [point(-1, 0), point(1, 0), point(1, 1), point(-1, 1)];
  };
  return { depth, face };
}

/* ------------------------------------------------------------------ sound (Web Audio, synthesised) */

export function useTone() {
  const ctx = useRef<AudioContext | null>(null);
  const on = useRef(false);
  const tone = useCallback((f: number, to: number, t: number, d: number, vol: number) => {
    if (!on.current || typeof window === "undefined" || !("AudioContext" in window)) return;
    try {
      ctx.current ??= new AudioContext();
      const au = ctx.current; au.resume();
      const a = au.currentTime + d, o = au.createOscillator(), g = au.createGain();
      o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(to, a + t);
      g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(0.0001, a + t);
      o.connect(g).connect(au.destination); o.start(a); o.stop(a + t);
    } catch { /* audio is optional */ }
  }, []);
  return { tone, on };
}

/* ------------------------------------------------------------------ reward card (blank art + live text) */

/** One reward object: a card in the reward's rarity finish, sized in cqw so it scales with the slot. */
export function RewardFace({ r }: { r: Reward }) {
  const long = r.title.length > 12;
  return (
    <div className="lc-card" aria-hidden>
      <div className="absolute inset-0" style={{ background: r.finish.bg }} />
      {r.rarity === "legendary" && <div className="absolute inset-[3.5%] rounded-[5%/8%]" style={{ boxShadow: "inset 0 0 0 1.2cqw rgba(232,184,74,.75)" }} />}
      <div className="absolute inset-0 rounded-[inherit]" style={{ boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.7), inset 0 -8px 18px rgba(0,0,0,.08)" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/c5v/logo/zythex-${r.finish.logo}.svg`} alt="" className="absolute left-[8%] top-[10%] w-[30%]" />
      <p className="absolute right-[7%] top-[9%] rounded-full px-[3cqw] py-[.8cqw] text-[5cqw] font-bold" style={{ color: r.finish.ink, background: "rgba(255,255,255,.18)", boxShadow: `inset 0 0 0 1px ${r.finish.soft}` }}>{RARITY_LABEL[r.rarity]}</p>
      {r.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={r.image} alt="" className={`absolute right-[4%] w-auto object-contain drop-shadow-[0_6px_6px_rgba(0,0,0,.25)] ${r.rarity === "epic" ? "bottom-[6%] h-[52%]" : "bottom-[-6%] h-[72%]"}`} />
      )}
      <p className="absolute bottom-[11%] left-[8%] max-w-[62%] font-extrabold leading-[.95]" style={{ color: r.finish.ink }}>
        <span className={`block tracking-[-0.05em] ${r.rarity === "legendary" && r.title.length <= 5 ? "text-[30cqw]" : r.title.length > 16 ? "text-[9cqw]" : long ? "text-[10.5cqw]" : "text-[14cqw]"}`}>{r.title}</span>
        <span className="mt-[2.5cqw] block text-[5.4cqw] font-semibold leading-tight tracking-[-0.01em]" style={{ color: r.finish.soft }}>{r.sub}</span>
      </p>
    </div>
  );
}

/** Reveal: rewards replace each other vertically out of the slot, fast at first and slowing to the
 *  result chosen before the animation began. No strip, no wheel. */
function Cycler({ seq, onTick, onLanded }: { seq: Reward[]; onTick: (k: number) => void; onLanded: () => void }) {
  const [k, setK] = useState(0);
  const times = useRef(revealTimings(seq.length));
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setK(seq.length - 1); onLanded(); return; }
    let i = 0, t: ReturnType<typeof setTimeout>;
    const step = () => {
      i++;
      setK(i); onTick(i);
      if (i < seq.length - 1) t = setTimeout(step, times.current[i]);
      else t = setTimeout(onLanded, 300);
    };
    t = setTimeout(step, times.current[0] + 420); // let the first card finish rising
    return () => clearTimeout(t);
  }, [seq, onTick, onLanded]);
  const d = (i: number) => `${Math.round(Math.min(420, Math.max(70, (times.current[i] ?? 400) * 0.85)))}ms`;
  const last = k === seq.length - 1;
  return (
    <div className="lc-cyc">
      {k > 0 && <div key={`o${k - 1}`} className="lc-item out" style={{ ["--d" as string]: d(k) }}><RewardFace r={seq[k - 1]} /></div>}
      <div key={`i${k}`} className={`lc-item ${k > 0 ? "in" : ""} ${last ? "land" : ""}`} style={{ ["--d" as string]: d(k), ["--glow" as string]: seq[k].finish.glow }}><RewardFace r={seq[k]} /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ the case stage */

type Phase = "closed" | "cycling" | "landed";

function CaseStage({ onState, sound, onLater }: { onState: (n: number, phase: Phase, r: Reward) => void; sound: boolean; onLater?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const model = useRef<HTMLDivElement>(null);
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLCanvasElement>(null);
  const fx = useRef<HTMLCanvasElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const latches = useRef<HTMLDivElement[]>([]);
  const api = useRef<{ skip: () => void; replay: () => void }>({ skip: () => {}, replay: () => {} });
  const { tone, on } = useTone();
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const [landed, setLanded] = useState(false);
  // the outcome is fixed before any animation: picked now, and again on replay
  const [result, setResult] = useState<Reward>(() => pickReward());
  const [seq, setSeq] = useState<Reward[]>(() => revealSequence(result));
  on.current = sound;

  useEffect(() => { onState(n, landed ? "landed" : done ? "cycling" : "closed", result); }, [n, done, landed, result, onState]);
  const onTick = useCallback((k: number) => tone(900 + (k % 2) * 160, 700, 0.05, 0, 0.03), [tone]);
  const onLanded = useCallback(() => {
    setLanded(true);
    [523, 659, 784, 1047].forEach((v, i) => tone(v, v, 0.6, i * 0.07, 0.05));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate?.(30);
  }, [tone]);

  useEffect(() => {
    const W = wrap.current!, S = stage.current!, A = art.current!, M = model.current!, O = outer.current!, L = inner.current!;
    const edge = edgeRef.current!.getContext("2d")!, cv = fx.current!, ctx = cv.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = M.offsetWidth, angle = 0;
    let n = 0, id: number | null = null, last: { x: number; y: number; t: number; first?: boolean } = { x: 0, y: 0, t: 0 };
    let charge = 0, target = 1, impulse = 0, kick = 0, beat = 0, raf = 0, finished = false, alive = true;
    let path: { x: number; y: number; t: number; first?: boolean; arc?: boolean }[] = [], dust: { x: number; y: number; vx: number; vy: number; t: number; life: number }[] = [];
    let box = W.getBoundingClientRect();

    const project = (el: HTMLElement, pts: Pt[]) => { const m = lidMatrix(width, pts); el.style.visibility = m ? "visible" : "hidden"; if (m) el.style.transform = m; };
    const unwrap = (el: HTMLElement, src: Pt[], w: number, h: number) => {
      const m = lidMatrix(width, src.map(([x, y]) => [(x * 1254) / w, (y * 1254) / h] as Pt));
      const img = el.firstElementChild as HTMLElement;
      img.style.cssText = "position:absolute;width:100%;height:100%;left:0;top:0;transform-origin:0 0;object-fit:fill;max-width:none";
      if (m) img.style.transform = new DOMMatrix(m).inverse().toString();
    };
    const textures = () => {
      unwrap(O, [[100, 33], [419, 66], [370, 166], [32, 130]], 440, 330);
      unwrap(L, [[358, 121], [1051, 166], [1010, 634], [399, 563]], 1254, 1254);
    };
    const lid = (degrees: number) => {
      angle = degrees;
      const { depth, face } = faceAt(degrees);
      edge.clearRect(0, 0, 1254, 1254);
      for (let i = 0; i <= 44; i++) {
        const z = i / 44, [[a, b], [x, y], [u, v], [p, q]] = face(z);
        const grad = edge.createLinearGradient(p, q, u, v);
        const lum = 12 + 5 * z + 5 * Math.sin(z * Math.PI);
        for (const [k, l] of [[0, 8], [0.05, 15], [0.14, 2], [0.75, -5], [0.94, 2], [1, 10]]) grad.addColorStop(k, `hsl(181 76% ${lum + l}%)`);
        edge.fillStyle = grad; edge.strokeStyle = grad; edge.lineWidth = 3;
        edge.beginPath(); edge.moveTo(a + 65, b + 6); edge.lineTo(x - 65, y - 6);
        const r = Math.min(0.45, 65 / Math.max(1, Math.abs(depth)));
        const corner = (ax: number, ay: number, bx: number, by: number) => edge.quadraticCurveTo(ax, ay, ax + (bx - ax) * r, ay + (by - ay) * r);
        corner(x, y, u, v); edge.lineTo(u + (x - u) * r, v + (y - v) * r);
        edge.quadraticCurveTo(u, v, u - 65, v - 6); edge.lineTo(p + 65, q + 6);
        corner(p, q, a, b); edge.lineTo(a + (p - a) * r, b + (q - b) * r);
        edge.quadraticCurveTo(a, b, a + 65, b + 6); edge.closePath(); edge.fill(); edge.stroke();
      }
      O.hidden = depth <= 0; L.hidden = depth > 0;
      if (depth > 0) project(O, face(1));
      else { const [a, b, c, d] = face(0); project(L, [d, c, b, a]); }
      const zoom = 1 + 0.245 * Math.max(0, 1 - degrees / 92);
      M.style.transform = `translate(-50%,${-46 - (10 * (zoom - 1)) / 0.245}%) scale(${zoom})`;
    };
    const resize = () => {
      box = W.getBoundingClientRect();
      const sc = Math.min(2, devicePixelRatio);
      cv.width = box.width * sc; cv.height = box.height * sc; ctx.setTransform(sc, 0, 0, sc, 0, 0);
      width = M.offsetWidth; textures(); lid(angle);
    };
    const ro = new ResizeObserver(resize); ro.observe(W); resize();

    const spark = (x: number, y: number, num: number, s: number) => {
      for (let i = 0; i < num; i++) { const a = Math.random() * 6.28, v = Math.random() * s; dust.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26, t: performance.now(), life: 280 + Math.random() * 500 }); }
    };
    const run = () => { if (!raf && !reduce && alive) raf = requestAnimationFrame(draw); };
    function draw(now: number) {
      raf = 0;
      const strength = Math.max(0, 1 - (now - impulse) / 165);
      if (strength > 0 && charge > 0 && !finished) {
        const power = strength * (1 + charge * 4);
        A.style.transform = `translate3d(${kick * strength + power * Math.sin(now * 0.095)}px,${power * Math.cos(now * 0.14)}px,0) rotate(${power * 0.34 * Math.sin(now * 0.088)}deg) scale(${1 + strength * charge * 0.035})`;
        run();
      } else A.style.transform = "";
      ctx.clearRect(0, 0, box.width, box.height); ctx.save(); ctx.beginPath();
      const bounds = A.getBoundingClientRect();
      ctx.rect(bounds.left - box.left, bounds.top - box.top, bounds.width, bounds.height); ctx.clip();
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      path = path.filter((p) => now - p.t < 335);
      for (const [w, col] of [[34, "#00b6c042"], [15, "#12eedd86"], [6, "#6effef"], [2.6, "white"]] as [number, string][]) {
        ctx.strokeStyle = col;
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1], p = path[i], k = Math.min(1, 1 - (now - p.t) / 335);
          if (p.first) continue;
          ctx.globalAlpha = k; ctx.lineWidth = w * k * (1 + charge * 0.8);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
      }
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], p = path[i];
        if (!p.arc || p.first) continue;
        const k = Math.max(0, 1 - (now - p.t) / 220);
        if (!k) continue;
        ctx.globalAlpha = k; ctx.strokeStyle = i % 2 ? "#e9fffb" : "#7ff6ea"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y);
        const segs = 5, nx = -(p.y - a.y), ny = p.x - a.x, len = Math.hypot(nx, ny) || 1;
        for (let j = 1; j < segs; j++) {
          const off = (Math.random() - 0.5) * 22 * (1 + charge);
          ctx.lineTo(a.x + ((p.x - a.x) * j) / segs + (nx / len) * off, a.y + ((p.y - a.y) * j) / segs + (ny / len) * off);
        }
        ctx.lineTo(p.x + (Math.random() - 0.5) * 30, p.y + (Math.random() - 0.5) * 30); ctx.stroke();
      }
      dust = dust.filter((p) => now - p.t < p.life);
      for (const p of dust) {
        const dt = Math.max(0, now - p.t) / 1000, x = p.x + p.vx * dt, y = p.y + p.vy * dt + 70 * dt * dt;
        ctx.globalAlpha = 1 - (dt * 1000) / p.life; ctx.fillStyle = "#97ffed"; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
      if (path.length || dust.length) run();
    }
    const point = (e: PointerEvent, first = false) => {
      // swipe look: 80% clean light trail, 20% of segments also throw a short electric arc
      const p = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now(), first, arc: !first && Math.random() < 0.2 };
      if (!reduce) { path.push(p); spark(p.x, p.y, first ? 1 : 2, 64); run(); }
      return p;
    };
    const progress = () => {
      fill.current!.style.transform = `scaleX(${charge})`;
      meter.current!.setAttribute("aria-valuenow", String(Math.floor(charge * 100)));
    };
    const paint = () => { latches.current.forEach((el, i) => el?.classList.toggle("on", n > i)); setN(n); };

    const swing = (finish: () => void) => {
      if (reduce) { lid(96); finish(); return; }
      const start = performance.now();
      const step = (now: number) => {
        if (!alive) return;
        const t = Math.max(0, Math.min(1, (now - start) / C.feel.swingMs));
        const f = t < 0.82 ? (1 - Math.cos((Math.PI * t) / 0.82)) / 2 : 1;
        lid(99 * f - (t > 0.82 ? (3 * (1 - Math.cos((Math.PI * (t - 0.82)) / 0.18))) / 2 : 0));
        if (t < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
    };
    const reveal = () => { finished = true; setDone(true); };

    const down = (e: PointerEvent) => {
      if (n === 3 || id !== null || e.button !== 0) return;
      box = W.getBoundingClientRect();
      target = Math.min(S.clientWidth * 0.88, C.feel.travelCap / C.feel.travel) * C.feel.travel;
      id = e.pointerId; S.setPointerCapture(id); last = point(e, true);
    };
    const move = (e: PointerEvent) => {
      if (id !== e.pointerId || n === 3) return;
      const dx = e.clientX - box.left - last.x, dy = e.clientY - box.top - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 2) return;
      last = point(e);
      charge = Math.min(1, charge + distance / target);
      impulse = last.t; kick = Math.max(-6, Math.min(6, dx * 0.55));
      progress();
      const [l1, l2] = C.feel.latches;
      const next = charge >= 1 ? 3 : charge >= l2 ? 2 : charge >= l1 ? 1 : 0;
      if (next === n) {
        if (impulse - beat > 125) { beat = impulse; tone(110 + charge * 180, 65, 0.09, 0, 0.045); if (!reduce) navigator.vibrate?.(8); }
        return;
      }
      n = next; paint();
      if (!reduce) navigator.vibrate?.(n === 3 ? 36 : 15);
      tone(1100 + n * 230, 320, 0.12, 0, 0.08); tone(190, 67, 0.2, 0.04, 0.12);
      if (!reduce) {
        const a = A.getBoundingClientRect();
        spark(a.left + a.width * [0, 0.27, 0.62, 0.5][n] - box.left, a.top + a.height * (n === 1 ? 0.7 : 0.74) - box.top, n === 3 ? 140 : 26, n === 3 ? 550 : 180); run();
      }
      if (n === 3) {
        id = null;
        [440, 660, 880, 1320].forEach((v, i) => tone(v, v, 0.8, 1.04 + i * 0.085, 0.045));
        swing(reveal);
      }
    };
    const up = (e: PointerEvent) => { if (id === e.pointerId) id = null; };
    const ctxMenu = (e: Event) => { if (id !== null) e.preventDefault(); };
    S.addEventListener("pointerdown", down); S.addEventListener("pointermove", move);
    S.addEventListener("pointerup", up); S.addEventListener("pointercancel", up); S.addEventListener("lostpointercapture", up);
    S.addEventListener("contextmenu", ctxMenu);

    api.current.skip = () => { id = null; if (finished) return; n = 3; charge = 1; progress(); paint(); lid(96); reveal(); };
    api.current.replay = () => {
      id = null; lid(0); n = 0; charge = 0; finished = false; path = []; dust = []; progress(); paint();
      setDone(false); setLanded(false);
      const r = pickReward(); setResult(r); setSeq(revealSequence(r));
    };

    return () => {
      alive = false; ro.disconnect(); cancelAnimationFrame(raf);
      S.removeEventListener("pointerdown", down); S.removeEventListener("pointermove", move);
      S.removeEventListener("pointerup", up); S.removeEventListener("pointercancel", up); S.removeEventListener("lostpointercapture", up);
      S.removeEventListener("contextmenu", ctxMenu);
    };
  }, [tone]);

  return (
    <div ref={wrap} className={`lc relative ${done ? "lc-ready" : ""}`}>
      <div ref={stage} className="lc-stage" aria-hidden>
        <div ref={art} className="lc-art">
          <div ref={model} className="lc-model">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lc-base" src={C.open} alt="" draggable={false} />
            <canvas ref={edgeRef} className="lc-edge" width={1254} height={1254} />
            <div ref={outer} className="lc-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={C.closed} alt="" draggable={false} />
            </div>
            <div ref={inner} className="lc-lining">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={C.open} alt="" draggable={false} />
            </div>
            <div ref={(el) => { if (el) latches.current[0] = el; }} className="lc-latch" />
            <div ref={(el) => { if (el) latches.current[1] = el; }} className="lc-latch r" />
            {done && (
              <div className="lc-rise">
                <div className="lc-bob"><div className="lc-place"><Cycler seq={seq} onTick={onTick} onLanded={onLanded} /></div></div>
              </div>
            )}
          </div>
        </div>
        {!done && <div className="lc-hint"><Icon d="M7 14V7a1.5 1.5 0 0 1 3 0v6-2q2-2 3 0q2-1 3 1q3-1 3 2v4l-2 4H9l-6-7q0-3 4-1M3 5Q10 0 19 4" size={18} />{C.copy.hint[n]}</div>}
      </div>
      <canvas ref={fx} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <div ref={meter} className={`mx-auto mt-3 w-[220px] ${done ? "invisible" : ""}`} role="progressbar" aria-label="Case charge" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(9,60,59,.11)" }}>
          <span ref={fill} className="block h-full w-full origin-left rounded-full" style={{ background: "linear-gradient(90deg,#076664,#00b4a6)", transform: "scaleX(0)" }} />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2">
        {!done && n === 0 && onLater && <button onClick={onLater} className="h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.muted }}>Maybe later</button>}
        {done && !landed ? <p className="h-12 text-[14px] font-semibold leading-[48px]" style={{ color: T.muted }} aria-hidden>Revealing…</p> : done
          ? <button onClick={() => api.current.replay()} className="h-12 rounded-full px-7 text-[15px] font-bold text-white" style={{ background: T.ink }}>{LIVE_CASE ? "Watch again" : "Replay case"}</button>
          : <button onClick={() => api.current.skip()} disabled={n === 3} className="h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.ink }}>Skip animation</button>}
      </div>
    </div>
  );
}

/** Rewards and odds disclosure, shown under every case. */
function Odds() {
  return (
    <details className="group mx-auto mt-3 max-w-[420px] rounded-2xl bg-white/60 px-4 text-[13px]" style={{ color: T.muted }}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold" style={{ color: T.ink }}>
        {LIVE_CASE ? "Prizes, odds & rules" : <>Rewards &amp; odds</>}<Icon d={I.chev} size={15} className="transition-transform group-open:rotate-90" />
      </summary>
      <ul className="space-y-1.5 pb-3">
        {REWARDS.map((r) => (
          <li key={r.id} className="flex items-center gap-2.5">
            <span className="size-3.5 shrink-0 rounded-full" style={{ background: r.finish.bg, boxShadow: `0 0 0 1px ${r.finish.glow}` }} />
            <span className="flex-1"><b style={{ color: T.ink }}>{r.title}</b> · {RARITY_LABEL[r.rarity]}</span>
            <span className="tabular-nums">{CAMPAIGN.oddsPending ? "Odds pending" : oddsPct(r)}</span>
          </li>
        ))}
      </ul>
      <p className="border-t pb-3 pt-2 leading-snug" style={{ borderColor: T.line }}>{LIVE_CASE
        ? "One case per email. The prize is drawn with the odds above when you enter your email, before the case opens; the animation only reveals it. Prize codes are single use, valid for 30 days, applied to your cart automatically, cannot be combined with other offers (including the launch BOGO while it runs), have no cash value and are not transferable. Buy 1 Get 1 Free needs 2+ vials in the cart (cheapest free); Buy 1 Get 2 Free needs 3+ (two cheapest free); Mystery Gift makes your cheapest item free up to $15. Zythex Labs may end or change this offer at any time."
        : "Preview only. The result is decided before the reveal starts, and no reward is issued, saved or redeemable. Final odds and rules will be published before any live campaign."}</p>
    </details>
  );
}

/* ------------------------------------------------------------------ live entry (WordPress) */

export type Win = { idx: number; name: string; hint?: string; code?: string };
const WIN_KEY = "zx_welcome_res"; // shared with the parent theme's Holiday Wheel: one prize per visitor
export function savedWin(): Win | null {
  try { const j = JSON.parse(localStorage.getItem(WIN_KEY) || "null"); return j && j.code && typeof j.idx === "number" ? j : null; } catch { return null; }
}

/** Email step, under the locked case: the server draws the prize, issues the coupon and puts it on the cart;
 *  the case then unlocks and only reveals it. `flash` changes when the visitor touches the locked case. */
function Entry({ onWin, onLater, flash, done }: { onWin: (w: Win) => void; onLater?: () => void; flash: number; done: boolean }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!flash || !field.current) return;
    field.current.animate([{ boxShadow: "0 0 0 2px #0E7F7A, 0 0 0 0 rgba(69,255,230,.6)" }, { boxShadow: "0 0 0 2px #0E7F7A, 0 0 0 10px rgba(69,255,230,0)" }], { duration: 700, iterations: 2 });
    field.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 260 });
  }, [flash]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { setMsg("Enter a valid email address."); return; }
    const d = wpData(); if (!d) { setMsg("Something went wrong. Please try again."); return; }
    setBusy(true); setMsg("");
    try {
      const fd = new FormData(); fd.append("action", "zx_welcome"); fd.append("email", v);
      const j = await (await fetch(d.ajax, { method: "POST", body: fd, credentials: "same-origin" })).json();
      if (!j || !j.ok) { setMsg(j?.msg || "Something went wrong. Please try again."); setBusy(false); return; }
      try { localStorage.setItem(WIN_KEY, JSON.stringify(j)); } catch {}
      onWin(j);
    } catch { setMsg("Could not reach the server. Please try again."); setBusy(false); }
  };
  return (
    <div className="grid transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ gridTemplateRows: done ? "0fr" : "1fr", opacity: done ? 0 : 1 }} aria-hidden={done || undefined}>
      <div className="overflow-hidden">
        <form onSubmit={go} noValidate className="relative mx-auto w-full max-w-[400px] px-0.5 pb-1 pt-1">
          <label htmlFor="lc-email" className="sr-only">Email address</label>
          <input ref={field} id="lc-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" tabIndex={done ? -1 : 0}
            aria-describedby="lc-emsg lc-fine" aria-invalid={!!msg || undefined}
            className="w-full rounded-2xl bg-white px-4 text-[16px] outline-none ring-1 ring-[rgba(11,42,44,.14)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink, height: 52 }} />
          <p id="lc-emsg" role="status" aria-live="polite" className="mt-1 min-h-5 text-[13px] font-semibold" style={{ color: "#B42318" }}>{msg}</p>
          <button type="submit" disabled={busy} tabIndex={done ? -1 : 0} className="w-full rounded-full text-[15.5px] font-bold text-white disabled:opacity-70" style={{ background: T.ink, height: 52 }}>{busy ? "Unlocking…" : "Unlock my case →"}</button>
          {onLater && <button type="button" onClick={onLater} tabIndex={done ? -1 : 0} className="mx-auto mt-1 block h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.muted }}>Maybe later</button>}
          <p id="lc-fine" className="mt-1 text-center text-[12px] leading-snug" style={{ color: T.muted }}>One case per email. By unlocking, you agree to receive your code and occasional emails from Zythex Labs about new lots and offers. You can unsubscribe at any time.</p>
        </form>
      </div>
    </div>
  );
}

/** After the reveal: the real code, already on the cart. */
function Claim({ w }: { w: Win }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative mx-auto mt-3 max-w-[400px] rounded-[22px] bg-white p-4 text-center" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.08)" }}>
      <p className="text-[13px] font-semibold" style={{ color: T.muted }}>Your code (single use, valid 30 days)</p>
      <button onClick={() => { navigator.clipboard?.writeText(w.code || "").then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }); }}
        className="mt-1 inline-flex h-11 items-center gap-2 rounded-full px-4 font-mono text-[17px] font-bold tracking-[.04em]" style={{ background: "#DDF5EF", color: T.deep }} aria-label={`Copy code ${w.code}`}>
        {w.code}<Icon d={copied ? I.check : I.doc} size={15} />
      </button>
      <p className="mt-2 text-[13.5px] leading-snug" style={{ color: T.ink }}>It goes on your cart automatically when you add something.</p>
      <a href={LINKS.shop} className="mt-3 flex h-12 items-center justify-center rounded-full text-[15px] font-bold text-white" style={{ background: T.ink }}>Shop now</a>
    </div>
  );
}

/* ------------------------------------------------------------------ 3D stage (lazy) */

// Three.js only downloads when the dialog opens with the 3D view. The image-based stage above stays
// as the fallback for no WebGL or reduced motion.
const load3D = () => import("./Case3D");
const CaseStage3D = dynamic(load3D, {
  ssr: false,
  loading: () => <div className="mx-auto grid aspect-[1/0.92] w-full max-w-[520px] place-items-center text-[13px] font-semibold" style={{ color: T.muted }}>Loading the case…</div>,
});

let can3d: boolean | null = null;
function canRun3D() {
  if (typeof window === "undefined") return false;
  if (can3d !== null) return can3d && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { const c = document.createElement("canvas"); const gl = c.getContext("webgl2") || c.getContext("webgl"); can3d = !!gl; (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { can3d = false; }
  return can3d;
}

/* ------------------------------------------------------------------ dialog + entry button */

export function LaunchCase({ floating = true, invite = false }: { floating?: boolean; invite?: boolean }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [sound, setSound] = useState(false);
  const [state, setState] = useState<{ n: number; phase: Phase; r: Reward | null }>({ n: 0, phase: "closed", r: null });
  const [blocked, setBlocked] = useState(false);
  const [nearFaq, setNearFaq] = useState(false);
  const [view, setView] = useState<"3d" | "2d" | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onState = useCallback((n: number, phase: Phase, r: Reward) => setState({ n, phase, r }), []);
  const landed = state.phase === "landed" && state.r;
  // live build: the prize already drawn for this visitor (here or on the Holiday Wheel), if any
  const [win, setWin] = useState<Win | null>(null);
  useEffect(() => { if (!LIVE_CASE) return; const w = savedWin(); if (w && REWARDS[w.idx]) { forceReward(REWARDS[w.idx]); setWin(w); } }, []);
  const onWin = useCallback((w: Win) => { if (REWARDS[w.idx]) forceReward(REWARDS[w.idx]); setWin(w); }, []);
  const needEntry = LIVE_CASE && !win;
  // the case stays mounted through the unlock; the form collapses under it
  const [flash, setFlash] = useState(0);
  const onLockedTouch = useCallback(() => setFlash((k) => k + 1), []);

  // close = minimise: the dialog shrinks into the floating button, which then pulses once
  useEffect(() => { if (open && view === null) setView(canRun3D() ? "3d" : "2d"); }, [open, view]);

  const close = useCallback(() => {
    if (!floating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(false); return; }
    setLeaving(true);
    setTimeout(() => { setOpen(false); setLeaving(false); setPulse(true); setTimeout(() => setPulse(false), 1400); }, 320);
  }, [floating]);

  // entrance sequence: verification → hero → invitation after FLOW.inviteDelayMs, once per session.
  // If another overlay is open at that moment, the invitation waits until it closes (overlays never stack).
  useEffect(() => {
    if (!invite || !isVerified() || wasInvited() || (LIVE_CASE && savedWin())) return;
    let t: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      if (overlayOpen()) { t = setTimeout(tryOpen, 1000); return; }
      markInvited(); opener.current = null; setOpen(true);
    };
    t = setTimeout(tryOpen, FLOW.inviteDelayMs);
    // fetch the 3D stage while the visitor looks at the hero, so the invitation opens ready
    if (canRun3D()) load3D();
    return () => clearTimeout(t);
  }, [invite]);

  // open from the menu row or any other entry point
  useEffect(() => {
    const go = () => { opener.current = document.activeElement as HTMLElement; setOpen(true); };
    window.addEventListener("v3:case", go);
    return () => window.removeEventListener("v3:case", go);
  }, []);

  // hide the floating button while another overlay (cart, menu) has locked the page
  useEffect(() => {
    const html = document.documentElement;
    const check = () => setBlocked(html.style.overflow === "hidden" && !open);
    const mo = new MutationObserver(check); mo.observe(html, { attributes: true, attributeFilter: ["style"] });
    return () => mo.disconnect();
  }, [open]);

  // shrink the floating button to its icon while the page scrolls, so it never sits on top of content for long
  const [mini, setMini] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>; let y = scrollY;
    const on = () => { if (Math.abs(scrollY - y) < 6) return; y = scrollY; setMini(true); clearTimeout(t); t = setTimeout(() => setMini(false), 900); };
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); clearTimeout(t); };
  }, []);

  // keep the button clear of the FAQ controls: hide it while the FAQ section is on screen
  useEffect(() => {
    const faq = document.getElementById("faq");
    if (!faq) return;
    const io = new IntersectionObserver(([e]) => setNearFaq(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(faq);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const t = setTimeout(() => dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !dialog.current) return;
      const f = dialog.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); unlock(); opener.current?.focus?.(); };
  }, [open, close]);

  return (
    <>
      {floating && <button
        onClick={(e) => { opener.current = e.currentTarget; setOpen(true); }}
        onPointerEnter={() => canRun3D() && load3D()}
        onFocus={() => canRun3D() && load3D()}
        aria-label={LIVE_CASE ? "Open the Launch Case" : "Open the Launch Case preview"}
        tabIndex={blocked || open || nearFaq ? -1 : 0}
        aria-hidden={blocked || open || nearFaq || undefined}
        className={`fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-[80] flex h-12 items-center rounded-full pl-2 text-[13.5px] font-bold text-white shadow-[0_16px_40px_-14px_rgba(11,42,44,.6)] transition-[opacity,transform,padding] duration-300 sm:right-6 ${mini ? "pr-2" : "pr-4"} ${blocked || open || nearFaq ? "pointer-events-none translate-y-3 opacity-0" : ""} ${pulse ? "lc-pulse" : ""}`}
        style={{ background: T.ink }}
      >
        <span className="grid size-8 place-items-center rounded-full" style={{ background: T.aqua, color: T.deep }}><Icon d={I.case} size={16} /></span>
        <span className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ${mini ? "ml-0 max-w-0 opacity-0" : "ml-2 max-w-[120px] opacity-100"}`}>Launch Case</span>
      </button>}

      {open && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6">
          <div className={`lc-backdrop absolute inset-0 transition-opacity duration-300 ${leaving ? "opacity-0" : ""}`} onClick={close} />
          <div ref={dialog} data-leaving={leaving || undefined} role="dialog" aria-modal="true" aria-labelledby="lc-title" aria-describedby="lc-desc" className="lc-dialog relative max-h-[100dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-t-[30px] px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 sm:rounded-[32px] sm:px-6">
            <Particles />
            <div className="relative flex items-center justify-between">
              <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[.14em]" style={{ color: "#036c68" }}><Icon d={I.case} size={16} />{landed ? `${RARITY_LABEL[state.r!.rarity]} reward` : state.phase === "cycling" ? "Revealing" : C.tag}</p>
              <div className="flex gap-1.5">
                <button onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? "Sound on" : "Sound off"} className="grid size-11 place-items-center rounded-full bg-white/80" style={{ color: T.ink }}><Icon d={sound ? I.sound : I.mute} size={18} /></button>
                <button data-autofocus onClick={close} aria-label={floating ? "Minimise to the Launch Case button" : "Close"} className="grid size-11 place-items-center rounded-full bg-white/80" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
              </div>
            </div>
            <h2 id="lc-title" className="mt-2 text-center text-[clamp(30px,9vw,46px)] font-extrabold leading-[1.02] tracking-[-0.055em]" style={{ color: T.ink }}>
              {landed ? <>{state.r!.title}<span style={{ color: T.teal }}>.</span></> : state.phase === "cycling" ? <>Revealing your <span style={{ color: T.teal }}>reward…</span></> : needEntry ? <>Unlock your <span style={{ color: T.teal }}>Zythex Case.</span></> : <>{C.copy.title[0]} <span style={{ color: T.teal }}>{C.copy.title[1]}</span></>}
            </h2>
            <p id="lc-desc" aria-live="polite" className="mx-auto mt-2 max-w-[330px] text-center text-[14.5px] leading-snug" style={{ color: T.muted }}>{landed ? (LIVE_CASE ? `${state.r!.sub}.` : `${state.r!.sub}. ${C.copy.doneDesc}`) : state.phase === "cycling" ? "Watch the case." : needEntry ? "Enter your email to reveal your reward." : C.copy.desc}</p>
            {view === "3d" ? <CaseStage3D key="3d" onState={onState} sound={sound} onLater={floating ? close : undefined} locked={needEntry} onLockedTouch={onLockedTouch} />
              : view === "2d" && needEntry ? (
                // no WebGL or reduced motion: the classic render, locked, until the email step is done
                // eslint-disable-next-line @next/next/no-img-element
                <button type="button" onClick={onLockedTouch} aria-label="The case is locked. Enter your email below." className="mx-auto mt-3 block w-[78%] max-w-[380px]"><img src={C.closed} alt="" className="w-full drop-shadow-[0_24px_30px_rgba(0,56,52,.35)]" draggable={false} /></button>
              ) : view === "2d" ? <CaseStage key="2d" onState={onState} sound={sound} onLater={floating ? close : undefined} />
              : <div className="mx-auto aspect-[1/0.92] w-full max-w-[520px]" />}
            {LIVE_CASE && <Entry onWin={onWin} onLater={floating ? close : undefined} flash={flash} done={!needEntry} />}
            {LIVE_CASE && landed && win && <Claim w={win} />}
            <Odds />
          </div>
        </div>
      )}
    </>
  );
}
