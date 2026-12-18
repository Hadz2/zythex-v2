"use client";

// Launch Case: full-screen case screen. One continuous back-and-forth swipe charges the case: distance
// accumulates along the pointer path, reversals included; jitter, taps and extra fingers are ignored,
// lifting the finger keeps progress, and pointerup never counts. Keyboard: arrow keys charge it, Enter
// or Space opens it; with reduced motion a tap opens it. Latches release at 32% and 68%, the lid turns
// on its rear hinge, then the reward cards rise from the slot one after another, slowing to the result
// that was fixed before the reveal (drawn and stored by the server on the live site, see caseDraw.ts).

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAUNCH_CASE as C } from "./case.config";
import { CAMPAIGN, LIVE_CASE, REWARDS, byId, oddsPct, preloadCards, revealPos, revealSequence, type Reward } from "./reward.config";
import { clearPreview, legacyWin, liveOpen, previewOpen, savedOpening, type Opening } from "./caseDraw";
import { LINKS, FLOW } from "./config";
import { lockScroll } from "./scrollLock";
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

/* ------------------------------------------------------------------ reward cards (final artwork) */

/** One card: the artwork as delivered (text and rarity are baked in). */
export function CardArt({ r, className = "", alt = "" }: { r: Reward; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={r.src} alt={alt} width={1200} height={720} decoding="async" draggable={false} className={`aspect-[5/3] h-auto w-full select-none ${className}`} />;
}

/**
 * 2D reveal (no WebGL): the same continuous curve as the 3D stage, applied to two image layers with
 * transforms only. Every card is in the DOM once per layer (all nine are decoded before this mounts), so
 * a change of card toggles visibility instead of loading anything. No React state while it moves.
 */
function Cycler({ seq, onTick, onLanded }: { seq: Reward[]; onTick: (k: number) => void; onLanded: () => void }) {
  const layers = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const cb = useRef({ onTick, onLanded }); cb.current = { onTick, onLanded };
  useEffect(() => {
    const L = layers.map((l) => l.current!);
    const imgs = L.map((l) => Array.from(l.children) as HTMLElement[]);
    const showing = [-1, -1];
    const show = (j: number, i: number) => {
      const idx = REWARDS.indexOf(seq[i]);
      if (showing[j] === idx) return;
      if (showing[j] >= 0) imgs[j][showing[j]].style.visibility = "hidden";
      imgs[j][idx].style.visibility = "visible"; showing[j] = idx;
    };
    const n = seq.length;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show((n - 1) % 2, n - 1); L[(n - 1) % 2].style.transform = "translate3d(0,0,0)"; L[n % 2].style.opacity = "0";
      cb.current.onLanded(); return;
    }
    let raf = 0, start = 0, k = -2, landed = false;
    const frame = (now: number) => {
      if (!start) start = now;
      const t = now - start, rise = 500, gap = 420;
      const p = t < rise ? -1 + (1 - Math.pow(1 - t / rise, 3)) : t < rise + gap ? 0 : revealPos((t - rise - gap) / CAMPAIGN.cycleMs, n);
      const base = Math.floor(p), f = p - base;
      for (const [i, rel] of [[base, -f], [base + 1, 1 - f]] as const) {
        const j = ((i % 2) + 2) % 2, el = L[j];
        if (i < 0 || i >= n || rel >= 1 || rel <= -1) { el.style.opacity = "0"; continue; }
        show(j, i);
        if (rel >= 0) { el.style.transform = `translate3d(0,${rel * 112}%,0)`; el.style.opacity = "1"; }
        else { const e = -rel; el.style.transform = `translate3d(0,${-e * 80}%,0)`; el.style.opacity = String(Math.pow(1 - e, 1.4)); }
      }
      const cur = Math.max(0, base);
      if (cur !== k) { k = cur; if (k > 0) cb.current.onTick(k); }
      if (!landed && t >= rise + gap + CAMPAIGN.cycleMs + 300) { landed = true; cb.current.onLanded(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [seq]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lc-cyc">
      {[0, 1].map((j) => (
        <div key={j} ref={layers[j]} className="lc-item" style={{ opacity: 0 }}>
          {REWARDS.map((r) => <div key={r.id} className="lc-card" style={{ visibility: "hidden" }}><CardArt r={r} /></div>)}
        </div>
      ))}
    </div>
  );
}

/** 2D: after landing, the winning card is shown large and centred so it can be read. */
function Presented({ r }: { r: Reward }) {
  return (
    <div className="lc-present pointer-events-none absolute inset-x-[4%] top-1/2" aria-hidden>
      <div className="lc-shine-wrap"><CardArt r={r} className="drop-shadow-[0_24px_30px_rgba(38,47,65,.35)]" /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ the case stage (2D fallback) */

type Phase = "closed" | "cycling" | "landed";

function CaseStage({ result, run, onState, sound, replayLabel, onReplay }: { result: Reward; run: number; onState: (n: number, phase: Phase) => void; sound: boolean; replayLabel: string; onReplay: () => void }) {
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
  const api = useRef<{ open: () => void; charge: (d: number) => void; reset: () => void }>({ open: () => {}, charge: () => {}, reset: () => {} });
  const { tone, on } = useTone();
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const [landed, setLanded] = useState(false);
  // the outcome is fixed before any animation (by the parent); this only orders the reveal
  const [seq, setSeq] = useState<Reward[]>(() => revealSequence(result));
  on.current = sound;

  useEffect(() => { onState(n, landed ? "landed" : done ? "cycling" : "closed"); }, [n, done, landed, onState]);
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
      for (const [w, col] of [[34, "#729ef842"], [15, "#b9d0fc86"], [6, "#d7e4fe"], [2.6, "white"]] as [number, string][]) {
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
        ctx.globalAlpha = k; ctx.strokeStyle = i % 2 ? "#f7f9ff" : "#cfdffd"; ctx.lineWidth = 1.4;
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
        ctx.globalAlpha = 1 - (dt * 1000) / p.life; ctx.fillStyle = "#dee9fd"; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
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

    const open = () => { id = null; if (finished || n === 3) return; n = 3; charge = 1; progress(); paint(); tone(1100 + 3 * 230, 320, 0.12, 0, 0.08); swing(reveal); };
    api.current.open = open;
    // keyboard: arrows charge the case like a swipe; latches and opening as before
    api.current.charge = (d: number) => {
      if (finished || n === 3) return;
      charge = Math.min(1, charge + d); progress();
      const [l1, l2] = C.feel.latches;
      const next = charge >= 1 ? 3 : charge >= l2 ? 2 : charge >= l1 ? 1 : 0;
      if (next === n) { tone(110 + charge * 180, 65, 0.09, 0, 0.045); return; }
      if (next === 3) { open(); return; }
      n = next; paint(); tone(1100 + n * 230, 320, 0.12, 0, 0.08);
    };
    api.current.reset = () => { id = null; lid(0); n = 0; charge = 0; finished = false; path = []; dust = []; progress(); paint(); setDone(false); setLanded(false); };
    // reduced motion: a tap opens the case (no sustained gesture needed)
    const tap = () => { if (reduce && id === null && !finished) open(); };
    S.addEventListener("click", tap);

    return () => {
      alive = false; ro.disconnect(); cancelAnimationFrame(raf);
      S.removeEventListener("pointerdown", down); S.removeEventListener("pointermove", move);
      S.removeEventListener("pointerup", up); S.removeEventListener("pointercancel", up); S.removeEventListener("lostpointercapture", up);
      S.removeEventListener("contextmenu", ctxMenu); S.removeEventListener("click", tap);
    };
  }, [tone]);

  // a new outcome or a replay: close the case and order a new reveal ending on the result
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    api.current.reset(); setSeq(revealSequence(result));
  }, [result, run]);

  const onKey = (e: React.KeyboardEvent) => {
    if (done) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); api.current.charge(0.12); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current.open(); }
  };

  return (
    <div ref={wrap} className={`lc relative flex h-full flex-col ${done ? "lc-ready" : ""}`}>
      <div className="relative grid min-h-0 flex-1 place-items-center [container-type:size]">
        <div ref={stage} className="lc-stage" tabIndex={done ? -1 : 0} role="button" onKeyDown={onKey}
          aria-label={done ? "Launch Case, open" : "Launch Case. Swipe back and forth on the case, or press Enter, to unlock it."}>
          <div ref={art} className="lc-art" aria-hidden>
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
              {done && <div className={`lc-place transition-opacity duration-300 ${landed ? "opacity-0" : ""}`}><Cycler seq={seq} onTick={onTick} onLanded={onLanded} /></div>}
            </div>
          </div>
          {landed && <Presented r={seq[seq.length - 1]} />}
        </div>
      </div>
      <canvas ref={fx} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <div ref={meter} className={`mx-auto mt-2 w-[220px] shrink-0 ${done ? "hidden" : ""}`} role="progressbar" aria-label="Unlock progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <span className="block h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(43,52,70,.11)" }}>
          <span ref={fill} className="block h-full w-full origin-left rounded-full" style={{ background: "linear-gradient(90deg,#3B5791,#6898fe)", transform: "scaleX(0)" }} />
        </span>
      </div>
      <div className={`mt-2 flex h-12 shrink-0 items-center justify-center ${done ? "" : "hidden"}`}>
        {landed && <button ref={(el) => { if (el && document.activeElement === stage.current) el.focus({ preventScroll: true }); }} onClick={onReplay} className="zb2 h-11 rounded-full px-6 text-[14.5px] font-semibold">{replayLabel}</button>}
      </div>
    </div>
  );
}

/** Prizes, odds and rules: a sheet over the case, so the case screen itself never scrolls. */
function Odds({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) box.current?.focus(); }, [open]);
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-20 flex items-end justify-center sm:items-center" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
      <div className="absolute inset-0 bg-[#20293a]/30" onClick={onClose} />
      <div ref={box} tabIndex={-1} role="region" aria-labelledby="lc-odds-h"
        className="relative max-h-[82%] w-full max-w-[460px] overflow-y-auto overscroll-contain rounded-t-[26px] bg-[#F5F8FE] px-5 pb-[max(18px,env(safe-area-inset-bottom))] pt-4 outline-none sm:rounded-[26px] sm:pb-5">
        <div className="flex items-center justify-between">
          <h3 id="lc-odds-h" className="text-[17px] font-bold tracking-[-0.02em]" style={{ color: T.ink }}>Prizes, odds &amp; rules</h3>
          <button onClick={onClose} aria-label="Close prizes, odds and rules" className="grid size-11 place-items-center rounded-full bg-white" style={{ color: T.ink }}><Icon d={I.x} size={17} /></button>
        </div>
        <ul className="mt-2 divide-y" style={{ borderColor: T.line }}>
          {REWARDS.map((r) => (
            <li key={r.id} className="flex items-center gap-3 py-2.5 text-[13.5px]" style={{ borderColor: T.line }}>
              <CardArt r={r} className="!w-[54px] shrink-0" />
              <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug" style={{ color: T.ink }}>{r.reward}</span><span className="text-[12.5px]" style={{ color: T.muted }}>{r.rarity}</span></span>
              <span className="shrink-0 font-semibold tabular-nums" style={{ color: T.ink }}>{oddsPct(r)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: T.muted }}>{LIVE_CASE
          ? "One case per email. Each opening draws one reward with the odds above, on our server, when you enter your email and before the case opens; the animation only reveals it, and reopening shows the same reward. Rewards have no cash value and are not transferable. Zythex Labs may end or change this offer at any time."
          : "Preview only. The result is drawn with the odds above before the case opens, and nothing is issued, saved to an account or redeemable."}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ live entry (WordPress) */

/** Email step, under the locked case: the server checks eligibility, draws and stores the reward; the case
 *  then unlocks and only reveals it. `flash` changes when the visitor touches the locked case. */
function Entry({ onOpened, flash, done }: { onOpened: (o: Opening, r: Reward) => void; flash: number; done: boolean }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!flash || !field.current) return;
    field.current.animate([{ boxShadow: "0 0 0 2px #2357B5, 0 0 0 0 rgba(120,171,237,.6)" }, { boxShadow: "0 0 0 2px #2357B5, 0 0 0 10px rgba(120,171,237,0)" }], { duration: 700, iterations: 2 });
    field.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: 260 });
  }, [flash]);
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { setMsg("Enter a valid email address."); return; }
    setBusy(true); setMsg("");
    const res = await liveOpen(v);
    if (!res.ok) { setMsg(res.msg); setBusy(false); return; }
    onOpened(res.o, res.r);
  };
  return (
    <div className="grid shrink-0 transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ gridTemplateRows: done ? "0fr" : "1fr", opacity: done ? 0 : 1 }} aria-hidden={done || undefined}>
      <div className="overflow-hidden">
        <form onSubmit={go} noValidate className="relative mx-auto w-full max-w-[400px] px-0.5 pt-1">
          <label htmlFor="lc-email" className="sr-only">Email address</label>
          <input ref={field} id="lc-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" tabIndex={done ? -1 : 0}
            aria-describedby="lc-emsg lc-fine" aria-invalid={!!msg || undefined}
            className="h-[50px] w-full rounded-2xl bg-white px-4 text-[16px] outline-none ring-1 ring-[rgba(7,13,24,.14)] focus:ring-2 focus:ring-[#2357B5]" style={{ color: T.ink }} />
          <p id="lc-emsg" role="status" aria-live="polite" className="min-h-[18px] pt-0.5 text-[12.5px] font-semibold" style={{ color: "#FDA29B" }}>{msg}</p>
          <button type="submit" disabled={busy} tabIndex={done ? -1 : 0} className="zb flex h-[50px] w-full items-center justify-center gap-2 rounded-full text-[15.5px] font-semibold ring-1 ring-white/30">{busy ? <><span className="zb-spin" />Unlocking…</> : "Unlock my case"}</button>
          <p id="lc-fine" className="mt-1.5 text-center text-[11.5px] leading-snug" style={{ color: "#C7D0DE" }}>One case per email. By unlocking, you agree to receive your reward and occasional emails from Zythex Labs about new lots and offers. Unsubscribe any time.</p>
        </form>
      </div>
    </div>
  );
}

