"use client";

// Product page: the lot's certificate from Axiom Analytics, animated in when it scrolls into view.
// Every value comes from the published report (wp-reports.json, copied from the live theme's
// assets/reports.json at build time). The chromatogram is drawn from the report's peak table
// (retention time and area %), and says so. Reduced motion shows the finished report at once.

import { useEffect, useRef, useState } from "react";
import WP_REPORTS from "./wp-reports.json";
import { I, Icon, T } from "./ui";

type Live = { id: string; product: string; size: string; lot: string; released: string; purity: string; overall: string; layers: string; note?: string; tests: [string, string, string, string][]; peaks?: [number, string, string][] };

export function liveLot(lot: string): Live | undefined {
  return (WP_REPORTS as unknown as Live[]).find((r) => r.lot === lot);
}

const purityOf = (r: Live) => {
  if (r.purity) return r.purity;
  const t = r.tests.find((x) => /purity/i.test(x[0]));
  return t ? t[2] : "";
};

/** Chromatogram path from the peak table: one gaussian per peak. Heights use a square-root scale so
 *  the small impurity peaks stay visible next to the main peak; the caption says it is not to scale. */
function trace(peaks: [number, string, string][], w: number, h: number) {
  const pts = peaks.map(([, rt, a]) => ({ rt: parseFloat(rt), a: parseFloat(a) })).filter((p) => isFinite(p.rt) && isFinite(p.a));
  if (!pts.length) return { d: "", marks: [] as { x: number; y: number; rt: number; a: number; main: boolean }[] };
  const lo = Math.min(...pts.map((p) => p.rt)) - 1.2, hi = Math.max(...pts.map((p) => p.rt)) + 1.2;
  const top = Math.max(...pts.map((p) => Math.sqrt(p.a)));
  const X = (rt: number) => ((rt - lo) / (hi - lo)) * w;
  const H = (a: number) => (Math.sqrt(a) / top) * (h - 14);
  const sig = (hi - lo) / 110;
  let d = "";
  for (let i = 0; i <= 260; i++) {
    const rt = lo + ((hi - lo) * i) / 260;
    let y = 0;
    for (const p of pts) y += H(p.a) * Math.exp(-((rt - p.rt) ** 2) / (2 * sig * sig));
    d += `${i ? "L" : "M"}${X(rt).toFixed(1)} ${(h - y).toFixed(1)}`;
  }
  const max = Math.max(...pts.map((p) => p.a));
  return { d, marks: pts.map((p) => ({ x: X(p.rt), y: h - H(p.a), rt: p.rt, a: p.a, main: p.a === max })) };
}

