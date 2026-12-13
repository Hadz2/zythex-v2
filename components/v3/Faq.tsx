"use client";

// "Questions, answered." Used twice from one answer source (config FAQ):
// a compact homepage section, and the full /faq page with search and category filters.

import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";
import { Contours } from "./Footer";
import { BRAND, FAQ, FAQ_CATS, LINKS, faqSlug } from "./config";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, T, VialImg, h2 } from "./ui";

type CatId = (typeof FAQ_CATS)[number]["id"] | "all";
const catOf = (i: number) => FAQ_CATS.find((c) => (c.qs as readonly number[]).includes(i))!;

function PlusMinus({ on }: { on: boolean }) {
  return (
    <span className="relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300" style={{ background: on ? T.ink : T.mist, color: on ? "#fff" : T.ink }} aria-hidden>
      <span className="absolute h-[1.8px] w-3.5 rounded-full bg-current" />
      <span className="absolute h-3.5 w-[1.8px] rounded-full bg-current transition-transform duration-300" style={{ transform: on ? "scaleY(0)" : "scaleY(1)" }} />
    </span>
  );
}

function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<mark className="rounded bg-[#BFF0E8] px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export function FaqList({ items, query = "", first = 0, links = false }: { items: number[]; query?: string; first?: number | null; links?: boolean }) {
  const [open, setOpen] = useState<number | null>(first);
  const [copied, setCopied] = useState<number | null>(null);
  // deep links: /faq#question-slug opens and scrolls to that question
  const key = items.join(",");
  useEffect(() => {
    if (!links) return;
    const go = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const i = key.split(",").map(Number).find((k) => faqSlug(k) === h);
      if (i === undefined) return;
      setOpen(i);
      setTimeout(() => document.getElementById(h)?.scrollIntoView({ block: "start" }), 60);
    };
    go(); window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [links, key]);
  const copy = (i: number) => {
    const url = `${location.origin}${location.pathname}#${faqSlug(i)}`;
    navigator.clipboard?.writeText(url).then(() => { setCopied(i); setTimeout(() => setCopied(null), 1600); }, () => {});
    history.replaceState(history.state, "", `#${faqSlug(i)}`);
  };
  const reduce = useSafeReduce();
  const uid = useId();
  return (
    <ul className="grid gap-2.5">
      <AnimatePresence initial={false}>
        {items.map((i) => {
          const [q, a] = FAQ[i], on = open === i, cat = catOf(i);
          return (
            <motion.li key={i} id={links ? faqSlug(i) : undefined} layout={!reduce} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22 }} className="rounded-[22px] bg-white transition-shadow duration-300" style={{ boxShadow: on ? "0 18px 40px -26px rgba(11,42,44,.45), inset 0 0 0 1px rgba(14,127,122,.2)" : "inset 0 0 0 1px rgba(11,42,44,.06)" }}>
              <h3>
                <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-controls={`${uid}-a${i}`} id={`${uid}-q${i}`} className="flex min-h-[64px] w-full items-center gap-3.5 px-4 py-3.5 text-left sm:px-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[14px]" style={{ background: on ? "#DDF5EF" : T.mist, color: T.teal }}><Icon d={I[cat.icon]} size={18} /></span>
                  <span className="flex-1 text-[15.5px] font-bold leading-snug sm:text-[16.5px]" style={{ color: T.ink }}><Mark text={q} q={query} /></span>
                  <PlusMinus on={on} />
                </button>
              </h3>
              <div id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                <div className="overflow-hidden" inert={!on}>
                  <p className="pb-5 pl-[72px] pr-5 text-[14.5px] leading-relaxed max-sm:pl-4" style={{ color: T.muted }}><Mark text={a} q={query} /></p>
                  {links && <button onClick={() => copy(i)} className="-mt-2 mb-3 ml-[60px] inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold max-sm:ml-1" style={{ color: T.teal }}><Icon d={copied === i ? I.check : I.doc} size={14} />{copied === i ? "Link copied" : "Copy link to this answer"}</button>}
                </div>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

function Chips({ cat, setCat, counts }: { cat: CatId; setCat: (c: CatId) => void; counts?: Record<string, number> }) {
  const all: { id: CatId; label: string }[] = [{ id: "all", label: "All" }, ...FAQ_CATS.map((c) => ({ id: c.id as CatId, label: c.label }))];
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label="Filter questions by topic">
      {all.map((c) => (
        <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className="h-10 shrink-0 rounded-full px-4 text-[13.5px] font-semibold transition-colors" style={cat === c.id ? { background: T.ink, color: "#fff" } : { background: "#fff", color: T.ink, boxShadow: "inset 0 0 0 1px rgba(11,42,44,.1)" }}>
          {c.label}{counts && <span className="ml-1.5 tabular-nums opacity-60">{counts[c.id] ?? 0}</span>}
        </button>
      ))}
    </div>
  );
}

function Visual() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[300px]">
      <div className="absolute inset-[6%] overflow-hidden rounded-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/c5v/hero/ripple-disc-sm.webp" alt="" width={640} height={640} loading="lazy" className="v3-rotate h-full w-full" style={{ ["--rot" as string]: "90s" }} />
        <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle at 34% 28%, rgba(255,255,255,.5), transparent 50%)" }} />
      </div>
      <div className="absolute inset-0 flex items-end justify-center pb-[14%]">
        <div className="v3-float w-[34%]" style={{ ["--amp" as string]: "7px", ["--dur" as string]: "5s", ["--delay" as string]: "0s" }}>
          <VialImg src="/c5f/vials/ghk-cu-50mg" alt="" sizes="110px" className="h-auto w-full drop-shadow-[0_18px_16px_rgba(11,42,44,.25)]" />
        </div>
      </div>
    </div>
  );
}

