"use client";

// "The certificate behind your vial": the signature lab scanning sequence, and the lab results library.
// Sequence: floating vial → scanner corners → 1.8 s laser sweep → lot highlight → a frosted sleeve
// slides out with the certificate → the chromatogram draws itself. Tap to replay.
// The certificate is a SAMPLE document and the chromatogram is illustrative (no numbers, no results).

import { useEffect, useMemo, useRef, useState } from "react";
import { LINKS, REPORTS, byCompound, type Report } from "./config";
import { productHref } from "./site";
import { Particles } from "./Particles";
import { I, Icon, Logo, T, VialImg, h2 } from "./ui";

const vialOf = (id: string) => { const c = byCompound(id); return c.variants[c.id === "ghk-cu" ? 1 : 0].image; };

/** Illustrative chromatogram: a smooth baseline with one main peak. Not data. */
const CHROMA = "M0 86 L40 86 Q52 85 58 80 Q62 76 66 84 L96 86 Q108 86 112 70 Q116 40 120 10 Q124 40 128 70 Q132 86 144 86 L176 86 Q182 82 186 78 Q190 82 196 86 L240 86";

export function ScanVisual({ id, run }: { id: string; run: number }) {
  const r = REPORTS.find((x) => x.id === id)!;
  return (
    <div key={`${id}-${run}`} className="scan relative mx-auto aspect-[1.18/1] w-full max-w-[620px]" data-run={run > 0 || undefined}>
      {/* vial + scanner */}
      <div className="absolute left-[4%] top-[8%] h-[84%] w-[36%]">
        <div className="scan-frame absolute inset-[-2%_-6%]">
          {["left-0 top-0 border-l-[3px] border-t-[3px] rounded-tl-xl", "right-0 top-0 border-r-[3px] border-t-[3px] rounded-tr-xl", "left-0 bottom-0 border-b-[3px] border-l-[3px] rounded-bl-xl", "right-0 bottom-0 border-b-[3px] border-r-[3px] rounded-br-xl"].map((c) => (
            <span key={c} className={`scan-corner absolute size-[18%] ${c}`} style={{ borderColor: T.teal }} />
          ))}
          <span className="scan-laser absolute inset-x-[-4%] h-[3px] rounded-full" />
        </div>
        <div className="v3-float relative flex h-full items-end justify-center" style={{ ["--amp" as string]: "6px", ["--dur" as string]: "5s", ["--delay" as string]: "0s" }}>
          <VialImg src={vialOf(id)} alt={`${r.compound} vial`} sizes="220px" eager className="h-auto w-full drop-shadow-[0_24px_20px_rgba(11,42,44,.28)]" />
        </div>
        <span className="scan-lot absolute left-1/2 top-[58%] -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums sm:text-[12px]" style={{ background: T.ink, color: T.aqua }}>LOT {r.lot}</span>
      </div>

      {/* frosted sleeve with the certificate */}
      <div className="scan-sleeve absolute right-[1%] top-[6%] h-[88%] w-[60%] overflow-hidden rounded-[22px] sm:rounded-[28px]" style={{ background: "linear-gradient(160deg,rgba(255,255,255,.75),rgba(214,240,236,.55))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.9), 0 30px 60px -30px rgba(11,42,44,.45)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <div className="scan-cert absolute inset-x-[7%] bottom-0 top-[7%] rounded-t-[14px] bg-white p-[6%] shadow-[0_-10px_30px_-18px_rgba(11,42,44,.4)]">
          <div className="flex items-center justify-between gap-2">
            <Logo className="h-[11px] w-auto sm:h-[14px]" />
            <span className="rounded-full px-2 py-0.5 text-[9px] font-bold sm:text-[10.5px]" style={{ background: "#FFF4E5", color: "#8A4B00" }}>Sample document</span>
          </div>
          <p className="mt-[6%] truncate text-[15px] font-extrabold tracking-[-0.03em] sm:text-[22px]" style={{ color: T.ink }}>{r.compound}</p>
          <dl className="mt-[3%] grid gap-1 text-[10px] sm:text-[12.5px]">
            {[["Lot", r.lot], ["Report date", r.tested], ["Tested by", r.lab]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-2 border-b border-dashed pb-1" style={{ borderColor: T.line }}><dt style={{ color: T.muted }}>{k}</dt><dd className="truncate text-right font-bold" style={{ color: k === "Lot" ? T.teal : T.ink }}>{v}</dd></div>
            ))}
          </dl>
          <svg viewBox="0 0 240 96" className="mt-[5%] w-full" aria-hidden>
            {[24, 48, 72].map((y) => <line key={y} x1="0" x2="240" y1={y} y2={y} stroke={T.ink} strokeOpacity=".06" />)}
            <path className="scan-chroma" d={CHROMA} fill="none" stroke={T.teal} strokeWidth="2" strokeLinejoin="round" pathLength={1} />
          </svg>
          <p className="mt-1 text-[8.5px] leading-snug sm:text-[10.5px]" style={{ color: T.muted }}>Illustrative trace. The PDF report for the lot is the record.</p>
        </div>
      </div>
    </div>
  );
}

/** Homepage section and lab page hero: compound picker + the scanning sequence. */
export function CertificateScan({ heading = true, id: forced, onPick }: { heading?: boolean; id?: string; onPick?: (id: string) => void }) {
  const [own, setOwn] = useState("bpc-157");
  const id = forced ?? own;
  const [run, setRun] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const pick = (v: string) => { setOwn(v); onPick?.(v); setRun((n) => n + 1); };
  const r = REPORTS.find((x) => x.id === id)!;
  return (
    <section id="certificates" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 sm:mt-28" aria-labelledby={heading ? "v3-coa" : undefined} aria-label={heading ? undefined : "Certificate scan"}>
      <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div>
          {heading && <h2 id="v3-coa" className={h2} style={{ color: T.ink }}>The certificate behind your vial</h2>}
          <p className="mt-3 max-w-[460px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: T.muted }}>Every lot is matched to its own lab report. Pick a compound to scan its current lot.</p>
          <label htmlFor="v3-scan-pick" className="mt-5 block text-[13px] font-bold" style={{ color: T.ink }}>Compound</label>
          <select id="v3-scan-pick" value={id} onChange={(e) => pick(e.target.value)} className="mt-1.5 h-12 w-full max-w-[360px] rounded-2xl border bg-white px-4 text-[15px] font-semibold" style={{ color: T.ink, borderColor: "rgba(11,42,44,.14)" }}>
            {REPORTS.map((x) => <option key={x.id} value={x.id}>{x.compound}</option>)}
          </select>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href={`${LINKS.labResults}?q=${encodeURIComponent(r.lot)}#library`} className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[14.5px] font-bold text-white" style={{ background: T.ink }}><Icon d={I.doc} size={16} />View report</a>
            <button onClick={() => setRun((n) => n + 1)} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-bold shadow-sm" style={{ color: T.ink }}>Replay scan</button>
          </div>
          <p className="mt-4 text-[12.5px]" style={{ color: T.muted }}>The certificate shown is a sample layout. {r.pdf ? "" : "This lot's PDF is pending publication."}</p>
        </div>
        <div ref={box} className="relative overflow-hidden rounded-[30px] px-3 py-6 sm:px-8 sm:py-10" style={{ background: "radial-gradient(70% 70% at 30% 60%, #CFEDE7 0%, transparent 70%), linear-gradient(180deg,#F4FBFA 0%,#E2F2EF 100%)", boxShadow: "inset 0 0 0 1px rgba(11,42,44,.05)" }}>
          <Particles />
          <button onClick={() => setRun((n) => n + 1)} aria-label={`Replay the scan of ${r.compound}`} className="relative block w-full cursor-pointer">
            {seen ? <ScanVisual id={id} run={run} /> : <div className="aspect-[1.18/1]" />}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ library */

export function Library() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [scan, setScan] = useState("bpc-157");
  useEffect(() => {
    const p = new URLSearchParams(location.search).get("q");
    if (p) { setQ(p); const hit = REPORTS.find((r) => r.lot.toLowerCase() === p.toLowerCase()); if (hit) { setOpen(hit.id); setScan(hit.id); } }
  }, []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return REPORTS.filter((r) => !s || r.compound.toLowerCase().includes(s) || r.lot.toLowerCase().includes(s));
  }, [q]);
  return (
    <>
      <CertificateScan heading={false} id={scan} onPick={setScan} />
      <section id="library" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4" aria-labelledby="v3-lib">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="v3-lib" className={h2} style={{ color: T.ink }}>Report library</h2>
            <p className="mt-2 text-[15px]" style={{ color: T.muted }}>{REPORTS.length} compounds, one current lot each.</p>
          </div>
          <div className="relative w-full sm:max-w-[380px]">
            <label htmlFor="v3-lib-q" className="sr-only">Search by compound or lot number</label>
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={18} /></span>
            <input id="v3-lib-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Compound or lot number" className="h-13 w-full rounded-full bg-white py-3.5 pl-12 pr-5 text-[16px] shadow-sm outline-none ring-1 ring-[rgba(11,42,44,.08)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
          </div>
        </div>
        <p className="mt-4 text-[13px]" aria-live="polite" style={{ color: T.muted }}>{list.length} {list.length === 1 ? "report" : "reports"}{q.trim() ? ` for “${q.trim()}”` : ""}</p>
        {list.length ? (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {list.map((r) => <ReportCard key={r.id} r={r} open={open === r.id} toggle={() => setOpen(open === r.id ? null : r.id)} onScan={() => { setScan(r.id); document.getElementById("certificates")?.scrollIntoView({ behavior: "smooth" }); }} />)}
          </ul>
        ) : (
          <div className="mt-3 rounded-[24px] bg-white p-8 text-center">
            <p className="text-[18px] font-extrabold" style={{ color: T.ink }}>No report matches “{q}”</p>
            <p className="mt-2 text-[14.5px]" style={{ color: T.muted }}>Check the lot number printed on your vial label, or search by compound name.</p>
            <button onClick={() => setQ("")} className="mt-5 h-11 rounded-full px-6 text-[14px] font-bold text-white" style={{ background: T.ink }}>Show all reports</button>
          </div>
        )}
      </section>
    </>
  );
}

function ReportCard({ r, open, toggle, onScan }: { r: Report; open: boolean; toggle: () => void; onScan: () => void }) {
  return (
    <li className="rounded-[22px] bg-white transition-shadow" style={{ boxShadow: open ? "0 18px 40px -26px rgba(11,42,44,.45), inset 0 0 0 1px rgba(14,127,122,.2)" : "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
      <button onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-3.5 p-3 pr-4 text-left">
        <span className="grid h-16 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl" style={{ background: "linear-gradient(180deg,#EAF6F4,#CCE9E3)" }}>
          <VialImg src={vialOf(r.id)} alt="" sizes="40px" className="h-[54px] w-auto" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-bold" style={{ color: T.ink }}>{r.compound}</span>
          <span className="mt-0.5 block text-[13px] tabular-nums" style={{ color: T.muted }}>Lot <b style={{ color: T.teal }}>{r.lot}</b> · {r.tested}</span>
        </span>
        <span className="hidden shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold min-[400px]:inline" style={r.pdf ? { background: "#DDF5EF", color: T.teal } : { background: "#FFF4E5", color: "#8A4B00" }}>{r.pdf ? "PDF available" : "Report pending"}</span>
        <Icon d={I.chev} size={16} className={`shrink-0 opacity-50 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      <div className="grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden" inert={!open}>
          <div className="border-t px-4 pb-4 pt-3" style={{ borderColor: T.line }}>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13.5px]">
              <div><dt style={{ color: T.muted }}>Tested by</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.lab}</dd></div>
              <div><dt style={{ color: T.muted }}>Strengths</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.strengths.join(", ")}</dd></div>
            </dl>
            {r.note && <p className="mt-3 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold" style={{ background: T.mist, color: T.teal }}>{r.note}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={onScan} className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold text-white" style={{ background: T.ink }}><Icon d={I.doc} size={15} />View report</button>
              {r.pdf
                ? <a href={r.pdf} target="_blank" rel="noopener" className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[13.5px] font-bold ring-1 ring-[rgba(11,42,44,.12)]" style={{ color: T.ink }}>{r.pdf.endsWith(".pdf") ? "Download PDF" : "View certificate"}</a>
                : <span className="inline-flex h-11 items-center rounded-full px-5 text-[13.5px] font-semibold" style={{ background: T.mist, color: T.muted }}>PDF pending publication</span>}
              <a href={productHref(r.id)} className="inline-flex h-11 items-center px-2 text-[13.5px] font-semibold underline underline-offset-4" style={{ color: T.teal }}>View product</a>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
