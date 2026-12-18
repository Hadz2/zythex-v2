"use client";

// Lot records from Axiom Analytics, and the product page's static summary of them.
// Every value comes from the published report (wp-reports.json, copied from the live theme's
// assets/reports.json at build time). The chromatogram is drawn from the report's peak table
// (retention time and area %), and says so. Reduced motion shows the finished report at once.

import WP_REPORTS from "./wp-reports.json";
import { I, Icon, T, UpRight } from "./ui";
import { labUrl, layersOf, libraryHref, lotReport, reportFor, testedElsewhere } from "./reports";

type Live = { id: string; product: string; size: string; lot: string; released: string; purity: string; overall: string; layers: string; note?: string; tests: [string, string, string, string][]; peaks?: [number, string, string][] };

export function liveLot(lot: string): Live | undefined {
  return (WP_REPORTS as unknown as Live[]).find((r) => r.lot === lot);
}

export const purityOf = (r: Live) => {
  if (r.purity) return r.purity;
  const t = r.tests.find((x) => /purity/i.test(x[0]));
  return t ? t[2] : "";
};

/** Product page: the lot's reported results for the chosen strength, as a compact static table.
 *  Test name, the value with its units as the lab reported it, and the verdict. Changes with the strength;
 *  a strength with no matching report says so and links to the reports for that compound. */
export function ResultSummary({ compoundId, name, strength }: { compoundId: string; name: string; strength: string }) {
  const r = reportFor(compoundId, strength);
  if (!r) {
    const other = lotReport(compoundId);
    return (
      <div className="rounded-[20px] bg-white p-4 text-[13.5px]" style={{ boxShadow: "inset 0 0 0 1px rgba(7,13,24,.07)", color: T.muted }}>
        <p className="font-bold" style={{ color: T.ink }}>No report is published for the {strength} vial.</p>
        {other && <p className="mt-1">The current lot&apos;s report ({other.lot}) covers the {other.size} vial only.</p>}
        <a href={libraryHref(name)} className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4" style={{ color: T.teal }}>See {name} reports in Lab Results</a>
      </div>
    );
  }
  const layers = layersOf(r);
  return (
    <section aria-label={`${name} ${r.size} lab results`} className="rounded-[20px] bg-white" style={{ boxShadow: "inset 0 0 0 1px rgba(7,13,24,.07), 0 18px 40px -32px rgba(7,13,24,.45)" }}>
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 pt-4">
        <p className="text-[14.5px] font-extrabold" style={{ color: T.ink }}>Lab results · {r.size}</p>
        <p className="text-[12px] tabular-nums" style={{ color: T.muted }}>Lot <span className="font-mono">{r.lot}</span>{layers ? ` · ${layers.done}/${layers.total} layers` : ""}{r.released ? ` · ${r.released}` : ""}</p>
      </header>
      {testedElsewhere(r, strength) && <p className="px-4 pt-1 text-[12.5px] font-semibold" style={{ color: T.teal }}>Tested at {r.size}. Your {strength} vial comes from the same batch, lot {r.lot}.</p>}
      {r.tests?.length ? (
        <table className="mt-2 w-full text-left text-[12.5px]">
          <thead className="sr-only"><tr><th>Test</th><th>Result</th><th>Verdict</th></tr></thead>
          <tbody>
            {r.tests.map(([test, , result, verdict]) => (
              <tr key={test} className="border-t" style={{ borderColor: T.line }}>
                <th scope="row" className="py-2 pl-4 pr-2 font-semibold" style={{ color: T.ink }}>{test}</th>
                <td className="py-2 pr-2 text-right font-mono tabular-nums" style={{ color: T.ink }}>{result || "Not listed"}</td>
                <td className="py-2 pr-4 text-right"><span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={/pass/i.test(verdict) ? { background: "#EAF1FE", color: T.deep } : { background: "#FFF4E5", color: "#8A4B00" }}>{verdict || "Not listed"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="px-4 pt-2 text-[13px]" style={{ color: T.muted }}>Individual results are not listed for this report.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3" style={{ borderColor: T.line }}>
        <span className="break-all font-mono text-[11.5px]" style={{ color: T.muted }}>{r.id}</span>
        <a href={labUrl(r.id)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-[13.5px] font-bold underline-offset-4 hover:underline" style={{ color: T.teal }}>
          <Icon d={I.doc} size={15} />Open original certificate<UpRight size={15} />
        </a>
      </div>
    </section>
  );
}
