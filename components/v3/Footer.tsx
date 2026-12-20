"use client";

// Site footer: newsletter (real lot-alert list on the live site), contact, link columns (accordions on
// phones), legal lines, and the oversized Zythex wordmark with a travelling reflection.
// Also exports Contours, the slow flowing line art reused by the FAQ support card.

import { useEffect, useRef, useState } from "react";
import { BRAND, FOOTER_DISCLAIMER, LINKS } from "./config";
import { WP, wpData } from "./site";
import { Particles } from "./Particles";
import { I, Icon, Logo, T } from "./ui";

/** Slow, flowing contour lines (SVG strokes drifting with a CSS transform). Decorative only. */
export function Contours({ className = "", count = 14, tone = "#CDDDFC" }: { className?: string; count?: number; tone?: string }) {
  const lines = Array.from({ length: count }, (_, i) => {
    const o = i * 9;
    return `M-40 ${210 + o * 0.6} C 120 ${160 + o}, 220 ${300 - o * 0.4}, 360 ${210 + o * 0.3} S 560 ${90 + o * 0.9}, 700 ${140 + o * 0.5}`;
  });
  return (
    <svg aria-hidden viewBox="0 0 660 360" preserveAspectRatio="xMaxYMid slice" className={`v3-contours pointer-events-none absolute ${className}`}>
      <defs>
        <linearGradient id="v3-cg" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={tone} stopOpacity="0" />
          <stop offset=".45" stopColor={tone} stopOpacity=".55" />
          <stop offset="1" stopColor={tone} stopOpacity=".12" />
        </linearGradient>
      </defs>
      <g className="v3-contours-a">{lines.map((d, i) => <path key={i} d={d} fill="none" stroke="url(#v3-cg)" strokeWidth={i % 4 === 0 ? 1.1 : 0.7} />)}</g>
    </svg>
  );
}

const COLS: [string, [string, string][]][] = [
  ["Shop", [["All products", LINKS.shop], ["Lab results", LINKS.labResults], ["Mix & Match", LINKS.mixMatch], ["Membership", LINKS.membership]]],
  ["Company", [["About", LINKS.about], ["Quality standards", LINKS.quality], ["Research notes", LINKS.research], ["Contact", LINKS.contact]]],
  ["Help", [["FAQ", LINKS.faq], ["Shipping and handling", LINKS.shipping], ["Returns and refunds", LINKS.returns], ["Order status", LINKS.orderStatus], ["My account", LINKS.account]]],
  ["Policies", [["Terms of service", LINKS.terms], ["Privacy policy", LINKS.privacy], ["Research use policy", LINKS.researchUse]]],
];

function Newsletter() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("Unsubscribe anytime.");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { setMsg("Enter a valid email address."); return; }
    const d = wpData();
    if (!WP || !d) { setMsg("Design preview: sign-up is not connected here, so nothing was sent."); return; }
    setBusy(true);
    try {
      const fd = new FormData(); fd.append("action", "zx_alert"); fd.append("email", v);
      const j = await (await fetch(d.ajax, { method: "POST", body: fd, credentials: "same-origin" })).json();
      setMsg(j?.msg || (j?.ok ? "You are on the list." : "Something went wrong. Please try again."));
      if (j?.ok) setEmail("");
    } catch { setMsg("Could not reach the server. Please try again."); }
    setBusy(false);
  };
  return (
    <div className="relative">
      <p className="flex items-center gap-2.5 text-[14.5px] font-semibold text-[#78ABED]"><span className="size-2.5 rounded-full bg-[#C2D6FE] shadow-[0_0_12px_#C2D6FE]" />{BRAND.newsletter.name}</p>
      <h2 className="mt-3 text-[clamp(38px,10vw,64px)] font-extrabold leading-[.98] tracking-[-0.05em]">Stay ahead of <span className="text-[#78ABED]">the curve.</span></h2>
      <p className="mt-3 max-w-[440px] text-[16px] leading-snug text-[#C7D0DE]">New compounds, restocks and lab report updates, by email.</p>
      <form onSubmit={submit} noValidate className="mt-6 max-w-[560px]">
        <label htmlFor="v3-email" className="sr-only">Email address</label>
        <div className="flex h-[60px] items-center gap-2 rounded-full bg-white/[.07] pl-5 pr-1.5 ring-1 ring-white/20 backdrop-blur-md focus-within:ring-[#78ABED]/70" style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,.14)" }}>
          <Icon d={I.mail} size={20} className="shrink-0 text-white/80" />
          <input id="v3-email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-white placeholder:text-white/55 focus:outline-none" />
          <button disabled={busy} className="group flex h-12 shrink-0 items-center gap-1.5 rounded-full px-5 text-[15px] font-bold transition-[transform,filter] duration-150 hover:brightness-105 active:scale-[.97] disabled:opacity-70" style={{ background: "#fff", color: "#000" }}>
            {busy ? "Joining…" : "Join the list"}
            <span className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"><Icon d="M7 17 17 7M8 7h9v9" size={16} /></span>
          </button>
        </div>
        <p className="mt-2.5 min-h-5 px-2 text-[13px] text-white/70" aria-live="polite">{msg}</p>
      </form>
    </div>
  );
}