/** After the reveal (live): the code when the server issued one; otherwise the reward is saved but not usable yet. */
function Claim({ o }: { o: Opening }) {
  const [copied, setCopied] = useState(false);
  if (!o.code) return (
    <p className="mx-auto max-w-[360px] rounded-2xl bg-white/80 px-4 py-3 text-center text-[13px] leading-snug" style={{ color: T.ink }}>
      {o.hint || "Your reward is saved to your email. It can't be used at checkout yet."}
    </p>
  );
  return (
    <div className="mx-auto flex max-w-[400px] items-center gap-3 rounded-[20px] bg-white/90 p-2.5 pl-4" style={{ boxShadow: "inset 0 0 0 1px rgba(7,13,24,.08)" }}>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold" style={{ color: T.muted }}>Your code · on your cart automatically</p>
        <button onClick={() => { navigator.clipboard?.writeText(o.code || "").then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }); }}
          className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-[16px] font-semibold tracking-[.04em]" style={{ color: T.deep }} aria-label={`Copy code ${o.code}`}>
          {o.code}<Icon d={copied ? I.check : I.doc} size={14} />
        </button>
      </div>
      <a href={LINKS.shop} className="zb flex h-11 shrink-0 items-center rounded-full px-5 text-[14.5px] font-semibold">Shop now</a>
    </div>
  );
}

