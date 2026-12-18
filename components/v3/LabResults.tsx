"use client";

// Lab reports, straight to the source.
// - CertificatePanel (homepage #certificates): one short vial reveal next to the featured lot's real
//   summary. Every value comes from the published record; the buttons are there from the first frame.
// - ReportLibrary (/lab-results/): every published report in one list, searchable by product, lot or
//   report ID. Each "View report" opens the exact lab-hosted certificate.
// No sample documents, no illustrative traces, no selectors, no replay.

import { useEffect, useMemo, useRef, useState } from "react";
import { LINKS, byCompound } from "./config";
import { LAB_NAME, RECORDS, coversOnly, labUrl, layersOf, nameOf, purityOfRec, reportFor, searchRecords, type Rec } from "./reports";
import { I, Icon, T, VialImg } from "./ui";

const FEATURED = "bpc-157";
const ext = { target: "_blank", rel: "noopener" } as const;

/* ------------------------------------------------------------------ homepage */

export function CertificatePanel() {
  const c = byCompound(FEATURED);
  const v = c.variants[0];
  const r = reportFor(c.id, v.strength);
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const layers = r && layersOf(r);
  const purity = r ? purityOfRec(r) : "";
  const facts: [string, string][] = r ? [
    ["Product", nameOf(r)], ["Tested strength", r.size], ["Lot", r.lot],
    ["Tests completed", layers ? `${layers.done} of ${layers.total}` : "Not listed"],
    ...(purity ? [["Purity", purity] as [string, string]] : []),
    ["Released", r.released || "Not listed"],
  ] : [];

  return (
    <section id="certificates" className="mx-auto mt-16 max-w-[1320px] scroll-mt-24 px-4 sm:mt-24" aria-labelledby="v3-coa">
      <div ref={box} className="relative overflow-hidden rounded-[32px] px-5 py-8 sm:rounded-[36px] sm:px-10 sm:py-12 lg:px-14" style={{ background: "radial-gradient(90% 80% at 100% 0%, #105C59 0%, rgba(16,92,89,0) 62%), #0B2A2C", boxShadow: "0 30px 70px -40px rgba(11,42,44,.6)" }}>
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
          <div>
            <h2 id="v3-coa" className="text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance text-white sm:text-[44px]">The certificate behind your vial</h2>
            <p className="mt-3 max-w-[480px] text-[15.5px] leading-relaxed sm:text-[16.5px]" style={{ color: "#CFEBE7" }}>
              Every lot is matched to its own report from {LAB_NAME}.{r ? ` This is the current ${nameOf(r)} lot.` : ""}
            </p>
            {r ? (
              <dl className="mt-6 grid max-w-[520px] grid-cols-2 gap-x-5 gap-y-3 rounded-[22px] p-5 text-[13.5px] sm:grid-cols-3" style={{ background: "rgba(255,255,255,.06)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.1)" }}>
                {facts.map(([k, val]) => (
                  <div key={k}><dt style={{ color: "#A9D3CD" }}>{k}</dt><dd className="font-bold tabular-nums text-white">{val}</dd></div>
                ))}
                <div className="col-span-2 sm:col-span-3"><dt style={{ color: "#A9D3CD" }}>Report ID</dt><dd className="break-all font-mono text-[13px] font-semibold text-white">{r.id}</dd></div>
              </dl>
            ) : (
              <p className="mt-6 text-[14px]" style={{ color: "#CFEBE7" }}>This lot&apos;s report is listed in Lab Results.</p>
            )}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {r && (
                <a href={labUrl(r.id)} {...ext} className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[14.5px] font-bold transition-transform active:scale-[.97]" style={{ background: T.aqua, color: T.ink }}>
                  <Icon d={I.doc} size={16} />View report<span className="sr-only"> (opens the lab&apos;s certificate in a new tab)</span>
                </a>
              )}
              <a href={LINKS.labResults} className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[14.5px] font-bold transition-transform active:scale-[.97]" style={{ color: T.ink }}>All lab results</a>
            </div>
          </div>
          {/* one short reveal of the actual vial; the facts and links beside it never wait for it */}
          <div className="relative mx-auto flex h-[240px] w-full max-w-[360px] items-end justify-center sm:h-[340px]" aria-hidden>
            <span className="absolute inset-x-[12%] bottom-[6%] h-[70%] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(143,240,221,.22), transparent)" }} />
            <span className="absolute bottom-[3%] h-4 w-[38%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(0,0,0,.45), transparent)" }} />
            <div className={`zx-reveal relative w-[40%] ${seen ? "in" : ""}`}>
              <VialImg src={v.image} alt="" sizes="180px" className="h-auto w-full drop-shadow-[0_24px_22px_rgba(0,0,0,.4)]" />
            </div>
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
  const list = useMemo(() => searchRecords(q), [q]);
  const clear = () => { update(""); input.current?.focus(); };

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
            className="h-[52px] w-full rounded-full bg-white pl-12 pr-5 text-[16px] shadow-[0_8px_24px_-18px_rgba(11,42,44,.5)] outline-none ring-1 ring-[rgba(11,42,44,.1)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 text-[13px]">
        <p className="font-bold" aria-live="polite" style={{ color: T.teal }}>{list.length} {list.length === 1 ? "report" : "reports"}{q.trim() ? ` for “${q.trim()}”` : ""}</p>
        <p style={{ color: T.muted }}>Tested by {LAB_NAME}</p>
      </div>

      {list.length ? (
        <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => <ReportCard key={r.id} r={r} />)}
        </ul>
      ) : (
        <div className="mt-3 rounded-[24px] bg-white p-8 text-center shadow-[0_14px_36px_-26px_rgba(11,42,44,.45)]">
          <p className="text-[18px] font-extrabold" style={{ color: T.ink }}>{RECORDS.length ? `No report matches “${q.trim()}”` : "No reports are published yet"}</p>
          {RECORDS.length > 0 && <>
            <p className="mt-2 text-[14.5px]" style={{ color: T.muted }}>Check the lot number printed on your vial label, or search by product name or report ID.</p>
            <button onClick={clear} className="zb mt-5 h-11 rounded-full px-6 text-[14px] font-bold">Show all reports</button>
          </>}
        </div>
      )}
    </section>
  );
}

