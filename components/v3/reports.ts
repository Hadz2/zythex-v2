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

/** Every strength of a compound is filled from the same lot: one batch of powder, different quantities
 *  per vial (confirmed by the owner with the supplier). So a lot's report covers every strength of that
 *  lot; the page still says which strength the lab tested. */
export function sameBatch(r: Rec) {
  const c = compoundOf(r);
  if (!c) return "";
  const others = c.variants.map((v) => v.strength).filter((s) => !sameSize(s, r.size));
  return others.length ? `Tested at ${r.size}. The ${others.join(" and ")} ${others.length > 1 ? "vials come" : "vial comes"} from the same batch.` : "";
}

/** The report for one storefront strength: the report on that compound's current lot. Prefers a report
 *  tested at that exact strength when the lot has several. */
export function reportFor(compoundId: string, strength?: string) {
  const c = CATALOG.find((x) => x.id === compoundId);
  if (!c) return undefined;
  const lot = RECORDS.filter((r) => r.lot === c.lot.code);
  return (strength && lot.find((r) => sameSize(r.size, strength))) || lot[0];
}

/** True when the report was tested at a different strength than the one chosen. */
export const testedElsewhere = (r: Rec, strength: string) => !sameSize(r.size, strength);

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