export function ContactBlock() {
  return (
    <div className="rounded-[26px] p-5 text-white sm:p-6" style={{ background: `linear-gradient(150deg, ${T.deep} 0%, #0C5654 100%)` }}>
      <p className="flex items-center gap-2 text-[17px] font-extrabold"><Icon d={I.mail} size={18} />Still have questions?</p>
      <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">Email the team with your order number or the compound and lot, and we&apos;ll help.</p>
      <a href={`mailto:${BRAND.email}`} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold" style={{ background: T.aqua, color: T.deep }}>{BRAND.email}</a>
    </div>
  );
}

/** Support card: deep teal with slow flowing contour lines and a clickable address. */
export function SupportCard() {
  return (
    <a href={`mailto:${BRAND.email}`} className="group relative block overflow-hidden rounded-[28px] px-6 py-7 text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.985] sm:px-8"
      style={{ background: "radial-gradient(90% 120% at 100% 100%, rgba(70,220,196,.35) 0%, transparent 55%), linear-gradient(135deg,#0B4B49 0%,#07393A 60%,#062F30 100%)", boxShadow: "0 24px 50px -28px rgba(6,47,48,.7), inset 0 1px 0 rgba(255,255,255,.12)" }}>
      <Contours className="-bottom-6 right-[-12%] h-[200px] w-[70%] opacity-90" count={10} />
      <p className="relative text-[clamp(24px,6.5vw,32px)] font-extrabold tracking-[-0.035em]">Still have questions?</p>
      <p className="relative mt-3 inline-flex items-center gap-3 text-[clamp(17px,4.6vw,21px)] font-semibold text-[#8FF0DD]">
        <Icon d={I.mail} size={22} className="text-white" />{BRAND.email}
        <span className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"><Icon d="M7 17 17 7M8 7h9v9" size={18} /></span>
      </p>
    </a>
  );
}

