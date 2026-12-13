"use client";

// /shop: search, category filter and sort over the catalogue. State lives in the URL (?q, ?cat, ?sort).

import { useEffect, useMemo, useState } from "react";
import { CATALOG, SALE } from "./config";
import { Card } from "./Final";
import { PageHeader } from "./PageHeader";
import { inCat, type Cat } from "./Rack";
import { I, Icon, T } from "./ui";

const SORTS = [["featured", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name: A to Z"]] as const;
type Sort = (typeof SORTS)[number][0];
const CATS: [Cat, string][] = [["all", "All compounds"], ["peptides", "Peptides"], ["supplies", "Lab supplies"]];

export function ShopPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setQ(p.get("q") ?? "");
    const c = p.get("cat"); if (c === "peptides" || c === "supplies") setCat(c);
    const s = p.get("sort"); if (SORTS.some(([k]) => k === s)) setSort(s as Sort);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim()); if (cat !== "all") p.set("cat", cat); if (sort !== "featured") p.set("sort", sort);
    const url = `${location.pathname}${p.size ? `?${p}` : ""}`;
    // keep the router's history state: replacing it with null breaks in-flight navigations (e.g. the gate redirect)
    if (url !== location.pathname + location.search) history.replaceState(history.state, "", url);
  }, [q, cat, sort, ready]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const r = CATALOG.filter((c) => inCat(c.kind, cat) && (!s || c.name.toLowerCase().includes(s) || c.variants.some((v) => v.strength.toLowerCase().includes(s))));
    const lo = (c: (typeof CATALOG)[number]) => Math.min(...c.variants.map((v) => v.price));
    if (sort === "price-asc") r.sort((a, b) => lo(a) - lo(b));
    if (sort === "price-desc") r.sort((a, b) => lo(b) - lo(a));
    if (sort === "name") r.sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [q, cat, sort]);

  return (
    <>
      <PageHeader icon={I.grid} eyebrow="Shop" title="All compounds" sub={SALE.active ? `Every peptide is buy one, get one free on the same compound and strength. Ends ${SALE.endsLabel}.` : "Research compounds with a lab report for every lot."} compact />
      <section className="mx-auto mt-6 max-w-[1320px] px-4" aria-label="Products">
        <div className="sticky top-[84px] z-20 -mx-4 bg-[#EEF6F5]/85 px-4 py-3 backdrop-blur-xl sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:backdrop-blur-none">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <label htmlFor="v3-shop-q" className="sr-only">Search compounds</label>
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={18} /></span>
              <input id="v3-shop-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search compounds" className="h-12 w-full rounded-full bg-white pl-12 pr-5 text-[16px] shadow-sm outline-none ring-1 ring-[rgba(11,42,44,.08)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="-mx-1 flex min-w-0 max-w-full gap-1.5 overflow-x-auto px-1 [scrollbar-width:none]" role="group" aria-label="Category">
                {CATS.map(([id, l]) => (
                  <button key={id} onClick={() => setCat(id)} aria-pressed={cat === id} className="h-11 shrink-0 rounded-full px-4 text-[13.5px] font-semibold transition-colors" style={cat === id ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1px rgba(11,42,44,.1)" }}>{l}</button>
                ))}
              </div>
              <label htmlFor="v3-shop-sort" className="sr-only">Sort</label>
              <select id="v3-shop-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 shrink-0 rounded-full bg-white px-4 text-[13.5px] font-semibold ring-1 ring-[rgba(11,42,44,.1)]" style={{ color: T.ink }}>
                {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[13px]" aria-live="polite" style={{ color: T.muted }}>{list.length} {list.length === 1 ? "product" : "products"}</p>
        {list.length ? (
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {list.map((c) => <Card key={c.id} c={c} grid />)}
          </div>
        ) : (
          <div className="mt-4 rounded-[28px] bg-white px-6 py-12 text-center">
            <p className="text-[20px] font-extrabold" style={{ color: T.ink }}>No compounds match “{q.trim()}”</p>
            <p className="mx-auto mt-2 max-w-[360px] text-[14.5px]" style={{ color: T.muted }}>Check the spelling, or clear the search to see every compound.</p>
            <button onClick={() => { setQ(""); setCat("all"); }} className="mt-5 h-11 rounded-full px-6 text-[14px] font-bold text-white" style={{ background: T.ink }}>Clear filters</button>
          </div>
        )}
      </section>
    </>
  );
}