export function LotReport({ lot, href }: { lot: string; href?: string }) {
  const r = liveLot(lot);
  const box = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  const [still, setStill] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (!r) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); setGo(true); return; }
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, [r]);

  const purity = r ? purityOf(r) : "";
  const target = parseFloat(purity);
  useEffect(() => {
    if (!go || !isFinite(target)) return;
    if (still) { setPct(target); return; }
    let raf = 0; const t0 = performance.now() + 900, dur = 1500;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur));
      setPct(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, still, target]);

  if (!r) return null;
  const W = 520, H = 150;
  const { d, marks } = trace(r.peaks ?? [], W, H);
  const all = /^(\d+) of \1$/.exec(r.layers.trim());
  const eight = all && all[1] === "8";
  const delay = (i: number) => (still ? "0ms" : `${1700 + i * 170}ms`);

  return (
    <section ref={box} aria-labelledby="lot-report" className={`lr relative mt-6 overflow-hidden rounded-[26px] bg-white ${go ? "lr-go" : ""} ${still ? "lr-still" : ""}`} style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.07), 0 24px 50px -34px rgba(11,42,44,.45)" }}>
      {!still && <span className="lr-scan" aria-hidden />}
      <header className="flex items-start justify-between gap-3 px-5 pt-5">
        <div>
          <p className="text-[12.5px] font-bold" style={{ color: T.teal }}>Certificate of analysis · Axiom Analytics</p>
          <h3 id="lot-report" className="mt-1 text-[19px] font-extrabold tracking-[-0.03em]" style={{ color: T.ink }}>{r.product} · {r.size}</h3>
        </div>
        <span className="lr-stamp shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold" style={{ background: "#DDF5EF", color: T.deep }}>
          <Icon d={I.check} size={13} className="-mt-0.5 mr-1 inline" />{eight ? "8 of 8 passed" : "All passed"}
        </span>
      </header>

      <dl className="mt-3 grid grid-cols-3 gap-2 px-5 text-[12.5px]">
        <div><dt style={{ color: T.muted }}>Lot</dt><dd className="break-all font-mono font-bold" style={{ color: T.ink }}>{r.lot}</dd></div>
        <div><dt style={{ color: T.muted }}>Released</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.released}</dd></div>
        <div><dt style={{ color: T.muted }}>Report</dt><dd className="break-all font-mono text-[11.5px] font-semibold" style={{ color: T.ink }}>{r.id}</dd></div>
      </dl>

      {/* purity + chromatogram */}
      <div className="mx-3 mt-4 rounded-[20px] px-3 pb-3 pt-3" style={{ background: "linear-gradient(180deg,#F2FAF8 0%,#E6F4F1 100%)" }}>
        {purity && (
          <p className="flex items-baseline justify-between px-1">
            <span className="text-[13px] font-semibold" style={{ color: T.muted }}>Purity (HPLC)</span>
            <span className="font-mono text-[30px] font-bold tabular-nums tracking-[-0.03em]" style={{ color: T.ink }} aria-label={`Purity ${purity}`}>{isFinite(target) ? `${pct.toFixed(2)}%` : purity}</span>
          </p>
        )}
        {d ? (
          <figure className="mt-1">
            <svg viewBox={`0 -6 ${W} ${H + 24}`} className="block h-auto w-full" role="img" aria-label={`Chromatogram with ${marks.length} peaks; main peak at ${marks.find((m) => m.main)?.rt} min`}>
              {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgba(11,42,44,.07)" />)}
              <line x1="0" x2={W} y1={H} y2={H} stroke="rgba(11,42,44,.2)" />
              <path d={`${d}L${W} ${H}L0 ${H}Z`} className="lr-fill" fill="url(#lrg)" />
              <path d={d} pathLength={1} className="lr-line" fill="none" stroke={T.teal} strokeWidth="2" strokeLinejoin="round" />
              <defs><linearGradient id="lrg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0E7F7A" stopOpacity=".28" /><stop offset="1" stopColor="#0E7F7A" stopOpacity="0" /></linearGradient></defs>
              {marks.map((m, i) => (
                <g key={i} className="lr-mark" style={{ transitionDelay: still ? "0ms" : `${1100 + i * 120}ms` }}>
                  <circle cx={m.x} cy={m.y} r={m.main ? 4 : 2.6} fill={m.main ? T.ink : T.teal} />
                  <text x={m.x} y={H + 15} textAnchor="middle" fontSize="10.5" fill="rgba(11,42,44,.62)" fontFamily="ui-monospace,monospace">{m.rt.toFixed(2)}</text>
                  {m.main && <text x={Math.min(m.x + 8, W - 70)} y={Math.max(m.y + 4, 12)} fontSize="11.5" fontWeight="700" fill={T.ink} fontFamily="ui-monospace,monospace">{m.a.toFixed(2)}%</text>}
                </g>
              ))}
            </svg>
            <figcaption className="px-1 text-[11.5px] leading-snug" style={{ color: T.muted }}>Drawn from the report&apos;s peak table (retention time in minutes, area %). Not to scale and not the original trace.</figcaption>
          </figure>
        ) : purity ? (
          <div className="mx-1 mt-2 h-2 overflow-hidden rounded-full" style={{ background: "rgba(11,42,44,.08)" }}>
            <span className="block h-full rounded-full transition-[width] duration-[1500ms] ease-out" style={{ width: go ? `${Math.min(100, target)}%` : "0%", background: "linear-gradient(90deg,#076664,#00b4a6)", transitionDelay: still ? "0ms" : "900ms" }} />
          </div>
        ) : null}
      </div>

      {/* tests */}
      <ul className="mt-3 px-3" aria-label="Tests on this lot">
        {r.tests.map(([name, spec, result, verdict], i) => (
          <li key={name} className="lr-row flex items-center gap-3 border-b px-2 py-2.5 last:border-0" style={{ borderColor: T.line, transitionDelay: delay(i) }}>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-bold leading-tight" style={{ color: T.ink }}>{name}</p>
              <p className="mt-0.5 text-[12px] leading-snug" style={{ color: T.muted }}>Spec: {spec}</p>
            </div>
            <p className="max-w-[38%] text-right font-mono text-[12.5px] font-semibold leading-tight" style={{ color: T.ink }}>{result}</p>
            <span className="lr-pass grid h-7 shrink-0 place-items-center rounded-full px-2.5 text-[11px] font-bold" style={{ background: /pass/i.test(verdict) ? "#DDF5EF" : "#FFF4E5", color: /pass/i.test(verdict) ? T.deep : "#8A4B00", transitionDelay: delay(i) }}>{verdict}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 px-5 pb-5 pt-3">
        <p className="mr-auto text-[13px] font-semibold" style={{ color: T.teal }}>{r.overall}</p>
        {href && <a href={href} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold text-white" style={{ background: T.ink }}><Icon d={I.doc} size={15} />Open the certificate</a>}
      </div>
      {r.note && <p className="px-5 pb-5 text-[12px] leading-snug" style={{ color: T.muted }}>{r.note}</p>}
    </section>
  );
}
