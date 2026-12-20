"use client";

// /shop: search, category filter and sort over the catalogue. State lives in the URL (?q, ?cat, ?sort).

import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG, PRODUCT_DISCLAIMER, SALE, byCompound } from "./config";
import { Card } from "./Final";
import { PageHeader } from "./PageHeader";
import { inCat, type Cat } from "./Rack";
import { I, Icon, T, VialImg } from "./ui";

const SORTS = [["featured", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name: A to Z"]] as const;
type Sort = (typeof SORTS)[number][0];
const CATS: [Cat, string][] = [["all", "All"], ["peptides", "Peptides"], ["supplies", "Lab supplies"]];
const img = (id: string) => byCompound(id).variants[0].image;

/** Small product art for each category: three vials, one tilted vial, the BAC water vial. */
function CatArt({ id }: { id: Cat }) {
  const cls = "h-auto drop-shadow-[0_6px_6px_rgba(7,13,24,.25)]";
  if (id === "all") return (
    <span className="flex h-[52px] items-end justify-center sm:h-[60px]" aria-hidden>
      <VialImg src={img("ghk-cu")} alt="" sizes="40px" className={`${cls} -mr-2 w-[24px] sm:w-[28px]`} />
      <VialImg src={img("bpc-157")} alt="" sizes="40px" className={`${cls} relative z-[1] w-[30px] sm:w-[34px]`} />
      <VialImg src={img("zl-r3")} alt="" sizes="40px" className={`${cls} -ml-2 w-[24px] sm:w-[28px]`} />
    </span>
  );
  return (
    <span className="flex h-[52px] items-end justify-center sm:h-[60px]" aria-hidden>
      <VialImg src={img(id === "peptides" ? "tb-500" : "zythex-h2o")} alt="" sizes="40px" className={`${cls} w-[30px] sm:w-[34px]`} style={id === "peptides" ? { rotate: "14deg" } : undefined} />
    </span>
  );
}

export function ShopPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [ready, setReady] = useState(false);
  const sortRef = useRef<HTMLSelectElement>(null);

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
      <PageHeader icon={I.grid} eyebrow="Shop" title="All compounds" sub={SALE.active ? `Buy one, get one free: ${SALE.rule}. Ends ${SALE.endsLabel}.` : "Research compounds with a lab report for every lot."} compact art="shop" />
      <p className="mx-auto mt-3 max-w-[1320px] px-4 text-[13px] font-semibold" style={{ color: T.muted }}>{PRODUCT_DISCLAIMER} Not for human or veterinary use.</p>
      <section className="mx-auto mt-6 max-w-[1320px] px-4" aria-label="Products">
        <div className="relative flex h-14 items-center rounded-full bg-white/90 shadow-[0_10px_30px_-20px_rgba(7,13,24,.5)] ring-1 ring-[rgba(7,13,24,.08)] backdrop-blur focus-within:ring-2 focus-within:ring-[#2357B5]">
          <label htmlFor="v3-shop-q" className="sr-only">Search compounds</label>
          <span className="pointer-events-none absolute left-5" style={{ color: T.muted }}><Icon d={I.search} size={19} /></span>
          <input id="v3-shop-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search compounds" className="h-full min-w-0 flex-1 rounded-full bg-transparent pl-[52px] pr-3 text-[16px] outline-none" style={{ color: T.ink }} />
          <span className="h-7 w-px" style={{ background: T.line }} aria-hidden />
          <button type="button" onClick={() => sortRef.current?.focus()} aria-label="Sort and filter" className="grid size-12 shrink-0 place-items-center rounded-full" style={{ color: T.ink }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
          </button>
        </div>

        {/* frosted category selector with a sliding pill */}
        <div className="relative mt-4 grid grid-cols-3 rounded-[26px] p-1.5 shadow-[0_18px_40px_-30px_rgba(7,13,24,.55)] sm:mx-auto sm:max-w-[560px]" role="group" aria-label="Category"
          style={{ background: "linear-gradient(160deg,rgba(255,255,255,.8),rgba(224,234,254,.6))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.9), 0 18px 40px -30px rgba(7,13,24,.55)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
          <span aria-hidden className="absolute bottom-1.5 left-1.5 top-1.5 w-[calc((100%-12px)/3)] rounded-[21px] transition-transform duration-[320ms] ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
            style={{ background: "linear-gradient(160deg,#17428F,#070D18)", boxShadow: "0 12px 24px -12px rgba(44,53,71,.7)", transform: `translateX(${CATS.findIndex(([k]) => k === cat) * 100}%)` }} />
          {CATS.map(([id, l], i) => (
            <button key={id} onClick={() => setCat(id)} aria-pressed={cat === id}
              className={`relative z-[1] flex flex-col items-center gap-1 rounded-[21px] px-1 pb-2.5 pt-2 text-[13.5px] font-semibold transition-[transform,color] duration-[320ms] ease-[cubic-bezier(.2,.8,.2,1)] sm:text-[14.5px] ${i ? "before:absolute before:left-0 before:top-1/4 before:h-1/2 before:w-px before:bg-[rgba(7,13,24,.08)]" : ""}`}
              style={{ color: cat === id ? "#fff" : T.ink, transform: cat === id ? "translateY(-2px) scale(1.05)" : undefined }}>
              <CatArt id={id} />
              {l}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-[14px]" aria-live="polite" style={{ color: T.muted }}>{list.length} {list.length === 1 ? "product" : "products"}</p>
          <div className="relative">
            <label htmlFor="v3-shop-sort" className="sr-only">Sort</label>
            <select ref={sortRef} id="v3-shop-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 appearance-none rounded-full bg-white pl-4 pr-9 text-[16px] font-semibold shadow-sm ring-1 ring-[rgba(7,13,24,.1)] sm:text-[14px]" style={{ color: T.ink }}>
              {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rotate-90" style={{ color: T.ink }}><Icon d={I.chev} size={14} /></span>
          </div>
        </div>
        {list.length ? (
          <div key={`${cat}-${sort}`} className="v3-xfade mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
            {list.map((c) => <Card key={c.id} c={c} grid />)}
          </div>
        ) : (
          <div className="mt-4 rounded-[28px] bg-white px-6 py-12 text-center">
            <p className="text-[20px] font-extrabold" style={{ color: T.ink }}>No compounds match “{q.trim()}”</p>
            <p className="mx-auto mt-2 max-w-[360px] text-[14.5px]" style={{ color: T.muted }}>Check the spelling, or clear the search to see every compound.</p>
            <button onClick={() => { setQ(""); setCat("all"); }} className="zb mt-5 h-11 rounded-full px-6 text-[14px] font-bold">Clear filters</button>
          </div>
        )}
      </section>
    </>
  );
}
