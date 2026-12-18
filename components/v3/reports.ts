// One source of truth for lab reports: the published lot records (wp-reports.json, copied from the
// live theme's assets/reports.json at build time). Every page reads from here: the homepage panel,
// the Lab Results directory, shop cards and product pages. Nothing is inferred: a missing record,
// date, value or verdict is shown as missing, never filled in. Links go to the lab-hosted record.

import WP_REPORTS from "./wp-reports.json";
import { CATALOG, LAB, LINKS } from "./config";

export type Rec = {
  id: string; product: string; size: string; lot: string; released?: string; purity?: string; overall?: string;
  layers?: string; note?: string; sku?: string; tests?: [string, string, string, string][]; peaks?: [number, string, string][];
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const sameSize = (a: string, b: string) => norm(a).replace(/\s/g, "") === norm(b).replace(/\s/g, "");

/** Each published report once, in the order the records list them (the file repeats a report per SKU). */
export const RECORDS: Rec[] = (() => {
  const seen = new Set<string>();
  return (WP_REPORTS as unknown as Rec[]).filter((r) => r && r.id && !seen.has(r.id) && seen.add(r.id));
})();

export const LAB_NAME = LAB.name;
export const labUrl = (id: string) => `https://axiomanalyticslab.com/coa/${encodeURIComponent(id)}`;
export const pdfUrl = (id: string) => `https://axiomanalyticslab.com/api/coa/${encodeURIComponent(id)}/pdf`;

/** The storefront compound a record belongs to, matched by lot. */
export const compoundOf = (r: Rec) => CATALOG.find((c) => c.lot.code === r.lot);
/** Display name: the storefront's name for the compound, else the record's own name without a trailing "(…)". */
export const nameOf = (r: Rec) => compoundOf(r)?.name ?? r.product.replace(/\s*\([^)]*\)\s*$/, "");

/** "8 of 8" → { done: 8, total: 8 }; anything else → null (shown as unavailable). */
export function layersOf(r: Rec) {
  const m = /^\s*(\d+)\s+of\s+(\d+)\s*$/i.exec(r.layers ?? "");
  return m ? { done: +m[1], total: +m[2] } : null;
}

/** A note when the compound is sold in strengths this certificate does not cover. */
export function coversOnly(r: Rec) {
  const c = compoundOf(r);
  if (!c) return "";
  // say so whenever another strength is sold, so one strength's report is never read as proof for another
  return c.variants.every((v) => sameSize(v.strength, r.size)) ? "" : `This report covers the ${r.size} vial only.`;
}

/** The report for one storefront strength: same lot and the same tested strength, or nothing. */
export function reportFor(compoundId: string, strength?: string) {
  const c = CATALOG.find((x) => x.id === compoundId);
  if (!c) return undefined;
  return RECORDS.find((r) => r.lot === c.lot.code && (!strength || sameSize(r.size, strength)));
}

/** Any report on the compound's current lot (used to say what it covers when the strength differs). */
export const lotReport = (compoundId: string) => { const c = CATALOG.find((x) => x.id === compoundId); return c ? RECORDS.find((r) => r.lot === c.lot.code) : undefined; };

/** Lab Results filtered to one compound or lot, for when no exact report exists. */
export const libraryHref = (q: string) => `${LINKS.labResults}?q=${encodeURIComponent(q)}#library`;

/** Product, lot and report ID search; case and extra spaces ignored. */
export function searchRecords(q: string) {
  const s = norm(q);
  if (!s) return RECORDS;
  return RECORDS.filter((r) => [nameOf(r), r.product, r.lot, r.id].some((f) => norm(f).includes(s)));
}

export const purityOfRec = (r: Rec) => r.purity || r.tests?.find((x) => /purity/i.test(x[0]))?.[2] || "";
