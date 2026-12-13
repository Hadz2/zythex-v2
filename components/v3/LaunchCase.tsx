"use client";

// Launch Case: the approved handoff demo (assets/case/START-HERE.md) ported to React.
// One continuous back-and-forth swipe charges the case: distance accumulates along the pointer path,
// reversals included; jitter, taps and extra fingers are ignored, lifting the finger keeps progress,
// and pointerup never counts. Latches release at 32% and 68%, the case trembles under the finger and
// settles when motion stops, the lid turns on its rear hinge to 99° and settles at 96° over 1.05 s,
// then the card rises from the slot (760 ms) and bobs on a 3 s cycle. Sound is off by default.
// The reward is fictional: nothing is issued, claimed or redeemed.

import { useCallback, useEffect, useRef, useState } from "react";
import { LAUNCH_CASE as C } from "./case.config";
import { FLOW } from "./config";
import { markInvited, isVerified, overlayOpen, wasInvited } from "./gate";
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

function useTone() {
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

function RewardCard() {
  return (
    <div className="lc-card" aria-hidden>
      {C.card.art ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={C.card.art} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,.10) 0 1px, rgba(0,0,0,0) 1px 3px), linear-gradient(128deg, #F6F8F8 0%, #CBD2D2 34%, #EEF2F2 55%, #B7C0C0 82%, #E3E8E8 100%)" }} />
          <svg className="absolute inset-y-0 right-0 h-full w-[48%]" viewBox="0 0 100 130" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lc-holo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8FF3E6" /><stop offset=".35" stopColor="#B9A8FF" /><stop offset=".6" stopColor="#FFC6E6" /><stop offset="1" stopColor="#5FD7C9" />
              </linearGradient>
            </defs>
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${18 + i * 9} -5 C ${-10 + i * 9} 40, ${60 + i * 6} 70, ${20 + i * 9} 135`} fill="none" stroke="url(#lc-holo)" strokeWidth={1.6} opacity={0.85 - i * 0.05} />
            ))}
          </svg>
        </>
      )}
      <div className="absolute inset-0 rounded-[inherit]" style={{ boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.75), inset 0 -8px 18px rgba(0,0,0,.08)" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/c5v/logo/zythex-teal.svg" alt="" className="absolute left-[8%] top-[11%] w-[34%]" />
      <p className="absolute bottom-[14%] left-[8%] font-extrabold leading-none" style={{ color: T.deep }}>
        <span className="block text-[26cqw] tracking-[-0.05em]">{C.card.value}</span>
        <span className="mt-[3cqw] block text-[7.5cqw] font-semibold tracking-[-0.01em]" style={{ color: "#355a5a" }}>{C.card.label}</span>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ the case stage */

function CaseStage({ onState, sound, onLater }: { onState: (n: number, done: boolean) => void; sound: boolean; onLater?: () => void }) {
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
  on.current = sound;

  useEffect(() => { onState(n, done); }, [n, done, onState]);

  useEffect(() => {
    const W = wrap.current!, S = stage.current!, A = art.current!, M = model.current!, O = outer.current!, L = inner.current!;
    const edge = edgeRef.current!.getContext("2d")!, ctx = fx.current!.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = M.offsetWidth, angle = 0;
    let n = 0, id: number | null = null, last: { x: number; y: number; t: number; first?: boolean } = { x: 0, y: 0, t: 0 };
    let charge = 0, target = 1, impulse = 0, kick = 0, beat = 0, raf = 0, finished = false, alive = true;
    let path: { x: number; y: number; t: number; first?: boolean }[] = [], dust: { x: number; y: number; vx: number; vy: number; t: number; life: number }[] = [];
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
      fx.current!.width = box.width * sc; fx.current!.height = box.height * sc; ctx.setTransform(sc, 0, 0, sc, 0, 0);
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
      dust = dust.filter((p) => now - p.t < p.life);
      for (const p of dust) {
        const dt = Math.max(0, now - p.t) / 1000, x = p.x + p.vx * dt, y = p.y + p.vy * dt + 70 * dt * dt;
        ctx.globalAlpha = 1 - (dt * 1000) / p.life; ctx.fillStyle = "#97ffed"; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
      if (path.length || dust.length) run();
    }
    const point = (e: PointerEvent, first = false) => {
      const p = { x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now(), first };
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
    api.current.replay = () => { id = null; lid(0); n = 0; charge = 0; finished = false; path = []; dust = []; progress(); paint(); setDone(false); };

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
                <div className="lc-bob"><div className="lc-place"><RewardCard /></div></div>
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
        {done
          ? <button onClick={() => api.current.replay()} className="h-12 rounded-full px-7 text-[15px] font-bold text-white" style={{ background: T.ink }}>Replay case</button>
          : <button onClick={() => api.current.skip()} disabled={n === 3} className="h-11 px-3 text-[14px] font-semibold underline underline-offset-4" style={{ color: T.ink }}>Skip animation</button>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ dialog + entry button */

export function LaunchCase({ floating = true, invite = false }: { floating?: boolean; invite?: boolean }) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [sound, setSound] = useState(false);
  const [state, setState] = useState({ n: 0, done: false });
  const [blocked, setBlocked] = useState(false);
  const [nearFaq, setNearFaq] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onState = useCallback((n: number, done: boolean) => setState({ n, done }), []);

  // close = minimise: the dialog shrinks into the floating button, which then pulses once
  const close = useCallback(() => {
    if (!floating || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(false); return; }
    setLeaving(true);
    setTimeout(() => { setOpen(false); setLeaving(false); setPulse(true); setTimeout(() => setPulse(false), 1400); }, 320);
  }, [floating]);

  // entrance sequence: verification → hero → invitation after FLOW.inviteDelayMs, once per session.
  // If another overlay is open at that moment, the invitation waits until it closes (overlays never stack).
  useEffect(() => {
    if (!invite || !isVerified() || wasInvited()) return;
    let t: ReturnType<typeof setTimeout>;
    const tryOpen = () => {
      if (overlayOpen()) { t = setTimeout(tryOpen, 1000); return; }
      markInvited(); opener.current = null; setOpen(true);
    };
    t = setTimeout(tryOpen, FLOW.inviteDelayMs);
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
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = "hidden";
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
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); html.style.overflow = prev; opener.current?.focus?.(); };
  }, [open, close]);

  return (
    <>
      {floating && <button
        onClick={(e) => { opener.current = e.currentTarget; setOpen(true); }}
        aria-label="Open the Launch Case preview"
        tabIndex={blocked || open || nearFaq ? -1 : 0}
        aria-hidden={blocked || open || nearFaq || undefined}
        className={`fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-[80] flex h-12 items-center gap-2 rounded-full pl-2 pr-4 text-[13.5px] font-bold text-white shadow-[0_16px_40px_-14px_rgba(11,42,44,.6)] transition-[opacity,transform] duration-300 sm:right-6 ${blocked || open || nearFaq ? "pointer-events-none translate-y-3 opacity-0" : ""} ${pulse ? "lc-pulse" : ""}`}
        style={{ background: T.ink }}
      >
        <span className="grid size-8 place-items-center rounded-full" style={{ background: T.aqua, color: T.deep }}><Icon d={I.case} size={16} /></span>
        Launch Case
      </button>}

      {open && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6">
          <div className={`lc-backdrop absolute inset-0 transition-opacity duration-300 ${leaving ? "opacity-0" : ""}`} onClick={close} />
          <div ref={dialog} data-leaving={leaving || undefined} role="dialog" aria-modal="true" aria-labelledby="lc-title" aria-describedby="lc-desc" className="lc-dialog relative max-h-[100dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-t-[30px] px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 sm:rounded-[32px] sm:px-6">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[.14em]" style={{ color: "#036c68" }}><Icon d={I.case} size={16} />{state.done ? C.copy.doneTag : C.tag}</p>
              <div className="flex gap-1.5">
                <button onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? "Sound on" : "Sound off"} className="grid size-11 place-items-center rounded-full bg-white/80" style={{ color: T.ink }}><Icon d={sound ? I.sound : I.mute} size={18} /></button>
                <button data-autofocus onClick={close} aria-label={floating ? "Minimise to the Launch Case button" : "Close"} className="grid size-11 place-items-center rounded-full bg-white/80" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
              </div>
            </div>
            <h2 id="lc-title" className="mt-2 text-center text-[clamp(30px,9vw,46px)] font-extrabold leading-[1.02] tracking-[-0.055em]" style={{ color: T.ink }}>
              {state.done ? <>{C.card.value} <span style={{ color: T.teal }}>{C.card.label.toLowerCase()}.</span></> : <>{C.copy.title[0]} <span style={{ color: T.teal }}>{C.copy.title[1]}</span></>}
            </h2>
            <p id="lc-desc" aria-live="polite" className="mx-auto mt-2 max-w-[330px] text-center text-[14.5px] leading-snug" style={{ color: T.muted }}>{state.done ? C.copy.doneDesc : C.copy.desc}</p>
            <CaseStage onState={onState} sound={sound} onLater={floating ? close : undefined} />
          </div>
        </div>
      )}
    </>
  );
}