function Accordion({ title, links }: { title: string; links: [string, string][] }) {
  const [open, setOpen] = useState(false);
  const id = `ft-${title.toLowerCase()}`;
  return (
    <div className="border-b border-white/[.14]">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id} className="flex h-[62px] w-full items-center justify-between text-left text-[20px] font-bold">
        {title}
        <span className="relative size-5 text-[#78ABED]" aria-hidden>
          <span className="absolute left-0 top-1/2 h-[2px] w-5 -translate-y-1/2 rounded bg-current" />
          <span className={`absolute left-1/2 top-0 h-5 w-[2px] -translate-x-1/2 rounded bg-current transition-transform duration-300 ${open ? "scale-y-0" : ""}`} />
        </span>
      </button>
      <div id={id} className="grid transition-[grid-template-rows] duration-[280ms] ease-[cubic-bezier(.22,1,.36,1)]" style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <ul className="overflow-hidden" inert={!open || undefined}>
          {links.map(([l, h]) => <li key={l}><a href={h} className="block py-2 text-[15.5px] text-[#C7D0DE] hover:text-[#91BEFF]">{l}</a></li>)}
          <li className="h-3" />
        </ul>
      </div>
    </div>
  );
}

/** The oversized wordmark: the official lettering (the "Zythex" paths of the logo), gradient filled,
 *  with a reflection that crosses it every few seconds. Reveals once when scrolled into view. */
const WORD = [
  "M40 156H287V219L137 428H288V501H30V438L180 229H40Z",
  "M279 253H364L415 391L466 253H548L433 528Q408 588 344 588Q318 588 297 584V513Q351 524 366 493L370 484Z",
  "M559 178H638V253H692V321H638V399Q638 438 692 429V499Q669 506 643 506Q559 506 559 424V321H533L559 259Z",
  "M711 156H790V275Q820 247 866 247C921 247 958 287 958 347V501H876V366Q876 322 836 322Q791 322 791 372V501H711Z",
  "M1234 402H1049C1060 450 1134 456 1158 413L1229 435C1207 481 1162 508 1102 508C1021 508 966 453 966 378C966 302 1023 247 1101 247C1188 247 1244 308 1234 402ZM1049 348H1154C1143 299 1062 299 1049 348Z",
  "M1211 253H1310L1359 317L1409 253H1506L1412 374L1512 501H1409L1357 433L1305 501H1204L1303 375Z",
];
function Wordmark() {
  const ref = useRef<SVGSVGElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} aria-hidden viewBox="22 150 1496 442" className={`v3-word block h-auto w-full ${seen ? "is-in" : ""}`}>
      <defs>
        <linearGradient id="v3-wg" x1="0" x2="0" y1="150" y2="590" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#91BEFF" stopOpacity=".95" />
          <stop offset=".55" stopColor="#356BC0" stopOpacity=".7" />
          <stop offset="1" stopColor="#0B1630" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="v3-wshine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="v3-wclip">{WORD.map((d) => <path key={d} d={d} />)}</clipPath>
      </defs>
      <g fill="url(#v3-wg)" fillRule="evenodd">{WORD.map((d) => <path key={d} d={d} />)}</g>
      <g clipPath="url(#v3-wclip)"><rect className="v3-word-shine" x="-400" y="140" width="320" height="460" fill="url(#v3-wshine)" transform="skewX(-18)" /></g>
    </svg>
  );
}

