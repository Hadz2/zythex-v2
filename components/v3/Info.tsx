"use client";

// Content pages of the v3 build. Every fact shown comes from config.ts; nothing new is claimed.

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BRAND, CATALOG, FAQ, LINKS, PLANS, SALE, SHIPPING, VOLUME, faqSlug, money } from "./config";
import { Card } from "./Final";
import { RewardFace } from "./LaunchCase";
import { MixMatch } from "./MixMatch";
import { openLaunchCase } from "./MobileMenu";
import { DemoNote, PageHeader } from "./PageHeader";
import { Pouch } from "./Pouch";
import { CAMPAIGN, RARITY_LABEL, REWARDS } from "./reward.config";
import { I, Icon, T, VialImg, h2 } from "./ui";

const wrap = "mx-auto max-w-[1320px] px-4";
const card = "rounded-[26px] bg-white p-6 sm:p-7";
const ring = { boxShadow: "inset 0 0 0 1px rgba(11,42,44,.06), 0 20px 40px -34px rgba(11,42,44,.5)" };

function Tile({ icon, title, children }: { icon: string; title: string; children: ReactNode }) {
  return (
    <div className={card} style={ring}>
      <span className="grid size-11 place-items-center rounded-2xl" style={{ background: T.mist, color: T.teal }}><Icon d={icon} size={20} /></span>
      <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.02em]" style={{ color: T.ink }}>{title}</h3>
      <div className="mt-2 text-[14.5px] leading-relaxed" style={{ color: T.muted }}>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Mix & Match */

export function MixMatchPage() {
  return (
    <>
      <PageHeader icon={I.mix} eyebrow="Mix & Match" title="Build your own set" sub="Fill the tray with any three peptides and add them together. Volume pricing for larger orders is a separate offer." vials={["tb-500", "bpc-157", "mots-c", "ghk-cu"]} compact />
      <MixMatch />
      <section className={`${wrap} mt-20`} aria-labelledby="v3-volume">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 id="v3-volume" className={h2} style={{ color: T.ink }}>Volume pricing</h2>
            <p className="mt-3 max-w-[440px] text-[15.5px] leading-relaxed" style={{ color: T.muted }}>For larger research orders, pricing will drop as quantity rises. The tiers below are being finalised and are not live yet.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {VOLUME.tiers.map((t) => (
              <div key={t.min} className={card} style={ring}>
                <p className="text-[13px] font-bold" style={{ color: T.teal }}>{t.min}+ units</p>
                <p className="mt-2 text-[28px] font-extrabold tracking-[-0.04em]" style={{ color: T.ink }}>{t.pct == null ? "TBA" : `${t.pct}% off`}</p>
                <p className="mt-1 text-[13px]" style={{ color: T.muted }}>{t.pct == null ? "Discount to be announced" : "Per unit"}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Tile icon={I.mix} title="Mix & Match">Choose any three in-stock peptides, each in the strength you need, at standard prices. {SALE.active ? "Matching vials still get BOGO in the cart." : ""}</Tile>
          <Tile icon={I.grid} title="Volume pricing">A per-unit discount once an order reaches a quantity tier. {VOLUME.live ? "" : "Coming soon."}</Tile>
        </div>
        <p className="mt-5 flex items-center gap-2.5 rounded-[20px] px-5 py-4 text-[14.5px] font-semibold" style={{ background: "#DDF5EF", color: T.ink }}><Icon d={I.shield} size={18} className="shrink-0 text-[#0E7F7A]" />Offers don&apos;t stack: an item gets either BOGO or volume pricing, never both.</p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Membership */

export function MembershipPage() {
  return (
    <>
      <PageHeader icon={I.star} eyebrow="Membership" title="Zythex Plus & Elite" sub="Two memberships for labs that order often. Joining opens soon: billing isn't switched on in this preview." vials={["zl-r3", "glow", "ghk-cu", "zl-t2"]} compact />
      <section className={`${wrap} mt-10`} aria-label="Plans">
        <div className="mx-auto grid max-w-[920px] gap-4 md:grid-cols-2">
          {PLANS.map((p, i) => (
            <div key={p.id} className="relative flex flex-col overflow-hidden rounded-[30px] p-7 sm:p-8" style={i ? { background: `linear-gradient(150deg, ${T.deep} 0%, #0B2A2C 100%)`, color: "#fff" } : { background: "#fff", ...ring }}>
              {i === 1 && <div className="pointer-events-none absolute -right-16 -top-16 size-[260px] rounded-full opacity-40 blur-2xl" style={{ background: "radial-gradient(circle, #8FD9CF, transparent 60%)" }} />}
              <p className="relative text-[15px] font-bold" style={{ color: i ? T.aqua : T.teal }}>{p.name}</p>
              <p className="relative mt-2 text-[44px] font-extrabold tracking-[-0.05em]">{money(p.price)}<span className="text-[16px] font-semibold opacity-60">/mo</span></p>
              <ul className="relative mt-5 grid flex-1 gap-2.5 text-[15px]">
                {p.perks.map((x) => <li key={x} className="flex items-start gap-2.5"><Icon d={I.check} size={18} className={`mt-0.5 shrink-0 ${i ? "text-[#8FD9CF]" : "text-[#0E7F7A]"}`} />{x}</li>)}
              </ul>
              {p.note && <p className="relative mt-4 text-[13px] opacity-70">{p.note}</p>}
              <button disabled className="relative mt-6 h-13 rounded-full py-3.5 text-[15px] font-bold opacity-80" style={i ? { background: T.aqua, color: T.deep } : { background: T.ink, color: "#fff" }}>Coming soon</button>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-[620px] text-center text-[13px]" style={{ color: T.muted }}>Prices and benefits are planned and may change before launch. Points and member pricing are not active yet. No payment is taken on this page.</p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Launch Case page */

export function LaunchCasePage() {
  return (
    <>
      <PageHeader icon={I.case} eyebrow="Preview" title="The Zythex Launch Case" sub="Swipe to unlock the case and reveal one of five rewards. This is a design preview: nothing is issued." vials={["ghk-cu", "zythex-h2o", "bpc-157", "zl-r3"]}>
        <button onClick={openLaunchCase} className="inline-flex h-14 items-center gap-3 rounded-full pl-6 pr-2 text-[15px] font-bold text-white" style={{ background: T.ink }}>
          Open the Launch Case<span className="grid size-10 place-items-center rounded-full" style={{ background: T.aqua, color: T.ink }}><Icon d={I.case} size={17} /></span>
        </button>
      </PageHeader>
      <section className={`${wrap} mt-14`} aria-labelledby="v3-pool">
        <h2 id="v3-pool" className={h2} style={{ color: T.ink }}>The reward pool</h2>
        <p className="mt-3 max-w-[560px] text-[15.5px]" style={{ color: T.muted }}>Each reward has a rarity and its own finish. Gold is reserved for the legendary voucher.</p>
        <ul className="mt-7 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-5">
          {REWARDS.map((r) => (
            <li key={r.id} className="rounded-[24px] bg-white p-3" style={ring}>
              <div className="relative aspect-[1.58/1]"><RewardFace r={r} /></div>
              <p className="mt-3 px-1 text-[15px] font-bold" style={{ color: T.ink }}>{r.title}</p>
              <p className="px-1 text-[13px]" style={{ color: T.muted }}>{RARITY_LABEL[r.rarity]} · {CAMPAIGN.oddsPending ? "Odds pending" : ""}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Tile icon={I.shield} title="Decided first">The reward is chosen before the reveal starts. The animation only shows it; nothing you do changes it.</Tile>
          <Tile icon={I.help} title="Odds published">Final odds and rules will be published here before any live campaign. They are pending review.</Tile>
          <Tile icon={I.x} title="Nothing issued">This preview does not issue, store or redeem rewards. There is no purchase, prize or credit attached.</Tile>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Contact */

export function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHeader icon={I.mail} eyebrow="Contact" title="How can we help?" sub="Questions about an order, a compound or a lab report: send your order number or the lot printed on your vial." compact />
      <section className={`${wrap} mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]`}>
        <div className="grid content-start gap-4">
          <Tile icon={I.mail} title="Email"><a href={`mailto:${BRAND.email}`} className="font-semibold underline underline-offset-2" style={{ color: T.teal }}>{BRAND.email}</a></Tile>
          <Tile icon={I.help} title="Phone"><a href={`tel:+1${BRAND.phone.replace(/\D/g, "")}`} className="font-semibold underline underline-offset-2" style={{ color: T.teal }}>{BRAND.phone}</a></Tile>
          <Tile icon={I.box} title="Mailing address"><address className="not-italic">{BRAND.legal}<br />{BRAND.address}</address></Tile>
          <a href={LINKS.faq} className="inline-flex h-12 items-center gap-2 self-start rounded-full bg-white px-6 text-[14.5px] font-bold shadow-sm" style={{ color: T.ink }}>Browse the FAQ <Icon d={I.arrow} size={15} /></a>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className={card} style={ring}>
          <h2 className="text-[24px] font-extrabold tracking-[-0.03em]" style={{ color: T.ink }}>Send a message</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field id="c-name" label="Name" autoComplete="name" />
            <Field id="c-email" label="Email" type="email" autoComplete="email" />
            <Field id="c-order" label="Order number (optional)" required={false} />
            <Field id="c-lot" label="Lot number (optional)" required={false} />
          </div>
          <label htmlFor="c-msg" className="mt-4 block text-[14px] font-bold" style={{ color: T.ink }}>Message</label>
          <textarea id="c-msg" required rows={5} className="mt-1.5 w-full rounded-2xl border bg-white p-4 text-[16px] outline-none focus:border-[#0E7F7A]" style={{ borderColor: "rgba(11,42,44,.14)", color: T.ink }} />
          <button className="mt-5 h-13 w-full rounded-full py-3.5 text-[15px] font-bold text-white sm:w-auto sm:px-8" style={{ background: T.ink }}>Send message</button>
          <p className="mt-3 min-h-5 text-[13px]" aria-live="polite" style={{ color: sent ? T.teal : T.muted }}>{sent ? "Preview only: the form isn't connected yet, so nothing was sent. Please email us instead." : "We use your details only to reply."}</p>
        </form>
      </section>
    </>
  );
}

export function Field({ id, label, type = "text", autoComplete, required = true, defaultValue }: { id: string; label: string; type?: string; autoComplete?: string; required?: boolean; defaultValue?: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-bold" style={{ color: T.ink }}>{label}</label>
      <input id={id} type={type} required={required} autoComplete={autoComplete} defaultValue={defaultValue} className="mt-1.5 h-12 w-full rounded-2xl border bg-white px-4 text-[16px] outline-none focus:border-[#0E7F7A] focus:shadow-[0_0_0_4px_rgba(14,127,122,.12)]" style={{ borderColor: "rgba(11,42,44,.14)", color: T.ink }} />
    </div>
  );
}

/* ------------------------------------------------------------------ Shipping */

export function ShippingPage() {
  const hour = SHIPPING.cutoffHour > 12 ? `${SHIPPING.cutoffHour - 12} PM` : `${SHIPPING.cutoffHour} AM`;
  return (
    <>
      <PageHeader icon={I.truck} eyebrow="Shipping & Delivery" title="From our lab to yours" sub={`Orders placed before ${hour} Central, Monday to Friday, ship the same business day.`} vials={["bpc-157", "tb-500", "ghk-cu", "zl-r3"]} compact />
      <section className={`${wrap} mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
        <Tile icon={I.clock} title={`Same-day before ${hour} CT`}>Later orders, and orders on weekends, ship the next business day.</Tile>
        <Tile icon={I.truck} title={SHIPPING.carriers.join(" or ")}>{SHIPPING.region}. Delivery usually takes {SHIPPING.delivery}. A tracking link is emailed when the label is created.</Tile>
        <Tile icon={I.tag} title={`Free over $${SHIPPING.freeOver}`}>Otherwise a flat ${SHIPPING.flat}. Packages are insured up to ${SHIPPING.insurance}.</Tile>
      </section>
      <Pouch />
    </>
  );
}

/* ------------------------------------------------------------------ Returns */

export function ReturnsPage() {
  const rows: [string, string, string][] = [
    [I.x, "Cancel before shipping", "Cancel for a full refund until the shipping label is created."],
    [I.box, "Wrong item", "Report it within 14 days and we'll send the right item."],
    [I.shield, "Broken or compromised vial", "Report it within 7 days of delivery with a photo."],
    [I.doc, "Certificate discrepancy", "If a verified report doesn't match your lot, report it within 30 days for a refund or replacement."],
  ];
  return (
    <>
      <PageHeader icon={I.box} eyebrow="Returns & Refunds" title="If something isn't right" sub="Sales are final, with the exceptions below." compact />
      <section className={`${wrap} mt-10`}>
        <div className="grid gap-4 sm:grid-cols-2">{rows.map(([i, t, b]) => <Tile key={t} icon={i} title={t}>{b}</Tile>)}</div>
        <p className="mt-6 rounded-[20px] bg-white px-5 py-4 text-[14.5px]" style={{ color: T.muted, ...ring }}>Opened, reconstituted or improperly stored items can&apos;t be returned. To start a claim, email <a href={`mailto:${BRAND.email}`} className="font-semibold underline" style={{ color: T.teal }}>{BRAND.email}</a> with your order number.</p>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ About */

export function AboutPage() {
  return (
    <>
      <PageHeader icon={I.vial} eyebrow="About" title="Research compounds, documented" sub={`${BRAND.legal} supplies research peptides and lab supplies to researchers in the United States.`} compact />
      <section className={`${wrap} mt-10 grid gap-4 md:grid-cols-3`}>
        <Tile icon={I.doc} title="A report for every lot">Each compound is matched to a lab report for its current lot, listed on the Lab Results page.</Tile>
        <Tile icon={I.box} title="Packed with care">Vials are sealed in a branded Zythex pouch, then packed in a plain, discreet mailer.</Tile>
        <Tile icon={I.shield} title="Research use only">Every product is for laboratory research. Not for human or veterinary use. Buyers must be 21 or older.</Tile>
      </section>
      <section className={`${wrap} mt-16`}>
        <h2 className={h2} style={{ color: T.ink }}>Popular compounds</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{["bpc-157", "ghk-cu", "zl-r3", "tb-500"].map((id) => <Card key={id} c={CATALOG.find((c) => c.id === id)!} grid />)}</div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Order tracking (demo) */

export function TrackPage() {
  const [shown, setShown] = useState(false);
  const steps = ["Order placed", "Payment confirmed", "Packed", "Shipped", "Delivered"];
  return (
    <>
      <PageHeader icon={I.truck} eyebrow="Order tracking" title="Where's my order?" sub="Enter your order number and the email you ordered with." compact />
      <section className={`${wrap} mt-10 grid gap-6 lg:grid-cols-[1fr_1.1fr]`}>
        <form onSubmit={(e) => { e.preventDefault(); setShown(true); }} className={card} style={ring}>
          <div className="grid gap-4">
            <Field id="t-order" label="Order number" />
            <Field id="t-email" label="Email" type="email" autoComplete="email" />
          </div>
          <button className="mt-5 h-12 w-full rounded-full text-[15px] font-bold text-white" style={{ background: T.ink }}>Track order</button>
        </form>
        <div className={card} style={ring} aria-live="polite">
          {shown ? (
            <>
              <p className="inline-flex rounded-full px-3 py-1 text-[12.5px] font-bold" style={{ background: "#FFF4E5", color: "#8A4B00" }}>Example only: tracking isn&apos;t connected in this preview</p>
              <ol className="mt-5 grid gap-0">
                {steps.map((s, i) => (
                  <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < steps.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-0.5" style={{ background: i < 3 ? T.teal : T.line }} />}
                    <span className="relative grid size-8 shrink-0 place-items-center rounded-full" style={i < 4 ? { background: T.teal, color: "#fff" } : { background: T.mist, color: T.muted }}>{i < 4 ? <Icon d={I.check} size={15} /> : i + 1}</span>
                    <p className="pt-1 text-[15px] font-semibold" style={{ color: i < 4 ? T.ink : T.muted }}>{s}</p>
                  </li>
                ))}
              </ol>
            </>
          ) : <p className="text-[15px]" style={{ color: T.muted }}>Your order&apos;s progress will appear here. You can also follow the tracking link emailed when your label is created.</p>}
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ Search */

export function SearchPage() {
  const [q, setQ] = useState("");
  useEffect(() => { setQ(new URLSearchParams(location.search).get("q") ?? ""); }, []);
  const s = q.trim().toLowerCase();
  const prods = useMemo(() => (s ? CATALOG.filter((c) => c.name.toLowerCase().includes(s) || c.lot.code.toLowerCase().includes(s)) : []), [s]);
  const faqs = useMemo(() => (s ? FAQ.map((f, i) => [f, i] as const).filter(([[a, b]]) => (a + " " + b).toLowerCase().includes(s)) : []), [s]);
  const none = s && !prods.length && !faqs.length;
  return (
    <>
      <PageHeader icon={I.search} eyebrow="Search" title={s ? <>Results for “{q.trim()}”</> : "Search Zythex"} compact>
        <form onSubmit={(e) => { e.preventDefault(); history.replaceState(history.state, "", `?q=${encodeURIComponent(q.trim())}`); }} className="relative mx-auto max-w-[520px]" role="search">
          <label htmlFor="v3-search" className="sr-only">Search compounds, lots and questions</label>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={18} /></span>
          <input id="v3-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Compound, lot number or question" className="h-14 w-full rounded-full bg-white pl-12 pr-5 text-[16px] shadow-sm outline-none ring-1 ring-[rgba(11,42,44,.08)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
        </form>
      </PageHeader>
      <section className={`${wrap} mt-10`} aria-live="polite">
        {!s && <Suggest />}
        {none && (
          <div className="rounded-[28px] bg-white px-6 py-12 text-center" style={ring}>
            <p className="text-[20px] font-extrabold" style={{ color: T.ink }}>Nothing matches “{q.trim()}”</p>
            <p className="mx-auto mt-2 max-w-[380px] text-[14.5px]" style={{ color: T.muted }}>Try a compound name like BPC-157, a lot number from your vial, or a topic like shipping.</p>
            <div className="mt-6"><Suggest /></div>
          </div>
        )}
        {prods.length > 0 && (
          <>
            <h2 className="text-[22px] font-extrabold" style={{ color: T.ink }}>Compounds <span className="font-semibold opacity-50">{prods.length}</span></h2>
            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">{prods.map((c) => <Card key={c.id} c={c} grid />)}</div>
          </>
        )}
        {faqs.length > 0 && (
          <>
            <h2 className="mt-12 text-[22px] font-extrabold" style={{ color: T.ink }}>Questions <span className="font-semibold opacity-50">{faqs.length}</span></h2>
            <ul className="mt-4 grid gap-2.5">
              {faqs.map(([[a, b], i]) => (
                <li key={i}><a href={`${LINKS.faq}#${faqSlug(i)}`} className="block rounded-[20px] bg-white p-5" style={ring}><b className="text-[16px]" style={{ color: T.ink }}>{a}</b><span className="mt-1 line-clamp-2 block text-[14px]" style={{ color: T.muted }}>{b}</span></a></li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}

function Suggest() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {[["Shop all", LINKS.shop], ["Lab results", LINKS.labResults], ["Shipping", LINKS.shipping], ["FAQ", LINKS.faq]].map(([l, h]) => (
        <a key={l} href={h} className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[14px] font-semibold shadow-sm" style={{ color: T.ink }}>{l}</a>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ 404 */

export function NotFoundBody() {
  return (
    <section className={`${wrap} pt-8`}>
      <div className="relative overflow-hidden rounded-[36px] px-6 py-16 text-center sm:py-24" style={{ background: "linear-gradient(180deg,#E9F7F4 0%,#D6EFEA 100%)" }}>
        <div className="mx-auto w-[90px] rotate-[-12deg] opacity-90"><div className="v3-float" style={{ ["--amp" as string]: "8px", ["--dur" as string]: "5s", ["--delay" as string]: "0s" }}><VialImg src="/c5f/vials/bpc-157-10mg" alt="" className="h-auto w-full drop-shadow-[0_18px_16px_rgba(11,42,44,.22)]" /></div></div>
        <p className="mt-6 text-[14px] font-bold" style={{ color: T.teal }}>Error 404</p>
        <h1 className="mt-2 text-[clamp(32px,8vw,56px)] font-extrabold leading-[1.02] tracking-[-0.05em]" style={{ color: T.ink }}>This page isn&apos;t on the shelf</h1>
        <p className="mx-auto mt-3 max-w-[420px] text-[16px]" style={{ color: T.muted }}>The link may be old or mistyped. Try one of these instead.</p>
        <div className="mt-7"><Suggest /></div>
      </div>
    </section>
  );
}

export const icons = I;