/** Homepage section: six questions in one frosted panel, then the support card. */
export function FaqSection() {
  const items = FAQ.slice(0, 6).map((_, i) => i);
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} id="faq" className={`v3-faqh relative mx-auto mt-20 max-w-[860px] scroll-mt-24 px-4 sm:mt-28 ${seen ? "is-in" : ""}`} aria-labelledby="v3-faq">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 size-[320px] rounded-full opacity-70 blur-3xl" style={{ background: "radial-gradient(circle,#BFF0E8 0%,transparent 70%)" }} />
      <h2 id="v3-faq" className={`${h2} relative v3-rv`} style={{ color: T.ink }}>Questions, <span style={{ color: T.teal }}>answered.</span></h2>
      <div className="v3-rv relative mt-7 rounded-[30px] p-2.5 sm:p-3" style={{ ["--i" as string]: 1, background: "rgba(255,255,255,.62)", boxShadow: "0 30px 60px -40px rgba(11,42,44,.45), inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 1px rgba(255,255,255,.7)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <ul>
          {items.map((i, k) => {
            const [q, a] = FAQ[i], on = open === i;
            return (
              <li key={i} className="v3-rv" style={{ ["--i" as string]: k + 2 }}>
                <div className={`rounded-[22px] transition-colors duration-300 ${on ? "bg-[#E3F5F1]" : ""}`}>
                <h3>
                  <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-controls={`${uid}-a${i}`} id={`${uid}-q${i}`}
                    className={`flex min-h-[68px] w-full items-center gap-4 px-4 text-left sm:px-6 ${!on && k < items.length - 1 && open !== items[k + 1] ? "" : ""}`}>
                    <span className="flex-1 text-[16.5px] font-bold leading-snug tracking-[-0.015em] sm:text-[18px]" style={{ color: T.ink }}>{q}</span>
                    <span className="relative size-5 shrink-0" style={{ color: T.teal }} aria-hidden>
                      <span className="absolute left-0 top-1/2 h-[2px] w-5 -translate-y-1/2 rounded bg-current" />
                      <span className="absolute left-1/2 top-0 h-5 w-[2px] -translate-x-1/2 rounded bg-current transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: on ? "scaleY(0)" : "scaleY(1)" }} />
                    </span>
                  </button>
                </h3>
                <div id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" style={{ gridTemplateRows: on ? "1fr" : "0fr" }}>
                  <div className="overflow-hidden" inert={!on || undefined}>
                    <p className={`px-4 pb-5 text-[15.5px] leading-relaxed transition-opacity duration-300 sm:px-6 ${on ? "opacity-100" : "opacity-0"}`} style={{ color: "#3D5759" }}>{a}</p>
                  </div>
                </div>
                </div>
                {k < items.length - 1 && <div aria-hidden className={`mx-4 h-px transition-opacity duration-300 sm:mx-6 ${on || open === items[k + 1] ? "opacity-0" : ""}`} style={{ background: "rgba(11,42,44,.1)" }} />}
              </li>
            );
          })}
        </ul>
        <div className="flex justify-center pb-3 pt-4">
          <a href={LINKS.faq} className="group inline-flex h-14 items-center gap-2.5 rounded-full px-8 text-[16px] font-bold transition-[transform,background] duration-200 hover:-translate-y-0.5 active:scale-[.98]" style={{ background: "#DDF3EF", color: T.deep }}>View all FAQs <span className="transition-transform duration-200 group-hover:translate-x-1"><Icon d={I.arrow} size={17} /></span></a>
        </div>
      </div>
      <div className="v3-rv mt-8" style={{ ["--i" as string]: 9 }}><SupportCard /></div>
    </section>
  );
}

/** Full FAQ page body: search plus category filters over the same answers. */
export function FaqPage() {
  const [cat, setCat] = useState<CatId>("all");
  const [raw, setRaw] = useState("");
  const q = useDeferredValue(raw.trim());
  const match = (i: number) => !q || (FAQ[i][0] + " " + FAQ[i][1]).toLowerCase().includes(q.toLowerCase());
  const pool = (c: CatId) => (c === "all" ? FAQ.map((_, i) => i) : [...FAQ_CATS.find((x) => x.id === c)!.qs]);
  const items = pool(cat).filter(match);
  const counts = Object.fromEntries((["all", ...FAQ_CATS.map((c) => c.id)] as CatId[]).map((c) => [c, pool(c).filter(match).length]));
  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-10 sm:pt-16" aria-labelledby="v3-faq-page">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 [&>*]:min-w-0">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 id="v3-faq-page" className="text-[38px] font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-[56px]" style={{ color: T.ink }}>Questions, <span style={{ color: T.teal }}>answered.</span></h1>
          <p className="mt-3 max-w-[400px] text-[16px] leading-relaxed" style={{ color: T.muted }}>Search every answer, filter by topic, or share a link straight to one question.</p>
          <div className="mt-6 hidden lg:block"><Visual /></div>
        </div>
        <div>
          <label htmlFor="v3-faq-search" className="sr-only">Search questions</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" style={{ color: T.muted }}><Icon d={I.search} size={18} /></span>
            <input id="v3-faq-search" type="search" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Search, e.g. shipping, BOGO, certificate" className="h-14 w-full rounded-full bg-white pl-12 pr-5 text-[16px] shadow-[0_10px_30px_-22px_rgba(11,42,44,.5)] outline-none ring-1 ring-[rgba(11,42,44,.08)] focus:ring-2 focus:ring-[#0E7F7A]" style={{ color: T.ink }} />
          </div>
          <div className="mt-4"><Chips cat={cat} setCat={setCat} counts={counts} /></div>
          <p className="mt-4 text-[13px]" style={{ color: T.muted }} aria-live="polite">{items.length} {items.length === 1 ? "question" : "questions"}{q ? ` matching "${q}"` : ""}</p>
          <div className="mt-3">
            {items.length ? <FaqList key={cat + q} items={items} query={q} first={items[0] ?? null} links /> : (
              <div className="rounded-[22px] bg-white p-6 text-[15px]" style={{ color: T.muted }}>No questions match &ldquo;{q}&rdquo;. Try another word, or email <a className="font-semibold underline" style={{ color: T.teal }} href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.</div>
            )}
          </div>
          <div className="mt-8"><SupportCard /></div>
        </div>
      </div>
    </section>
  );
}
