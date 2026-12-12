"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { EASE, Reveal } from "@/components/fx";
import { Vial, type VialSkin } from "@/components/Vial";
import { C, Logo as TideLogo, skinFor as tideSkin } from "@/components/c1/Tide";
import { G, Logo as GroveLogo, skinFor as groveSkin } from "@/components/c2/Grove";
import { D, Logo as DayLogo, skin as daySkin } from "@/components/c3/Daybreak";
import { byId } from "@/lib/products";
import { Logo as RefinedLogo, T } from "@/components/c4/Brand";
import { skinFor as refinedSkin } from "@/components/c4/TideRefined";
import { signatureSkin } from "@/components/c5/Signature";

type Concept = {
  n: number;
  /** preview file prefix and element ids; defaults to c{n} */
  slug?: string;
  /** heading label; defaults to "Concept {n}" */
  label?: string;
  href: string;
  name: string;
  line: string;
  aligned: string;
  font: string;
  fontVar: string;
  palette: [string, string][];
  logo: ReactNode;
  logoBg: string;
  stage: string;
  vials: VialSkin[];
  motion: string[];
  packaging: string;
};

const trio = [byId("tb-500"), byId("ghk-cu"), byId("bpc-157")];

const concepts: Concept[] = [
  {
    n: 5, slug: "c5r", label: "Concept 5 Refined · round 4", href: "/concept-5-refined", name: "Signature Refined",
    line: "Round 4. Concept 5 kept as it was, with a three-slot category rack, a scroll-driven unboxing, a shipping section, an order journey and a reusable campaign card.",
    aligned: "Everything from Concept 5 stays: palette, type, floating nav, hero, cards, carousel, certificates, volume tiers, FAQ and footer. The rack now holds All compounds, Peptides and Lab supplies, and filters the products right below it. The colour and label explainers are gone. No WebGL.",
    font: "Plus Jakarta Sans", fontVar: "var(--font-jakarta)",
    palette: [["Deep teal", C.tealDeep], ["Ink", C.ink], ["Teal", C.teal], ["Aqua", C.aqua], ["Mist", C.mist], ["White", "#FFFFFF"]],
    logo: <TideLogo />, logoBg: "#fff", stage: "linear-gradient(160deg,#F7FBFB,#CFEAE5)",
    vials: trio.map(signatureSkin),
    packaging: "The same teal label on every vial, plus a concept mailer: deep-teal box, printed lid inside, branded tissue, a moulded insert, a thank-you card and a sample shipping label.",
    motion: ["Sample rack: the chosen vial rises on a spring, the rest settle", "Unboxing told by scroll: lid, tissue, vials, card, label, close", "Order journey with a drawn delivery route", "Campaign art with pointer parallax on desktop"],
  },
  {
    n: 5, href: "/concept-5", name: "Zythex Signature",
    line: "Round 3. The original Tide storefront as the foundation, with Grove's shopping experience, mockups and motion built into it.",
    aligned: "Tide keeps the palette, typeface, floating navigation, multi-vial hero and soft dimensional light. Grove brings the product cards, carousel, promo cards, alternating story rows, expandable certificate cards, volume tiers and the oversized footer wordmark. New: a sample-rack category picker and one teal label for the whole range. No WebGL.",
    font: "Plus Jakarta Sans", fontVar: "var(--font-jakarta)",
    palette: [["Deep teal", C.tealDeep], ["Ink", C.ink], ["Teal", C.teal], ["Aqua", C.aqua], ["Mist", C.mist], ["White", "#FFFFFF"]],
    logo: <TideLogo />, logoBg: "#fff", stage: "linear-gradient(160deg,#F7FBFB,#CFEAE5)",
    vials: trio.map(signatureSkin),
    packaging: "Frosted glass, white label with a deep-teal Zythex band, a teal stripe and mg pill, the same on every vial, the lot number, storage and research-use lines. No test figures on the label.",
    motion: ["Masked headline rise and three-layer pointer parallax", "Cursor spotlight and spring promo card from Grove", "Centre-out lineup with hover lift on a lit stage", "Sample rack: the chosen vial lifts out, the collection filters"],
  },
  {
    n: 4, href: "/concept-4", name: "Tide Refined",
    line: "Round 2, built from your pick. Tide's aqua and deep teal, cleaner and deeper, with a new symbol and lettering and a hero that is Zythex's own.",
    aligned: "About 70% Tide, 20% Grove (tinted product cards, research-area icons, expandable certificate cards, varied sections, the oversized footer wordmark) and 10% Daybreak (a 3D vial you can turn, dimensional light, scroll-led moments). No orange, no dark theme.",
    font: "Plus Jakarta Sans", fontVar: "var(--font-jakarta)",
    palette: [["Deep", T.deep], ["Ink", T.ink], ["Teal", T.teal], ["Lagoon", T.lagoon], ["Aqua", T.aqua], ["Mist", T.mist]],
    logo: <RefinedLogo />, logoBg: "#fff", stage: "linear-gradient(180deg,#F6FCFB 0%,#C9EAE4 62%,#0E7F7A 62.5%,#0A3D3E 100%)",
    vials: trio.map(refinedSkin),
    packaging: "Frosted glass, white label with the split-hex symbol, a family colour band and the lot under the name. Storage and research-use lines on every label.",
    motion: ["Vial settles onto a moving waterline, drag to turn", "Research-area dock in the water filters the shop", "Label diagram follows your scroll, step by step", "Add-to-cart button confirms in place"],
  },
  {
    n: 1, href: "/concept-1", name: "Tide",
    line: "Clear, cool and confident. A floating-glass storefront in aqua and deep teal, with apricot reserved for promotions.",
    aligned: "Closest to Ascend Research: floating pill navigation, a vial cluster on a lit disc with ring text, a trust card pinned to the product and a polished promotion bar.",
    font: "Plus Jakarta Sans", fontVar: "var(--font-jakarta)",
    palette: [["Deep teal", C.tealDeep], ["Ink", C.ink], ["Teal", C.teal], ["Aqua", C.aqua], ["Mist", C.mist], ["Apricot", C.apricot]],
    logo: <TideLogo />, logoBg: "#fff", stage: "linear-gradient(160deg,#F7FBFB,#D3ECE8)",
    vials: trio.map(tideSkin),
    packaging: "Frosted glass, white wrap label with a colour band and pill per research family. Cap colour codes the family.",
    motion: ["Masked line-by-line headline rise", "Pointer parallax across three depth layers", "Magnetic CTA, spring tab indicator", "Card tilt with a cursor glare"],
  },
  {
    n: 2, href: "/concept-2", name: "Grove",
    line: "Calm, botanical and exacting. One emerald world from banner to footer, with every compound labelled in a related green.",
    aligned: "Amino Club's spacing and clean cards, combined with Refined Biolabs' single-colour cohesion and campaign-led hero.",
    font: "Manrope", fontVar: "var(--font-manrope)",
    palette: [["Deep", G.deep], ["Emerald", G.emerald], ["Leaf", G.leaf], ["Mint", G.mint], ["Gold", G.gold], ["Ink", G.ink]],
    logo: <GroveLogo />, logoBg: "#fff", stage: "linear-gradient(160deg,#F4FAF6,#D6EBDD)",
    vials: trio.map(groveSkin),
    packaging: "Clear glass with a tinted label per research family and a vertical brand band. A purity seal and lot number sit on the front face.",
    motion: ["Hanging promo ticket drops in on a spring", "Cursor spotlight across the campaign card", "Blur-in headline, word by word", "Expandable assay list on every report card"],
  },
  {
    n: 3, href: "/concept-3", name: "Daybreak",
    line: "Warm, energetic and premium. Smoked glass and copper under a sunrise glow, with the drop culture of a modern product brand.",
    aligned: "My own blend: Void's energy (ticker, countdown, social proof), Refined's atmosphere, Ascend's depth and Amino's restraint, plus a real-time 3D vial and a scroll-driven window reveal.",
    font: "Bricolage Grotesque", fontVar: "var(--font-bricolage)",
    palette: [["Ink", D.ink], ["Sun", D.sun], ["Amber", D.amber], ["Copper", D.copper], ["Peach", D.peach], ["Porcelain", D.porcelain]],
    logo: <DayLogo />, logoBg: D.ink, stage: `radial-gradient(80% 90% at 50% 110%, ${D.amber}, ${D.sun} 30%, #5a2418 65%, ${D.ink})`,
    vials: [daySkin, daySkin, daySkin],
    packaging: "UV-blocking smoked glass, copper flip-off seal, cream label with the sunrise mark. Lot and storage details print on the back panel.",
    motion: ["WebGL vial you can turn by hand", "Sunrise rises behind the hero on load", "Window expands to full bleed as you scroll", "Chromatogram draws itself on entry"],
  },
];