function ReportCard({ r }: { r: Rec }) {
  const layers = layersOf(r);
  const only = coversOnly(r);
  return (
    <li className="flex flex-col rounded-[22px] bg-white p-4 sm:p-5" style={{ boxShadow: "0 14px 36px -28px rgba(11,42,44,.5), inset 0 0 0 1px rgba(11,42,44,.06)" }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[18px] font-extrabold leading-tight tracking-[-0.02em]" style={{ color: T.ink }}>{nameOf(r)}</h2>
          <p className="mt-1 text-[13px] tabular-nums" style={{ color: T.muted }}>Lot <span className="break-all">{r.lot}</span> · <span className="whitespace-nowrap">{r.size}</span></p>
          {r.released && <p className="mt-0.5 text-[12px]" style={{ color: T.muted }}>Released {r.released}</p>}
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold tabular-nums" style={{ background: "#DDF7F1", color: T.deep }}>{layers ? `${layers.done}/${layers.total} layers` : "Layers not listed"}</span>
      </div>
      {only && <p className="mt-2 text-[12.5px] font-semibold" style={{ color: T.teal }}>{only}</p>}
      <div className="mt-4 flex flex-1 items-end">
        <div className="flex w-full items-center justify-between gap-3 border-t pt-3" style={{ borderColor: T.line }}>
          <p className="min-w-0 break-all font-mono text-[12px]" style={{ color: T.muted }}>{r.id}</p>
          <a href={labUrl(r.id)} {...ext} className="zb inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold" aria-label={`View report ${r.id} for ${nameOf(r)}, lot ${r.lot}, opens the lab's certificate`}>
            View report<Icon d={I.doc} size={15} />
          </a>
        </div>
      </div>
    </li>
  );
}
