"use client";

// Lab reports, straight to the source.
// - CertificatePanel (homepage #certificates): the featured lot (CJC-1295 w/ DAC), verified against the catalog,
//   with one 3.4 s scan that reveals the published values in order; "Replay certificate reveal" runs it again.
// - ReportLibrary (/lab-results/): every published report in one list, searchable by product, lot or
//   report ID. Each "View report" opens the exact lab-hosted certificate.
// No sample documents, no illustrative traces, no counting, no loops.

import { useEffect, useMemo, useRef, useState } from "react";
import { LINKS, byCompound } from "./config";
import { LAB_NAME, RECORDS, compoundOf, pdfUrl, sameBatch, labUrl, layersOf, nameOf, purityOfRec, reportFor, searchRecords, type Rec } from "./reports";
import { I, Icon, T, VialImg } from "./ui";

const FEATURED = "cjc-dac";
const ext = { target: "_blank", rel: "noopener" } as const;

/* ------------------------------------------------------------------ homepage */

/** The featured lot's report, accepted only when product, lot, strength and report all agree
 *  (the DAC variant, the catalog's current lot, the vial's strength). Otherwise nothing is shown as matched. */
function featured() {
  const c = byCompound(FEATURED);
  const v = c.variants[0];
  const r = reportFor(c.id, v.strength);
  const ok = !!r && r.lot === c.lot.code && /\bDAC\b/i.test(r.product) && !/no\s*DAC/i.test(r.product) && !/no\s*dac/i.test(r.sku ?? "") && sameSize(r.size, v.strength);
  return { c, v, r: ok ? r : undefined };
}
const sameSize = (a: string, b: string) => a.replace(/\s+/g, "").toLowerCase() === b.replace(/\s+/g, "").toLowerCase();

/** Scan length and reveal steps (share of the pass): name and strength, lot, purity, tests, release and report ID. */
const SCAN_MS = 3400;
const START_MS = 350;

