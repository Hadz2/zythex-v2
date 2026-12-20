"use client";

// Product template: a full-width floating vial (crossfades on strength), one frosted info panel (name,
// price, availability, tags, active offers, segmented strength selector, quantity cards, add to cart and
// lab report), expandable details, related products and a sticky buy bar on phones.
// Prices and stock come from WooCommerce on the live site; offers only reflect the existing rules
// (BOGO while the sale runs, the cart's spend tiers). Nothing here invents a discount.

import { useEffect, useRef, useState } from "react";
import { CATALOG, FAQ, LINKS, PRODUCT_DISCLAIMER, REPORTS, SALE, SHIPPING, TECH, byCompound, money } from "./config";
import { WP, liveVariant } from "./site";
import { offerStops, saleLive, useCart } from "./cart";
import { Card } from "./Final";
import { ResultSummary } from "./LotReport";
import { labUrl, libraryHref, reportFor } from "./reports";
import { CertMissing, CertPeek } from "./MotionFx";
import { I, Icon, T, VialImg, h2 } from "./ui";

const TICK = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="zb-tick" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function ProductPage({ id }: { id: string }) {
  const c = byCompound(id);
  const { add, net, ready } = useCart();
  const [sku, setSku] = useState(c.variants[0].sku);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");
  const [bar, setBar] = useState(false);
  const [live, setLive] = useState(SALE.active);
  const [mounted, setMounted] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const r = REPORTS.find((x) => x.id === c.id)!;

  // live price/stock per strength (WooCommerce), read after mount so hydration matches
  const info = (s: string) => {
    const x = c.variants.find((y) => y.sku === s)!;
    const l = mounted ? liveVariant(c.id, x.strength, c.variants.length === 1) : null;
    return { ...x, price: l?.price || x.price, stock: l ? l.stock : c.inStock };
  };
  const v = info(sku);
  const inStock = v.stock;
  const bogo = live && SALE.bogo.kinds.includes(c.kind);
  const freeOf = (k: number) => (bogo ? Math.floor(k / 2) : 0);
  const total = v.price * (qty - freeOf(qty));

  useEffect(() => { setLive(saleLive()); setMounted(true); }, []);
  // first in-stock strength once live stock is known
  useEffect(() => {
    if (!mounted || info(sku).stock) return;
    const first = c.variants.find((x) => info(x.sku).stock); if (first) setSku(first.sku);
  }, [mounted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = buy.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el); return () => io.disconnect();
  }, []);

  const doAdd = () => {
    if (!inStock || state !== "idle") return;
    setState("busy");
    add(Array.from({ length: qty }, () => v.sku));
    setTimeout(() => setState("ok"), 450);
    setTimeout(() => setState("idle"), 2000);
  };
  const related = CATALOG.filter((x) => x.id !== c.id && x.kind === c.kind && x.inStock).slice(0, 4);
  const idx = c.variants.findIndex((x) => x.sku === sku);
  const exact = reportFor(c.id, c.variants[Math.max(0, idx)].strength);

  // active offers: BOGO for this selection, then the next spend tier counting the cart plus this selection
  const stops = offerStops(live);
  const after = net + total;
  const next = stops.find((s) => after < s.at);
  const prev = [...stops].reverse().find((s) => after >= s.at);
  const span = next ? Math.max(0, Math.min(1, after / next.at)) : 1;

  const tech = TECH[c.id];
  const faqs = FAQ.filter(([q]) => /human use|certificate|ship\b|order ship|BOGO/i.test(q)).slice(0, 4);
  const details: [string, React.ReactNode][] = [
    ["Overview", <div key="o" className="grid gap-2"><p>{tech ? tech.summary : `${c.name} is supplied as a research compound.`} Supplied in {c.variants.map((x) => x.strength).join(", ")} {c.variants.length > 1 ? "vials" : "vial"}{tech ? ` as a ${tech.form.charAt(0).toLowerCase()}${tech.form.slice(1)}` : ""}. Every lot is matched to its own third-party lab report.</p><p>{PRODUCT_DISCLAIMER}</p></div>],
    ["Specifications", (
      <dl key="s" className="grid grid-cols-2 gap-x-4 gap-y-2">
        {(([
          ["Sequence", tech?.sequence], ["Components", tech?.components],
          ["Molecular formula", tech?.formula], ["Molecular weight", tech?.mw], ["CAS number", tech?.cas], ["Measured identity", tech?.measured],
          ["Form", tech?.form], ["Contents per vial", tech?.contents(v.strength)], ["Storage", tech?.storage],
          ["Strengths", c.variants.map((x) => x.strength).join(" · ")], ["Current lot", r.lot], ["Report date", r.tested], ["Tested by", r.lab],
          ["Category", c.kind === "peptide" ? "Peptide" : "Lab supply"], ["Use", "Laboratory research only"],
        ] as [string, string | undefined][]).filter(([, val]) => val)).map(([k, val]) => (
          <div key={k} className={/Sequence|Components|Measured|Form|Contents|Storage/.test(k) ? "col-span-2" : ""}><dt className="text-[12.5px]" style={{ color: T.muted }}>{k}</dt><dd className={`font-semibold ${k === "Current lot" || k === "Sequence" ? "break-all font-mono text-[13px]" : "break-words"}`} style={{ color: k === "Current lot" ? T.teal : T.ink }}>{val}</dd></div>
        ))}
      </dl>
    )],
    ["Laboratory documentation", (
      <div key="l"><p>Lot <b style={{ color: T.teal }}>{r.lot}</b>, tested by {r.lab}. {exact ? `The report covers the ${exact.size} vial.` : ""}</p>
        <a href={libraryHref(c.name)} className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4" style={{ color: T.teal }}>All {c.name} reports in Lab Results</a></div>
    )],
    ["Shipping & returns", <div key="sr" className="grid gap-2"><p>Flat ${SHIPPING.flat} shipping, free on orders of ${(WP ? stops.find((s) => s.label === "Free shipping")?.at : SHIPPING.freeOver)} or more. {SHIPPING.region}, by {SHIPPING.carriers.join(" or ")}{SHIPPING.delivery ? `, ${SHIPPING.delivery}` : ""}.</p><p>Sales are final, with exceptions for a wrong item, a broken vial or a verified certificate discrepancy. See <a href={LINKS.returns} className="font-semibold underline" style={{ color: T.teal }}>Returns &amp; Refunds</a> for the time limits.</p></div>],
    ["FAQs", <div key="f" className="grid gap-3">{faqs.map(([q, a]) => <div key={q}><p className="font-semibold" style={{ color: T.ink }}>{q}</p><p className="mt-0.5">{a}</p></div>)}</div>],
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="mx-auto mt-6 max-w-[1320px] px-4 text-[13px]" style={{ color: T.muted }}>
        <a href={LINKS.home} className="hover:underline">Home</a> / <a href={LINKS.shop} className="hover:underline">Shop</a> / <span style={{ color: T.ink }}>{c.name}</span>
      </nav>
      <section className="mx-auto mt-4 grid max-w-[1320px] gap-4 px-4 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        {/* gallery: the floating vial on the left, a right-hand group (offer badge over the lot certificate) vertically
            centred beside it; stacked under the vial on narrow screens. The vial keeps at least 20 px clear of
            everything at the top and bottom of its float. Strengths are stacked so a switch is a crossfade. */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative grid w-full grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] items-center gap-x-3 overflow-hidden rounded-[28px] px-3 py-4 min-[400px]:gap-x-5 min-[400px]:px-5 sm:gap-x-8 sm:px-8 lg:rounded-[36px] lg:px-10"
            style={{ background: "radial-gradient(70% 70% at 34% 46%, #FFFFFF 0%, #EAF2FD 56%, #D9E8FC 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.9), 0 24px 50px -36px rgba(7,13,24,.45)" }}>
            {!inStock && <span className="absolute left-3.5 top-3.5 z-10 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-bold" style={{ color: T.ink }}>Sold out</span>}
            <div className="relative h-[280px] w-full min-[400px]:h-[310px] sm:h-[400px] lg:h-[500px]">
              <div className="v3-shadow pointer-events-none absolute bottom-[3%] left-1/2 h-[5%] w-[74%] -translate-x-1/2 rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(7,13,24,.3), transparent)", ["--dur" as string]: "5s" }} />
              {c.variants.map((x, i) => (
                <div key={x.sku} aria-hidden={x.sku !== sku} className="pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-[240ms] ease-out" style={{ opacity: x.sku === sku ? 1 : 0 }}>
                  {/* 32 px insets: at least 25 px clear at the far end of the 7 px float (plus the grid gap below on phones) */}
                  <div className="v3-float absolute inset-x-0 bottom-8 top-8 flex justify-center" style={{ ["--amp" as string]: "7px", ["--dur" as string]: "5s", ["--delay" as string]: "0s", viewTransitionName: i === 0 ? "zx-vial" : undefined }}>
                    <VialImg src={x.image} alt={x.sku === sku ? `${c.name} ${x.strength} vial` : ""} sizes="(min-width: 1024px) 280px, 200px" eager={i === 0}
                      className={`h-full w-auto drop-shadow-[0_26px_22px_rgba(7,13,24,.26)] ${inStock ? "" : "opacity-60 grayscale-[.3]"}`} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex w-full max-w-[280px] flex-col items-stretch gap-3 justify-self-center sm:gap-4">
              {bogo && <span className="zx-pill-in inline-flex items-center justify-center gap-2 rounded-full px-3 py-2.5 text-[13px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(7,13,24,.6)] min-[400px]:text-[14px] sm:px-4 sm:py-3 sm:text-[16px]" style={{ background: "#000" }}><Icon d={I.gift} size={17} />Buy 1, get 1 free</span>}
              {exact ? <CertPeek lot={exact.lot} lab={r.lab} href={labUrl(exact.id)} /> : <CertMissing name={c.name} href={libraryHref(c.name)} />}
            </div>
          </div>
        </div>

        {/* info panel */}
        <div className="rounded-[28px] p-4 sm:p-6" style={{ background: "linear-gradient(160deg,rgba(255,255,255,.82),rgba(221,232,251,.66))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.95), 0 24px 50px -38px rgba(7,13,24,.55)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)" }}>
          <div className="flex items-start justify-between gap-3">
            <h1 className="min-w-0 text-[clamp(30px,8vw,46px)] font-extrabold leading-[1] tracking-[-0.05em]" style={{ color: T.ink }}>{c.name}</h1>
            <div className="shrink-0 text-right">
              <p key={v.sku} className="v3-xfade text-[28px] font-extrabold leading-none tabular-nums tracking-[-0.03em] sm:text-[32px]" style={{ color: T.ink }}>{money(v.price)}</p>
              {bogo && <p className="mt-1 text-[12.5px] font-semibold" style={{ color: T.teal }}>2 for {money(v.price)}</p>}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
            <span key={`a-${v.sku}`} className="v3-xfade inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1" style={{ color: inStock ? T.teal : T.muted }}>
              <span className={`size-2 rounded-full ${inStock ? "zx-live" : ""}`} style={{ background: inStock ? "#18B37E" : "#A3ACBA" }} />{inStock ? "In stock" : "Sold out"}
            </span>
            <span className="rounded-full bg-white/70 px-2.5 py-1" style={{ color: T.ink }}>{c.kind === "peptide" ? "Peptide" : "Lab supply"}</span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 font-mono text-[11.5px]" style={{ color: T.ink }}>Lot {r.lot}</span>
            {r.pdf && <span className="rounded-full bg-white/70 px-2.5 py-1" style={{ color: T.ink }}>Lab tested</span>}
          </div>
          {tech && <p key={`c-${v.sku}`} className="v3-xfade mt-3 text-[13px] leading-snug" style={{ color: T.muted }}><b className="font-semibold" style={{ color: T.ink }}>Contents:</b> {tech.contents(v.strength)}. {tech.formula ? <>Formula {tech.formula}{tech.mw ? `, ${tech.mw}` : ""}.</> : null}</p>}

          {/* active offers */}
          {(bogo || next || prev) && (
            <div className="mt-4 border-t pt-4" style={{ borderColor: "rgba(35,87,181,.16)" }}>
              {bogo && (
                <p className="flex items-center gap-2 text-[13.5px] font-semibold" style={{ color: T.ink }}>
                  <span className="grid size-6 place-items-center rounded-full" style={{ background: "#D9E8FC", color: T.teal }}><Icon d={I.gift} size={13} /></span>
                  {qty % 2 ? <>Add 1 more {c.name} for 1 free</> : <>{freeOf(qty)} free in this selection · save {money(v.price * freeOf(qty))}</>}
                </p>
              )}
              {!ready ? (
                <div className="mt-2.5" aria-hidden><span className="block h-[18px] w-3/4 rounded-md" style={{ background: "#EFF5FD" }} /><span className="mt-1.5 block h-1.5 rounded-full" style={{ background: "#EFF5FD" }} /></div>
              ) : next ? (
                <div className="mt-2.5">
                  <p className="text-[13px]" style={{ color: T.muted }}><b className="tabular-nums" style={{ color: T.teal }}>{money(Math.ceil((next.at - after) * 100) / 100)}</b> more for {next.away}{net > 0 ? " (with your cart)" : ""}</p>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full" style={{ background: "#D9E8FC" }}><span className="block h-full origin-left rounded-full transition-transform duration-500" style={{ background: "#2357B5", transform: `scaleX(${span})` }} /></span>
                </div>
              ) : prev && <p className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold" style={{ color: T.teal }}><Icon d={I.check} size={14} />{prev.label} unlocked with this selection</p>}
            </div>
          )}

          {/* strength: segmented selector with a sliding teal background */}
          {c.variants.length > 1 && (
            <fieldset className="mt-4 border-t pt-4" style={{ borderColor: "rgba(35,87,181,.16)" }}>
              <legend className="sr-only">Strength</legend>
              <p className="mb-2 text-[13px] font-bold" style={{ color: T.ink }}>Strength</p>
              <div className="relative grid rounded-[16px] p-1" style={{ gridTemplateColumns: `repeat(${c.variants.length}, minmax(0,1fr))`, background: "rgba(7,13,24,.06)", boxShadow: "inset 0 2px 4px rgba(7,13,24,.08)" }}>
                <span aria-hidden className="absolute bottom-1 left-1 top-1 rounded-[12px] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
                  style={{ width: `calc((100% - 8px) / ${c.variants.length})`, transform: `translateX(${idx * 100}%)`, background: "linear-gradient(165deg,#2563EB,#17428F)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.3), 0 6px 14px -8px rgba(36,45,63,.8)" }} />
                {c.variants.map((x) => {
                  const xi = info(x.sku), on = x.sku === sku;
                  return (
                    <button key={x.sku} onClick={() => setSku(x.sku)} disabled={!xi.stock} aria-pressed={on}
                      className="relative z-[1] flex min-h-[52px] flex-col items-center justify-center rounded-[12px] px-1 text-[13.5px] font-bold transition-colors duration-200 disabled:cursor-not-allowed"
                      style={{ color: on ? "#fff" : xi.stock ? T.ink : "rgba(7,13,24,.35)" }}>
                      <span className={xi.stock ? "" : "line-through"}>{x.strength}</span>
                      <span className="text-[11.5px] font-semibold tabular-nums" style={{ opacity: on ? 0.8 : 0.6 }}>{xi.stock ? money(xi.price) : "Sold out"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* quantity cards */}
          <fieldset className="mt-4 border-t pt-4" style={{ borderColor: "rgba(35,87,181,.16)" }}>
            <legend className="sr-only">Quantity</legend>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-bold" style={{ color: T.ink }}>Quantity</p>
              <div className="flex h-10 items-center rounded-[12px] bg-white/80 px-0.5" style={{ boxShadow: "inset 0 1px 3px rgba(7,13,24,.1)" }}>
                <button onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity" className="grid size-9 place-items-center rounded-[10px] transition-transform active:scale-90" style={{ color: T.ink }}><Icon d="M5 12h14" size={15} /></button>
                <span className="w-7 text-center text-[15px] font-bold tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>{qty}</span>
                <button onClick={() => setQty((n) => Math.min(20, n + 1))} aria-label="Increase quantity" className="grid size-9 place-items-center rounded-[10px] transition-transform active:scale-90" style={{ color: T.ink }}><Icon d={I.plus} size={15} /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="How many vials">
              {([[1, "Single"], [2, "Double"], [3, "Triple"]] as const).map(([k, label]) => {
                const on = qty === k || (k === 3 && qty > 3);
                const n = k === 3 && qty > 3 ? qty : k;
                const free = freeOf(n);
                return (
                  <button key={k} role="radio" aria-checked={on} onClick={() => setQty(k)}
                    className="relative flex flex-col items-center rounded-[18px] px-1 pb-2.5 pt-2 transition-[box-shadow,background,transform] duration-200 active:scale-[.98]"
                    style={on ? { background: "#fff", boxShadow: `0 0 0 2px ${T.teal}, 0 14px 28px -18px rgba(7,13,24,.5)` } : { background: "rgba(255,255,255,.55)", boxShadow: "inset 0 0 0 1px rgba(7,13,24,.08)" }}>
                    {free > 0 && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold text-white" style={{ background: T.teal }}>Save {money(v.price * free)}</span>}
                    <span className="flex h-[64px] items-end justify-center transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ transform: on ? "translateY(-4px)" : undefined }} aria-hidden>
                      {Array.from({ length: k }, (_, j) => (
                        <VialImg key={j} src={v.image} alt="" sizes="40px" className="h-[58px] w-auto drop-shadow-[0_8px_6px_rgba(7,13,24,.22)]"
                          style={{ marginLeft: j ? -12 : 0, zIndex: k - Math.abs(j - (k - 1) / 2), transform: on ? `translateY(${j % 2 ? -3 : 0}px)` : undefined, transition: "transform .3s" }} />
                      ))}
                    </span>
                    <b className="mt-1 text-[13px]" style={{ color: T.ink }}>{label}</b>
                    <span className="text-[11.5px]" style={{ color: T.muted }}>{k === 3 ? "3+ vials" : k === 1 ? "1 vial" : "2 vials"}</span>
                    <span className="text-[12.5px] font-semibold tabular-nums" style={{ color: free ? T.teal : T.ink }}>{money(v.price * (n - free))}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* purchase */}
          <div ref={buy} className="mt-4 grid gap-2">
            <button onClick={doAdd} disabled={!inStock} data-state={state === "ok" ? "ok" : undefined}
              className="zb zb-sq flex h-14 w-full items-center justify-center gap-2 text-[16px] font-bold">
              {!inStock ? "Sold out" : state === "busy" ? <><span className="zb-spin" />Adding to cart…</> : state === "ok" ? <>{TICK}Added to cart</> : <><Icon d={I.bag} size={18} />Add to cart · <span className="tabular-nums">{money(total)}</span></>}
            </button>
            <a href={exact ? labUrl(exact.id) : libraryHref(c.name)} {...(exact ? { target: "_blank", rel: "noopener" } : {})} className="zb2 flex h-12 w-full items-center justify-center gap-2 rounded-[16px] text-[14.5px] font-bold">
              <Icon d={I.doc} size={17} />{exact ? <>Lab report<span className="font-mono text-[12px] font-semibold" style={{ color: T.muted }}>{exact.lot}</span></> : `${c.name} lab reports`}
            </a>
          </div>
          {/* the reported results for the chosen strength, one tap from the original certificate */}
          <div className="mt-4"><ResultSummary compoundId={c.id} name={c.name} strength={c.variants[idx]?.strength ?? c.variants[0].strength} /></div>
          <p className="mt-3 flex items-start gap-2 text-[12px] leading-snug" style={{ color: T.muted }}>
            <Icon d={I.shield} size={14} className="mt-px shrink-0 text-[#2357B5]" /><span><b className="font-semibold" style={{ color: T.ink }}>{PRODUCT_DISCLAIMER}</b> Not for human or veterinary use. Buyers must be 21+.</span>
          </p>

          {/* details */}
          <div className="mt-4 border-t" style={{ borderColor: "rgba(35,87,181,.16)" }}>
            {details.map(([h, body], i) => (
              <details key={h} open={i < 2} className="group border-b" style={{ borderColor: "rgba(35,87,181,.12)" }}>
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 text-[14.5px] font-bold [&::-webkit-details-marker]:hidden" style={{ color: T.ink }}>
                  {h}<span className="grid size-7 place-items-center rounded-full bg-white/80 transition-transform duration-300 group-open:rotate-45" style={{ color: T.teal }}><Icon d={I.plus} size={14} /></span>
                </summary>
                <div className="pb-4 text-[14px] leading-relaxed" style={{ color: T.muted }}>{body}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1320px] px-4" aria-labelledby="v3-related">
          <h2 id="v3-related" className={h2} style={{ color: T.ink }}>Related research compounds</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{related.map((x) => <Card key={x.id} c={x} grid />)}</div>
        </section>
      )}

      {/* sticky mobile buy bar */}
      <div aria-hidden={!bar} className={`fixed inset-x-0 bottom-0 z-[70] border-t bg-white/85 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${bar ? "" : "pointer-events-none translate-y-full"}`} style={{ borderColor: "rgba(7,13,24,.08)" }}>
        <div className="flex items-center gap-3">
          <VialImg src={v.image} alt="" sizes="40px" className="h-12 w-auto" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold" style={{ color: T.ink }}>{c.name} · {v.strength}</p>
            <p className="text-[13px] tabular-nums" style={{ color: T.muted }}>{qty} × {money(v.price)}{freeOf(qty) ? ` · ${freeOf(qty)} free` : ""}</p>
          </div>
          <button tabIndex={bar ? 0 : -1} disabled={!inStock} onClick={doAdd} data-state={state === "ok" ? "ok" : undefined} className="zb zb-sq flex h-12 shrink-0 items-center gap-1.5 px-4 text-[14.5px] font-bold">
            {!inStock ? "Sold out" : state === "ok" ? <>{TICK}Added</> : <><Icon d={I.bag} size={16} />{money(total)}</>}
          </button>
        </div>
      </div>

    </>
  );
}