/* ------------------------------------------------------------------ 3D stage (lazy) */

// Three.js only downloads when the dialog opens with the 3D view. The image-based stage above stays
// as the fallback for no WebGL or reduced motion.
const load3D = () => import("./Case3D");
const CaseStage3D = dynamic(load3D, {
  ssr: false,
  loading: () => <div className="grid h-full w-full place-items-center text-[13px] font-semibold" style={{ color: T.muted }}>Loading the case…</div>,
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
  const [odds, setOdds] = useState(false);
  const [state, setState] = useState<{ n: number; phase: Phase }>({ n: 0, phase: "closed" });
  const [blocked, setBlocked] = useState(false);
  const [nearFaq, setNearFaq] = useState(false);
  const [view, setView] = useState<"3d" | "2d" | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onState = useCallback((n: number, phase: Phase) => setState({ n, phase }), []);
  // the opening: drawn and stored before any animation (server on the live site, browser in the preview)
  const [opening, setOpening] = useState<{ o: Opening; r: Reward } | null>(null);
  const [legacy, setLegacy] = useState<{ name: string; code?: string } | null>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!open || opening) return;
    if (LIVE_CASE) { const s = savedOpening(); if (s) setOpening({ o: s, r: byId(s.id)! }); else setLegacy(legacyWin()); }
    else setOpening(previewOpen());
  }, [open, opening]);
  const needEntry = LIVE_CASE && !opening;
  const landed = state.phase === "landed" && opening;
  const [flash, setFlash] = useState(0);
  const onLockedTouch = useCallback(() => setFlash((k) => k + 1), []);
  const onOpened = useCallback((o: Opening, r: Reward) => setOpening({ o, r }), []);
  const replay = useCallback(() => {
    if (LIVE_CASE) setRun((k) => k + 1); // same reward, watched again
    else { clearPreview(); setOpening(previewOpen(true)); } // preview: a new opening
  }, []);

  useEffect(() => { if (open && view === null) setView(canRun3D() ? "3d" : "2d"); }, [open, view]);
  // every card is decoded before any reveal can start
  useEffect(() => { if (open) preloadCards(); }, [open]);

  // close = minimise: the dialog shrinks into the floating button, which then pulses once
  const close = useCallback(() => {
    if (!floating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(false); return; }
    setLeaving(true);
    setTimeout(() => { setOpen(false); setLeaving(false); setPulse(true); setTimeout(() => setPulse(false), 1400); }, 320);
  }, [floating]);

  // entrance sequence: verification → hero → invitation after FLOW.inviteDelayMs, once per session.
  // If another overlay is open at that moment, the invitation waits until it closes (overlays never stack).
  useEffect(() => {
    if (!invite || !isVerified() || wasInvited() || (LIVE_CASE && (savedOpening() || legacyWin()))) return;
    let t: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      if (overlayOpen()) { t = setTimeout(tryOpen, 1000); return; }
      markInvited(); opener.current = null; setOpen(true);
    };
    t = setTimeout(tryOpen, FLOW.inviteDelayMs);
    // fetch the 3D stage and the cards while the visitor looks at the hero, so the invitation opens ready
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
    // the full-screen case covers the page: stop painting the page's own particles underneath it
    document.documentElement.classList.add("lc-open");
    const t = setTimeout(() => dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !dialog.current) return;
      const f = dialog.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, [tabindex='0']");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); document.documentElement.classList.remove("lc-open"); unlock(); opener.current?.focus?.(); };
  }, [open, close]);

  const r = opening?.r ?? null;
  const replayLabel = LIVE_CASE ? "Watch again" : "Open another";

  return (
    <>
      {floating && <button
        onClick={(e) => { opener.current = e.currentTarget; setOpen(true); }}
        onPointerEnter={() => { if (canRun3D()) load3D(); preloadCards(); }}
        onFocus={() => { if (canRun3D()) load3D(); }}
        aria-label={LIVE_CASE ? "Open the Launch Case" : "Open the Launch Case preview"}
        tabIndex={blocked || open || nearFaq ? -1 : 0}
        aria-hidden={blocked || open || nearFaq || undefined}
        className={`zb fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-[80] flex h-12 items-center rounded-full pl-2 text-[13.5px] font-bold text-white shadow-[0_16px_40px_-14px_rgba(7,13,24,.6)] transition-[opacity,transform,padding] duration-300 sm:right-6 ${mini ? "pr-2" : "pr-4"} ${blocked || open || nearFaq ? "pointer-events-none translate-y-3 opacity-0" : ""} ${pulse ? "lc-pulse" : ""}`}
      >
        <span className="grid size-8 place-items-center rounded-full" style={{ background: "#fff", color: "#000" }}><Icon d={I.case} size={16} /></span>
        <span className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ${mini ? "ml-0 max-w-0 opacity-0" : "ml-2 max-w-[120px] opacity-100"}`}>Launch Case</span>
      </button>}

      {open && (
        <div ref={dialog} data-leaving={leaving || undefined} role="dialog" aria-modal="true" aria-labelledby="lc-title" aria-describedby="lc-desc"
          className="lc-dialog fixed inset-0 z-[120] flex h-[100dvh] flex-col overflow-hidden px-4 pb-[max(14px,env(safe-area-inset-bottom))] pl-[max(16px,env(safe-area-inset-left))] pr-[max(16px,env(safe-area-inset-right))] pt-[max(10px,env(safe-area-inset-top))]">
          <div className="lc-ambient pointer-events-none absolute inset-0" aria-hidden />
          <Particles />
          <div className="relative z-10 flex shrink-0 justify-end gap-1.5">
            <button onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? "Sound on" : "Sound off"} className="grid size-11 place-items-center rounded-full bg-white/75 backdrop-blur" style={{ color: T.ink }}><Icon d={sound ? I.sound : I.mute} size={18} /></button>
            <button data-autofocus onClick={close} aria-label={floating ? "Minimise to the Launch Case button" : "Close"} className="grid size-11 place-items-center rounded-full bg-white/75 backdrop-blur" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
          </div>
          <header className="relative shrink-0 text-center">
            <h2 id="lc-title" className="text-[clamp(30px,8.6vw,48px)] font-extrabold leading-[1.02] tracking-[-0.045em]" style={{ color: "#fff" }}>
              {landed && r ? <><span className="block">You unlocked a</span><span className="block" style={{ color: "#91BEFF" }}>{r.rarity} reward.</span></>
                : <><span className="block">{C.copy.title[0]}</span><span className="block" style={{ color: "#91BEFF" }}>{C.copy.title[1]}</span></>}
            </h2>
            <p id="lc-desc" aria-live="polite" className="mx-auto mt-2 max-w-[340px] text-[15px] leading-snug" style={{ color: "#C7D0DE" }}>
              {landed && r ? <span className="font-semibold" style={{ color: "#fff" }}>{r.reward}</span>
                : state.phase === "cycling" ? "Revealing your reward…"
                : legacy ? "This email’s welcome reward has already been claimed."
                : C.copy.desc}
            </p>
          </header>
          <div className="relative min-h-0 flex-1">
            {legacy && !opening ? (
              <div className="grid h-full place-items-center"><Claim o={{ opening: "", id: "", code: legacy.code, hint: `You already have ${legacy.name}.` }} /></div>
            ) : view === "3d" ? <CaseStage3D key="3d" result={r} run={run} onState={onState} sound={sound} locked={needEntry} onLockedTouch={onLockedTouch} replayLabel={replayLabel} onReplay={replay} />
              : view === "2d" && r ? <CaseStage key="2d" result={r} run={run} onState={onState} sound={sound} replayLabel={replayLabel} onReplay={replay} />
              : view === "2d" ? (
                // no WebGL or reduced motion: the classic render, locked, until the email step is done
                <div className="grid h-full place-items-center [container-type:size]">
                  <button type="button" onClick={onLockedTouch} aria-label="The case is locked. Enter your email below." className="block w-[min(78cqw,380px,calc(100cqh*1.25))]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={C.closed} alt="" className="w-full drop-shadow-[0_24px_30px_rgba(38,47,65,.35)]" draggable={false} />
                  </button>
                </div>
              ) : null}
          </div>
          <div className="relative shrink-0">
            {LIVE_CASE && !legacy && <Entry onOpened={onOpened} flash={flash} done={!needEntry} />}
            {LIVE_CASE && landed && opening && <Claim o={opening.o} />}
            {!LIVE_CASE && landed && <p className="text-center text-[12.5px]" style={{ color: "#C7D0DE" }}>{C.copy.doneDesc}</p>}
            <button onClick={() => setOdds(true)} className="mx-auto mt-1.5 flex h-11 items-center gap-1.5 px-3 text-[13.5px] font-semibold" style={{ color: "#fff" }}>
              Prizes, odds &amp; rules<Icon d={I.chev} size={14} />
            </button>
          </div>
          <Odds open={odds} onClose={() => setOdds(false)} />
        </div>
      )}
    </>
  );
}