export function CertificatePanel() {
  const { c, v, r } = featured();
  const box = useRef<HTMLDivElement>(null);
  // "static": everything shown (no JS yet, reduced motion, failed animation); "idle": waiting to be seen;
  // "run": the one pass; "done": finished, values stay. Only "Replay certificate reveal" starts another pass.
  const [stage, setStage] = useState<"static" | "idle" | "run" | "done">("static");
  const [pass, setPass] = useState(0);
  const timer = useRef(0);
  const start = () => {
    clearTimeout(timer.current);
    setPass((n) => n + 1);
    setStage("run");
    timer.current = window.setTimeout(() => setStage("done"), START_MS + SCAN_MS + 500);
  };
  useEffect(() => {
    const el = box.current;
    if (!el || !r || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStage("idle");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { threshold: 0.45 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const layers = r && layersOf(r);
  const purity = r ? purityOfRec(r) : "";
  // [label, value, reveal step 0-4]
  const facts: [string, string, number][] = r ? [
    ["Product", nameOf(r), 0], ["Tested strength", r.size, 0],
    ["Lot", r.lot, 1], ["Tests completed", layers ? `${layers.done} of ${layers.total}` : "Not listed", 3],
    ...(purity ? [["Purity", purity, 2] as [string, string, number]] : []),
    ["Released", r.released || "Not listed", 4],
  ] : [];

  return (
    <section id="certificates" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-labelledby="v3-coa">
      <div ref={box} className="relative overflow-hidden rounded-[32px] px-5 py-8 sm:rounded-[36px] sm:px-10 sm:py-12 lg:px-14" style={{ background: "radial-gradient(80% 70% at 88% 18%, #17428F 0%, rgba(23,66,143,0) 64%), radial-gradient(60% 60% at 0% 100%, #0E2552 0%, rgba(14,37,82,0) 70%), linear-gradient(160deg, #0B1630 0%, #070D18 60%)", boxShadow: "0 30px 70px -40px rgba(7,13,24,.6)" }}>
        <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_.85fr] lg:gap-14">
          <div>
            <h2 id="v3-coa" className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance text-white sm:text-[44px]">The certificate behind your vial</h2>
            <p className="mt-3 max-w-[480px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: "#D9E8FC" }}>
              {r ? `The current ${c.name} lot is matched to its report from ${LAB_NAME}.` : `Every lot is matched to its own report from ${LAB_NAME}.`}
            </p>
            {r ? (
              <dl key={pass} data-s={stage} className="zc mt-6 grid max-w-[540px] grid-cols-2 gap-x-5 gap-y-3.5 rounded-[22px] p-5 text-[13.5px] sm:p-6" style={{ background: "rgba(255,255,255,.97)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6), 0 20px 44px -28px rgba(0,0,0,.6)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
                {facts.map(([k, val, step]) => (
                  <div key={k} className="min-w-0"><dt style={{ color: "#687386" }}>{k}</dt><dd className="zc-v font-bold tabular-nums [overflow-wrap:anywhere]" style={{ color: "#0A0A0A", ["--k" as string]: step }}>{val}</dd></div>
                ))}
                <div className="col-span-2 min-w-0"><dt style={{ color: "#687386" }}>Report ID</dt><dd className="zc-v break-all font-mono text-[13px] font-semibold" style={{ color: "#2357B5", ["--k" as string]: 4 }}>{r.id}</dd></div>
              </dl>
            ) : (
              <p className="mt-6 max-w-[480px] rounded-[18px] p-4 text-[14px]" style={{ color: "#D9E8FC", background: "rgba(255,255,255,.06)" }}>The current {c.name} lot&apos;s report is not matched yet, so it isn&apos;t shown here. Every published report is in Lab Results.</p>
            )}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {r && (
                <a href={labUrl(r.id)} {...ext} className="zb inline-flex h-12 items-center gap-2 rounded-full px-6 text-[14.5px] font-bold" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,.28)" }}>
                  <Icon d={I.doc} size={16} />View report<span className="sr-only"> (opens the lab&apos;s certificate in a new tab)</span>
                </a>
              )}
              <a href={LINKS.labResults} className="inline-flex h-12 items-center rounded-full border border-white bg-white px-6 text-[14.5px] font-bold transition-colors hover:bg-[#F0F5FC]" style={{ color: "#000" }}>All lab results</a>
            </div>
          </div>
          {/* the vial: fades in, one Arctic line passes from above the cap to the base, then it keeps floating */}
          <div className="relative mx-auto flex h-[250px] w-full max-w-[380px] items-end lg:max-w-[440px] justify-center sm:h-[360px] lg:h-[440px]">
            <span aria-hidden className="absolute inset-x-[10%] bottom-[8%] h-[72%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(120,171,237,.24), transparent)" }} />
            <span aria-hidden className="absolute bottom-[3%] h-4 w-[38%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.5), transparent)" }} />
            {r ? (
              <button key={pass} type="button" onClick={start} data-s={stage} aria-label="Replay certificate reveal"
                className="zc-vial group relative w-[40%] rounded-[18px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#78ABED] lg:w-[46%]">
                <span className="v3-float block" style={{ ["--amp" as string]: "6px", ["--dur" as string]: "6s", ["--delay" as string]: "0s" }}>
                  <span className="zc-img relative block">
                    <VialImg src={v.image} alt={`${c.name} ${v.strength} vial`} sizes="200px" className="h-auto w-full drop-shadow-[0_24px_22px_rgba(0,0,0,.45)]" />
                    {/* restrained reflection on glass and aluminium, masked to the vial's own outline */}
                    <span aria-hidden className="zc-glow absolute inset-0" style={{ WebkitMaskImage: `url(${v.image}-sm.webp)`, maskImage: `url(${v.image}-sm.webp)` }} />
                    <span aria-hidden className="zc-beam" />
                  </span>
                </span>
              </button>
            ) : (
              <div className="relative w-[40%] lg:w-[46%]"><VialImg src={v.image} alt={`${c.name} ${v.strength} vial`} sizes="200px" className="h-auto w-full drop-shadow-[0_24px_22px_rgba(0,0,0,.45)]" /></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ /lab-results/ */

export function ReportLibrary() {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  // ?q=BPC0005#library deep links: read once, then keep the URL in step so Back restores the search
  useEffect(() => { const p = new URLSearchParams(location.search).get("q"); if (p) setQ(p); }, []);
  const update = (v: string) => {
    setQ(v);
    const u = new URL(location.href);
    if (v.trim()) u.searchParams.set("q", v.trim()); else u.searchParams.delete("q");
    history.replaceState(history.state, "", u);
  };
  const [cat, setCat] = useState<"all" | "peptide" | "supply">("all");
  const list = useMemo(() => searchRecords(q).filter((r) => cat === "all" || kindOf(r) === cat), [q, cat]);
  const clear = () => { update(""); setCat("all"); input.current?.focus(); };

  return (
    <section id="library" className="mx-auto mt-8 max-w-[1320px] scroll-mt-24 px-4 sm:mt-12" aria-labelledby="v3-lib">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 id="v3-lib" className="text-[38px] font-extrabold leading-none tracking-[-0.045em] sm:text-[56px]" style={{ color: T.ink }}>Lab results</h1>
          <p className="mt-3 text-[15.5px]" style={{ color: T.muted }}>Match the lot number on your vial to its original lab certificate.</p>
        </div>
        <div className="relative w-full md:max-w-[400px]">
          <label htmlFor="v3-lib-q" className="sr-only">Search by product, lot number or report ID</label>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={18} /></span>
          <input ref={input} id="v3-lib-q" type="search" value={q} onChange={(e) => update(e.target.value)} placeholder="Search by product or lot number" autoComplete="off"
            className="h-[52px] w-full rounded-full bg-white pl-12 pr-5 text-[16px] shadow-[0_8px_24px_-18px_rgba(7,13,24,.5)] outline-none ring-1 ring-[rgba(7,13,24,.1)] focus:ring-2 focus:ring-[#2357B5]" style={{ color: T.ink }} />
        </div>
      </div>

      <div role="group" aria-label="Filter reports by category" className="mt-5 flex flex-wrap gap-2">
        {([["all", "All reports"], ["peptide", "Peptides"], ["supply", "Lab supplies"]] as const).map(([id, t]) => (
          <button key={id} type="button" aria-pressed={cat === id} onClick={() => setCat(id)} className="h-11 rounded-full border px-4 text-[14px] font-semibold transition-colors"
            style={cat === id ? { background: "#000", color: "#fff", borderColor: "#000" } : { background: "#fff", color: T.ink, borderColor: T.line }}>{t}</button>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-[13px]">
        <p className="font-bold" aria-live="polite" style={{ color: T.teal }}>{list.length} {list.length === 1 ? "report" : "reports"}{q.trim() ? ` for “${q.trim()}”` : ""}{cat !== "all" ? ` in ${cat === "peptide" ? "peptides" : "lab supplies"}` : ""}</p>
        <p style={{ color: T.muted }}>Tested by {LAB_NAME}</p>
      </div>

      {list.length ? (
        <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => <ReportCard key={r.id} r={r} />)}
        </ul>
      ) : (
        <div className="mt-3 rounded-[24px] bg-white p-8 text-center shadow-[0_14px_36px_-26px_rgba(7,13,24,.45)]">
          <p className="text-[18px] font-extrabold" style={{ color: T.ink }}>{RECORDS.length ? (q.trim() ? `No report matches “${q.trim()}”` : "No reports in this category") : "No reports are published yet"}</p>
          {RECORDS.length > 0 && <>
            <p className="mt-2 text-[14.5px]" style={{ color: T.muted }}>Check the lot number printed on your vial label, or search by product name or report ID.</p>
            <button onClick={clear} className="zb mt-5 h-11 rounded-full px-6 text-[14px] font-bold">Show all reports</button>
          </>}
        </div>
      )}
    </section>
  );
}

/** Peptide or lab supply, from the storefront compound the lot belongs to (older lots: from the record's name). */
const kindOf = (r: Rec): "peptide" | "supply" => compoundOf(r)?.kind ?? (/water|h2o|bac/i.test(r.product) ? "supply" : "peptide");

function ReportCard({ r }: { r: Rec }) {
  const layers = layersOf(r);
  const only = sameBatch(r);
  const purity = purityOfRec(r);
  return (
    <li className="flex flex-col rounded-[22px] bg-white p-4 sm:p-5" style={{ boxShadow: "0 14px 36px -28px rgba(7,13,24,.5), inset 0 0 0 1px #DFE6EF" }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[18px] font-extrabold leading-tight tracking-[-0.02em]" style={{ color: T.ink }}>{nameOf(r)}</h2>
          <p className="mt-1 text-[13px] tabular-nums" style={{ color: T.muted }}><span className="whitespace-nowrap">{r.size}</span> · Lot <span className="break-all font-mono">{r.lot}</span></p>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums" style={{ background: "#EFF5FD", color: "#17428F" }}>{layers ? `${layers.done}/${layers.total} tests` : "Tests not listed"}</span>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-[14px] p-3 text-[12px]" style={{ background: "#F6F9FE" }}>
        <div><dt style={{ color: "#687386" }}>Purity</dt><dd className="font-bold tabular-nums" style={{ color: purity ? T.ink : "#687386" }}>{purity || "Not listed"}</dd></div>
        <div><dt style={{ color: "#687386" }}>Tested</dt><dd className="font-semibold" style={{ color: r.released ? T.ink : "#687386" }}>{r.released || "Not listed"}</dd></div>
        <div className="min-w-0"><dt style={{ color: "#687386" }}>Lab</dt><dd className="truncate font-semibold" style={{ color: T.ink }} title={LAB_NAME}>{LAB_NAME}</dd></div>
      </dl>
      {only && <p className="mt-2 text-[12.5px] font-semibold" style={{ color: T.teal }}>{only}</p>}
      <div className="mt-4 flex flex-1 items-end">
        <div className="w-full border-t pt-3" style={{ borderColor: T.line }}>
          <p className="break-all font-mono text-[12px]" style={{ color: T.muted }}>{r.id}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <a href={labUrl(r.id)} {...ext} className="zb inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold" aria-label={`View report ${r.id} for ${nameOf(r)}, lot ${r.lot}, opens the lab's certificate`}>
              View report<Icon d={I.doc} size={15} />
            </a>
            <a href={pdfUrl(r.id)} {...ext} className="zb2 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold" aria-label={`Download the PDF of report ${r.id}`}>Download PDF</a>
          </div>
        </div>
      </div>
    </li>
  );
}