function Shot({ c }: { c: Concept }) {
  const [view, setView] = useState<"desktop" | "mobile">("desktop");
  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-full bg-black/5 p-1 text-[13px] font-semibold w-fit" role="tablist" aria-label={`${c.name} preview size`}>
        {(["desktop", "mobile"] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className="relative rounded-full px-4 py-1.5 capitalize">
            {view === v && <motion.span layoutId={`view-${c.slug ?? c.n}`} className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">{v}</span>
          </button>
        ))}
      </div>
      <Link href={c.href} className="group relative block overflow-hidden rounded-[26px] bg-white shadow-[0_30px_80px_-40px_rgba(0,0,0,.45)] ring-1 ring-black/5" aria-label={`Open ${c.name}`}>
        <div className="relative h-[420px] overflow-hidden sm:h-[520px]" style={{ background: view === "mobile" ? c.stage : "#fff" }}>
          {view === "desktop" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/previews/${c.slug ?? `c${c.n}`}-desktop.jpg`} alt={`${c.name} desktop homepage`} className="w-full transition-transform duration-[2400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-[38%]" />
          ) : (
            <div className="flex h-full items-start justify-center gap-5 pt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/previews/${c.slug ?? `c${c.n}`}-mobile.jpg`} alt={`${c.name} mobile homepage`} className="w-[230px] rounded-[30px] shadow-2xl ring-[6px] ring-black transition-transform duration-[2400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-[30%]" />
            </div>
          )}
          <span className="absolute bottom-4 right-4 rounded-full bg-black px-4 py-2 text-[13px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">Open live concept</span>
        </div>
      </Link>
    </div>
  );
}