export function Footer() {
  const tel = `tel:+1${BRAND.phone.replace(/\D/g, "")}`;
  return (
    <footer className="relative mt-24 overflow-hidden rounded-t-[34px] text-white sm:mt-32" style={{ background: "radial-gradient(70% 50% at 100% 0%, rgba(35,87,181,.3) 0%, rgba(35,87,181,0) 65%), #070D18" }}>
      <Contours className="right-[-8%] top-0 h-[360px] w-[78%] opacity-80 sm:w-[60%]" count={16} />
      <Particles />
      <div className="relative mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 sm:pt-20">
        <Newsletter />
        <div className="mt-8 border-t border-white/[.14] pt-8 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-12">
          <div>
            <div className="flex items-center justify-between">
              <a href={LINKS.home} aria-label="Zythex Labs home"><Logo light className="h-[44px] w-auto sm:h-[52px]" /></a>
              <button onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} aria-label="Back to top"
                className="grid size-14 place-items-center rounded-full bg-black/40 ring-1 ring-white/70 transition-[transform,background] duration-200 hover:-translate-y-0.5 hover:bg-black/60 active:scale-95 lg:hidden"><Icon d="M12 19V5M5 12l7-7 7 7" size={22} /></button>
            </div>
            <ul className="mt-6 grid gap-3 text-[16.5px]">
              <li><a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-3.5 hover:text-[#91BEFF]"><Icon d={I.mail} size={22} className="text-[#78ABED]" />{BRAND.email}</a></li>
              <li><a href={tel} className="inline-flex items-center gap-3.5 hover:text-[#91BEFF]"><Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" size={22} className="text-[#78ABED]" />{BRAND.phone}</a></li>
              <li className="pl-[36px] text-[13.5px] text-[#C7D0DE]">{BRAND.hours}</li>
            </ul>
          </div>
          {/* phones: accordions; desktop: columns */}
          <nav aria-label="Footer" className="mt-8 border-t border-white/[.14] lg:hidden">
            {COLS.map(([h, links]) => <Accordion key={h} title={h} links={links.filter(([, href]) => href)} />)}
          </nav>
          <nav aria-label="Footer" className="hidden grid-cols-4 gap-8 lg:grid">
            {COLS.map(([h, links]) => (
              <div key={h}>
                <p className="text-[15px] font-bold text-white">{h}</p>
                <ul className="mt-3 grid gap-1">{links.filter(([, href]) => href).map(([l, href]) => <li key={l}><a href={href} className="inline-block py-1.5 text-[14.5px] text-[#C7D0DE] transition-colors hover:text-[#91BEFF]">{l}</a></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-8 grid gap-3 text-[13.5px] leading-relaxed text-[#C7D0DE] lg:mt-12 lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div className="grid max-w-[760px] gap-3">
            <p className="font-semibold text-white">{FOOTER_DISCLAIMER}</p>
            <p>Not for human or veterinary use. Buyers must be 21 or older.</p>
            <p>These statements have not been evaluated by the Food and Drug Administration. These products are not intended to diagnose, treat, cure or prevent any disease.</p>
          </div>
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" className="hidden size-14 shrink-0 place-items-center rounded-full bg-black/40 ring-1 ring-white/70 transition-[transform,background] duration-200 hover:-translate-y-0.5 hover:bg-black/60 lg:grid"><Icon d="M12 19V5M5 12l7-7 7 7" size={22} /></button>
        </div>
      </div>
      <div className="relative mx-auto mt-8 max-w-[1500px] px-4 sm:px-6"><Wordmark /></div>
      <div className="relative px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-4 text-center">
        <p className="text-[14px] text-white/90">© 2026 {BRAND.legal}. All rights reserved.</p>
        <p className="mt-1.5 text-[11.5px] tracking-[.01em] text-white/60">{BRAND.address}</p>
      </div>
    </footer>
  );
}
