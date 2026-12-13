"use client";

// Product template: gallery with zoom, strength and quantity, the BOGO rule, the lot report,
// and a sticky buy bar on phones once the main Add button scrolls away.

import { useEffect, useRef, useState } from "react";
import { CATALOG, LINKS, REPORTS, SALE, SHIPPING, byCompound, money } from "./config";
import { WP } from "./site";
import { saleLive, useCart } from "./cart";
import { Card } from "./Final";
import { LotReport, liveLot } from "./LotReport";
import { I, Icon, T, VialImg, h2 } from "./ui";

export function ProductPage({ id }: { id: string }) {
  const c = byCompound(id);
  const { add } = useCart();
  const [sku, setSku] = useState(c.variants[0].sku);
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [added, setAdded] = useState(false);
  const [bar, setBar] = useState(false);
  const [live, setLive] = useState(SALE.active);
  const buy = useRef<HTMLButtonElement>(null);
  const v = c.variants.find((x) => x.sku === sku)!;
  const bogo = live && SALE.bogo.kinds.includes(c.kind);
  const r = REPORTS.find((x) => x.id === c.id)!;

  useEffect(() => setLive(saleLive()), []);
  useEffect(() => {
    const el = buy.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(false), 1500); return () => clearTimeout(t); }, [added]);
  useEffect(() => {
    if (!zoom) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    const html = document.documentElement, prev = html.style.overflow; html.style.overflow = "hidden";
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("keydown", k); html.style.overflow = prev; };
  }, [zoom]);

  const shots = [...c.variants.map((x) => ({ src: `${x.image}.webp`, sm: `${x.image}-sm.webp`, alt: `${c.name} ${x.strength} vial`, sku: x.sku })), { src: "/c5f/pouch/final.webp", sm: "/c5f/pouch/final-sm.webp", alt: "The sealed Zythex pouch your vials ship in", sku: "" }];
  const cur = shots[Math.min(shot, shots.length - 1)];
  const doAdd = () => { add(Array.from({ length: qty }, () => v.sku)); setAdded(true); };
  const related = CATALOG.filter((x) => x.id !== c.id && x.kind === c.kind && x.inStock).slice(0, 4);

  const pick = (s: string) => { setSku(s); const i = shots.findIndex((x) => x.sku === s); if (i >= 0) setShot(i); };
  const [origin, setOrigin] = useState("50% 50%");

  return (
    <>
      <nav aria-label="Breadcrumb" className="mx-auto mt-6 max-w-[1320px] px-4 text-[13px]" style={{ color: T.muted }}>
        <a href={LINKS.home} className="hover:underline">Home</a> / <a href={LINKS.shop} className="hover:underline">Shop</a> / <span style={{ color: T.ink }}>{c.name}</span>
      </nav>
      <section className="mx-auto mt-4 grid max-w-[1320px] gap-6 px-4 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        {/* gallery */}
        <div>
          <button onClick={() => setZoom(true)} onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); }}
            aria-label={`Zoom: ${cur.alt}`} className="group relative grid aspect-square w-full cursor-zoom-in place-items-center overflow-hidden rounded-[30px] sm:rounded-[36px]"
            style={{ background: "radial-gradient(60% 60% at 50% 40%, #fff 0%, transparent 70%), linear-gradient(180deg,#EAF6F4 0%,#CCE9E3 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9)" }}>
            {bogo && <span className="absolute left-4 top-4 z-10 rounded-full px-3 py-1.5 text-[12.5px] font-bold text-white" style={{ background: T.teal }}>Buy one, get one free</span>}
            {!c.inStock && <span className="absolute right-4 top-4 z-10 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-bold" style={{ color: T.ink }}>Sold out</span>}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={cur.src} src={cur.sm} srcSet={`${cur.sm} 320w, ${cur.src} 640w`} sizes="(min-width:1024px) 520px, 90vw" alt={cur.alt} className={`h-[78%] w-auto object-contain drop-shadow-[0_30px_26px_rgba(11,42,44,.28)] transition-transform duration-300 [@media(hover:hover)]:group-hover:scale-[1.6] ${cur.sku ? "" : "h-[70%]"}`} style={{ transformOrigin: origin }} />
            <span className="absolute bottom-4 right-4 grid size-11 place-items-center rounded-full bg-white/90 shadow-sm" style={{ color: T.ink }} aria-hidden><Icon d={I.search} size={18} /></span>
          </button>
          <ul className="mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Images">
            {shots.map((s, i) => (
              <li key={s.src}>
                <button onClick={() => { setShot(i); if (s.sku) setSku(s.sku); }} aria-label={`Show ${s.alt}`} aria-pressed={i === shot} className="grid size-[76px] place-items-center overflow-hidden rounded-2xl bg-white transition-shadow" style={{ boxShadow: i === shot ? `0 0 0 2px ${T.teal}` : "inset 0 0 0 1px rgba(11,42,44,.08)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.sm} alt="" className="h-[64px] w-auto object-contain" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* buy box */}
        <div className="lg:pt-4">
          <p className="inline-flex rounded-full bg-white px-3 py-1 text-[12.5px] font-bold" style={{ color: T.teal }}>{c.kind === "peptide" ? "Peptide" : "Lab supply"} · Research use only</p>
          <h1 className="mt-3 text-[clamp(34px,8vw,56px)] font-extrabold leading-[1] tracking-[-0.05em]" style={{ color: T.ink }}>{c.name}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className="text-[32px] font-extrabold tabular-nums tracking-[-0.03em]" style={{ color: T.ink }}>{money(v.price)}</span>
            {bogo && <span className="text-[14.5px] font-semibold" style={{ color: T.teal }}>2 for {money(v.price)}</span>}
          </p>
          {c.variants.length > 1 && (
            <fieldset className="mt-6">
              <legend className="text-[14px] font-bold" style={{ color: T.ink }}>Strength</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.variants.map((x) => (
                  <button key={x.sku} onClick={() => pick(x.sku)} aria-pressed={x.sku === sku} className="h-12 rounded-2xl px-5 text-[14.5px] font-semibold transition-colors" style={x.sku === sku ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1px rgba(11,42,44,.14)" }}>
                    {x.strength} <span className="ml-1 opacity-60">{money(x.price)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset className="mt-6">
            <legend className="text-[14px] font-bold" style={{ color: T.ink }}>{bogo ? "Buy one, get one free" : "Quantity"}</legend>
            <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="How many vials">
              {[1, 2, 3].map((k) => {
                const on = qty === k || (k === 3 && qty > 3);
                const free = bogo ? Math.floor(k / 2) : 0;
                return (
                  <button key={k} role="radio" aria-checked={on} onClick={() => setQty(k)}
                    className="relative flex flex-col items-center rounded-[22px] px-1 pb-3 pt-2 transition-[box-shadow,background,transform] duration-200 active:scale-[.97]"
                    style={on ? { background: "#fff", boxShadow: `0 0 0 2px ${T.teal}, 0 14px 30px -18px rgba(11,42,44,.45)` } : { background: "rgba(255,255,255,.6)", boxShadow: "inset 0 0 0 1px rgba(11,42,44,.1)" }}>
                    {free > 0 && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: T.teal }}>{free} free</span>}
                    <span className="flex h-[76px] items-end justify-center" aria-hidden>
                      {Array.from({ length: k }, (_, j) => (
                        <VialImg key={j} src={v.image} alt="" sizes="48px" className="h-[70px] w-auto drop-shadow-[0_8px_8px_rgba(11,42,44,.22)] transition-transform duration-300"
                          style={{ marginLeft: j ? -14 : 0, zIndex: k - Math.abs(j - (k - 1) / 2), transform: on ? `translateY(${j % 2 ? -2 : 0}px)` : undefined }} />
                      ))}
                    </span>
                    <b className="mt-1 text-[14px]" style={{ color: T.ink }}>{k === 3 ? "3+" : k} {k === 1 ? "vial" : "vials"}</b>
                    <span className="text-[12.5px] tabular-nums" style={{ color: free ? T.teal : T.muted }}>{money(v.price * (k - free))}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-4 flex gap-2.5">
            <div className="flex h-14 items-center rounded-full bg-white px-1.5 ring-1 ring-[rgba(11,42,44,.1)]">
              <button onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity" className="grid size-11 place-items-center rounded-full" style={{ color: T.ink }}><Icon d="M5 12h14" size={16} /></button>
              <span className="w-8 text-center text-[16px] font-bold tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</span>
              <button onClick={() => setQty((n) => Math.min(20, n + 1))} aria-label="Increase quantity" className="grid size-11 place-items-center rounded-full" style={{ color: T.ink }}><Icon d={I.plus} size={16} /></button>
            </div>
            <button ref={buy} disabled={!c.inStock} onClick={doAdd} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full text-[15.5px] font-bold text-white transition-colors disabled:cursor-not-allowed" style={{ background: !c.inStock ? "#B9CBC8" : added ? T.teal : T.ink }}>
              {!c.inStock ? "Sold out" : added ? <><Icon d={I.check} size={18} />Added to cart</> : <>Add to cart · {money(v.price * (qty - (bogo ? Math.floor(qty / 2) : 0)))}</>}
            </button>
          </div>
          {bogo && (
            <div className="mt-4 flex items-start gap-3 rounded-[20px] p-4" style={{ background: "#DDF5EF" }}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white" style={{ color: T.teal }}><Icon d={I.gift} size={17} /></span>
              <p className="text-[14px] leading-relaxed" style={{ color: T.ink }}>{WP ? <><b>Buy one, get one free.</b> The cheaper vial of every pair is free, worked out in your cart. Ends {SALE.endsLabel}.</> : <><b>Add 2 of the same strength and pay for 1.</b> The free unit is worked out in your cart. Ends {SALE.endsLabel}.</>}</p>
            </div>
          )}
          <ul className="mt-5 grid gap-2.5 text-[14px]" style={{ color: T.ink }}>
            <li className="flex items-center gap-3"><Icon d={I.truck} size={18} className="shrink-0 text-[#0E7F7A]" />Free shipping over ${SHIPPING.freeOver}. {WP ? "Ships the same day, 7 days a week, when ordered before 2 PM CT." : "Ships same business day before 2 PM CT."}</li>
            <li className="flex items-center gap-3"><Icon d={I.box} size={18} className="shrink-0 text-[#0E7F7A]" />Sealed in a Zythex pouch, packed in a plain mailer.</li>
          </ul>

          {/* lot + report: the animated Axiom certificate where the live report is known, else the lot card */}
          {liveLot(r.lot) ? <LotReport lot={r.lot} href={r.pdf} /> : <div className="mt-6 rounded-[24px] bg-white p-5" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[15px] font-bold" style={{ color: T.ink }}>Current lot</p>
              <span className="rounded-full px-2.5 py-1 text-[11.5px] font-bold" style={r.pdf ? { background: "#DDF5EF", color: T.teal } : { background: "#FFF4E5", color: "#8A4B00" }}>{r.pdf ? "Report available" : "Report pending"}</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[13.5px]">
              <div><dt style={{ color: T.muted }}>Lot</dt><dd className="break-all font-bold" style={{ color: T.teal }}>{r.lot}</dd></div>
              <div><dt style={{ color: T.muted }}>Report date</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.tested}</dd></div>
            </dl>
            <a href={`${LINKS.labResults}?q=${encodeURIComponent(r.lot)}#library`} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-bold text-white" style={{ background: T.ink }}><Icon d={I.doc} size={15} />View report</a>
          </div>}

          <div className="mt-4 grid gap-2">
            {[["Research use", "For laboratory research use only. Not for human or veterinary use, and not a drug, food or cosmetic. Buyers must be 21 or older."],
              ["Shipping", `Flat $${SHIPPING.flat} shipping, free on orders of $${SHIPPING.freeOver} or more. ${SHIPPING.region}, by ${SHIPPING.carriers.join(" or ")}${SHIPPING.delivery ? `, ${SHIPPING.delivery}` : ""}.`],
              ["Returns", "Sales are final, with exceptions for a wrong item, a broken vial or a verified certificate discrepancy. See Returns & Refunds for the time limits."]].map(([h, b]) => (
              <details key={h} className="group rounded-[18px] bg-white px-4" style={{ boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[14.5px] font-bold" style={{ color: T.ink }}>{h}<Icon d={I.plus} size={16} className="transition-transform group-open:rotate-45" /></summary>
                <p className="pb-4 text-[14px] leading-relaxed" style={{ color: T.muted }}>{b}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-[1320px] px-4" aria-labelledby="v3-related">
          <h2 id="v3-related" className={h2} style={{ color: T.ink }}>You may also need</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{related.map((x) => <Card key={x.id} c={x} grid />)}</div>
        </section>
      )}

      {/* sticky mobile buy bar */}
      <div aria-hidden={!bar} className={`fixed inset-x-0 bottom-0 z-[70] border-t bg-white/90 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${bar ? "" : "pointer-events-none translate-y-full"}`} style={{ borderColor: T.line }}>
        <div className="flex items-center gap-3">
          <VialImg src={v.image} alt="" sizes="40px" className="h-12 w-auto" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold" style={{ color: T.ink }}>{c.name} · {v.strength}</p>
            <p className="text-[13px] tabular-nums" style={{ color: T.muted }}>{money(v.price)}{bogo ? " · BOGO" : ""}</p>
          </div>
          <button tabIndex={bar ? 0 : -1} disabled={!c.inStock} onClick={doAdd} className="h-12 shrink-0 rounded-full px-5 text-[14.5px] font-bold text-white" style={{ background: !c.inStock ? "#B9CBC8" : added ? T.teal : T.ink }}>{!c.inStock ? "Sold out" : added ? "Added" : "Add to cart"}</button>
        </div>
      </div>

      {/* zoom */}
      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={cur.alt} className="fixed inset-0 z-[130] overflow-auto bg-[#EEF6F5]/95 backdrop-blur" onClick={() => setZoom(false)}>
          <button onClick={() => setZoom(false)} autoFocus aria-label="Close zoom" className="fixed right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-white shadow" style={{ color: T.ink }}><Icon d={I.x} size={20} /></button>
          <div className="grid min-h-full place-items-center p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.src} alt={cur.alt} className="h-auto w-[min(150vw,1100px)] max-w-none object-contain sm:w-[min(90vw,900px)]" />
          </div>
        </div>
      )}
    </>
  );
}