export default function Compare() {
  return (
    <div className="min-h-screen" style={{ fontFamily: "var(--font-jakarta), system-ui", background: "radial-gradient(900px 500px at 10% -10%, #E3F1EE, transparent 60%), radial-gradient(800px 500px at 100% 0%, #FDE9DD, transparent 60%), #F5F5F2", color: "#14171A" }}>
      <header className="mx-auto max-w-[1280px] px-5 pb-10 pt-14 sm:pt-20">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="text-[14px] font-semibold text-black/50">Zythex Labs · brand and homepage concepts</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.05, ease: EASE }} className="mt-3 max-w-[820px] text-[42px] font-extrabold leading-[1] tracking-[-0.045em] sm:text-[64px]">Zythex Signature. Plus the four earlier directions.</motion.h1>
        <p className="mt-5 max-w-[620px] text-[17px] leading-relaxed text-black/60">Concept 5 combines the original Tide and Grove. Concepts 1 to 4 stay here unchanged for comparison. Every concept is a working homepage: open one to try the cart, filters and animations.</p>
        <nav className="mt-8 flex flex-wrap gap-2">
          {concepts.map((c) => (
            <Link key={c.href} href={c.href} className="rounded-full bg-white px-5 py-3 text-[14px] font-bold shadow-sm ring-1 ring-black/5 transition-transform hover:-translate-y-0.5">{c.slug === "c5r" ? "5R" : c.n}. {c.name}</Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-8 px-5 pb-24">
        {concepts.map((c) => (
          <Reveal key={c.href}>
            <section className="grid gap-8 rounded-[36px] bg-white/70 p-5 ring-1 ring-black/5 backdrop-blur sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:p-10" aria-labelledby={`${c.slug ?? `c${c.n}`}-title`}>
              <Shot c={c} />
              <div className="flex flex-col">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[14px] font-bold text-black/40">{c.label ?? <>Concept {c.n}{c.n === 5 ? " · round 3" : c.n === 4 ? " · round 2" : " · round 1"}</>}</p>
                  <Link href={c.href} className="rounded-full bg-[#14171A] px-5 py-2.5 text-[14px] font-bold text-white">Open {c.name}</Link>
                </div>
                <h2 id={`${c.slug ?? `c${c.n}`}-title`} className="mt-2 text-[44px] font-extrabold leading-none tracking-[-0.045em]" style={{ fontFamily: c.fontVar }}>{c.name}</h2>
                <p className="mt-3 text-[16px] leading-relaxed text-black/70">{c.line}</p>
                <p className="mt-3 rounded-2xl bg-black/[.04] px-4 py-3 text-[13.5px] leading-relaxed text-black/60">{c.aligned}</p>

                <div className="mt-6 grid grid-cols-[auto_1fr] items-stretch gap-3">
                  <div className="grid h-[88px] w-[150px] place-items-center rounded-2xl ring-1 ring-black/5" style={{ background: c.logoBg }}>{c.logo}</div>
                  <div className="rounded-2xl px-4 py-3 ring-1 ring-black/5" style={{ fontFamily: c.fontVar }}>
                    <p className="text-[34px] font-extrabold leading-none tracking-[-0.04em]">Aa</p>
                    <p className="mt-1 text-[13px] text-black/55">{c.font}, 400 to 800</p>
                  </div>
                </div>

                <ul className="mt-3 grid grid-cols-6 gap-1.5" aria-label={`${c.name} palette`}>
                  {c.palette.map(([n, hex]) => (
                    <li key={n}>
                      <span className="block h-12 rounded-xl ring-1 ring-black/5" style={{ background: hex }} />
                      <span className="mt-1 block text-[10.5px] font-semibold leading-tight">{n}</span>
                      <span className="block text-[10px] uppercase text-black/45">{hex}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center gap-4 rounded-2xl p-3 ring-1 ring-black/5" style={{ background: c.stage }}>
                  <div className="flex w-[150px] shrink-0 items-end justify-center" style={{ ["--font-display" as string]: c.fontVar }}>
                    {c.vials.map((s, i) => (
                      <div key={i} className={i === 1 ? "z-10 -mx-2 w-[58px]" : "w-[46px]"}><Vial skin={s} name={trio[i].name} mg={trio[i].mg} className="w-full" /></div>
                    ))}
                  </div>
                  <p className={`text-[12.5px] leading-relaxed ${c.n === 3 ? "text-white/85" : "text-black/65"}`}><b className={c.n === 3 ? "text-white" : "text-black"}>Packaging. </b>{c.packaging}</p>
                </div>

                <ul className="mt-4 grid grid-cols-2 gap-2 text-[12.5px]">
                  {c.motion.map((m) => <li key={m} className="rounded-xl bg-black/[.04] px-3 py-2 leading-snug">{m}</li>)}
                </ul>
              </div>
            </section>
          </Reveal>
        ))}
        <p className="pt-4 text-center text-[13px] text-black/45">Vials are code-drawn placeholders until the final photography. Prices, lots and test figures in concepts 1 to 3 are sample data; concepts 4 and 5 show no test results.</p>
      </main>
    </div>
  );
}
