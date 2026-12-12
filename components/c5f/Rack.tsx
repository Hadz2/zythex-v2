"use client";

// Shop by category: the three-slot sample rack.
// Rebuilt for touch: CSS transitions on transform and opacity only (no springs, no filters, no
// layout animation), 340 ms with an ease-out that never overshoots, an instant :active press,
// touch-action: manipulation (no tap delay) and no hover dependence. All three slots always fit.

import { CATALOG, byCompound } from "./config";
import { T, VialImg } from "./ui";

export type Cat = "all" | "peptides" | "supplies";
export const inCat = (kind: "peptide" | "supply", c: Cat) => c === "all" || (c === "supplies" ? kind === "supply" : kind === "peptide");

const RACK: { id: Cat; t: string; art: { src: string; alt: string }[] }[] = [
  { id: "all", t: "All Compounds", art: [{ src: byCompound("bpc-157").variants[0].image, alt: "" }, { src: byCompound("ghk-cu").variants[0].image, alt: "" }] },
  { id: "peptides", t: "Peptides", art: [{ src: byCompound("zl-r3").variants[0].image, alt: "" }] },
  { id: "supplies", t: "Lab Supplies", art: [{ src: byCompound("zythex-h2o").variants[0].image, alt: "" }] },
];
const EASE = "cubic-bezier(.22,.8,.24,1)";

export function Rack({ cat, setCat }: { cat: Cat; setCat: (c: Cat) => void }) {
  const count = (c: Cat) => CATALOG.filter((p) => inCat(p.kind, c)).length;
  return (
    <section className="mx-auto mt-10 max-w-[1320px] px-4 sm:mt-14" aria-labelledby="c5f-rack">
      <div className="relative grid items-center gap-3 overflow-hidden rounded-[30px] px-3 pb-4 pt-7 sm:rounded-[34px] sm:px-10 sm:pb-6 sm:pt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:py-10" style={{ background: "radial-gradient(70% 90% at 70% 100%, #CFEBE5 0%, transparent 70%), linear-gradient(180deg,#FFFFFF 0%,#EEF7F5 100%)", boxShadow: "0 30px 60px -40px rgba(11,42,44,.35), inset 0 0 0 1px rgba(11,42,44,.05)" }}>
        <div className="px-2 sm:px-0">
          <h2 id="c5f-rack" className="text-[26px] font-extrabold tracking-[-0.035em] sm:text-[34px]" style={{ color: T.ink }}>Shop by category</h2>
          <p className="mt-1.5 max-w-[340px] text-[14.5px] sm:text-[15.5px]" style={{ color: T.muted }}>Pick a slot. The products below change to match.</p>
        </div>

        <nav aria-label="Shop by category" className="relative mx-auto w-full max-w-[460px] pt-3 sm:max-w-[520px] lg:max-w-[600px]">
          <div aria-hidden className="absolute inset-x-[2%] h-[22%] rounded-t-[16px]" style={{ bottom: "30%", background: "linear-gradient(180deg,rgba(255,255,255,.6),rgba(212,235,230,.85))", boxShadow: "inset 0 1px 0 #fff, inset 0 0 0 1px rgba(14,127,122,.10)" }} />
          <ul className="relative grid grid-cols-3">
            {RACK.map((x, i) => {
              const on = cat === x.id;
              const end = i === 0 ? "rounded-l-[16px] sm:rounded-l-[20px]" : i === RACK.length - 1 ? "rounded-r-[16px] sm:rounded-r-[20px]" : "";
              const t = (props: string, ms = 340) => props.split(",").map((p) => `${p} ${ms}ms ${EASE}`).join(",");
              return (
                <li key={x.id}>
                  <button
                    onClick={() => setCat(x.id)}
                    aria-pressed={on}
                    aria-label={`${x.t}, ${count(x.id)} products`}
                    className="group relative block aspect-[1/1.42] w-full touch-manipulation select-none rounded-[18px] outline-offset-2 transition-transform duration-100 active:scale-[.965] [-webkit-tap-highlight-color:transparent]"
                  >
                    {/* top face with the slot opening */}
                    <span aria-hidden className="absolute inset-x-0 bottom-[30%] h-[7%]" style={{ background: "linear-gradient(180deg,#F7FCFB,#DDEFEB)" }}>
                      <span className="absolute left-1/2 top-1/2 h-[64%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.32), rgba(11,42,44,.12) 70%, transparent)" }} />
                      <span className="absolute left-1/2 top-1/2 h-[150%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(14,127,122,.55), rgba(143,217,207,.35) 55%, transparent)", opacity: on ? 1 : 0, transition: t("opacity") }} />
                    </span>
                    {/* light rising from the lit slot */}
                    <span aria-hidden className="absolute bottom-[33%] left-1/2 h-[46%] w-[78%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(143,217,207,.5), rgba(143,217,207,0))", transformOrigin: "50% 100%", opacity: on ? 1 : 0, transform: `translateX(-50%) scaleY(${on ? 1 : 0.4})`, transition: t("opacity,transform", 380) }} />
                    {/* contact shadow: tightens and fades as the product lifts */}
                    <span aria-hidden className="absolute bottom-[32%] left-1/2 h-[4.5%] w-[48%] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.4), transparent)", opacity: on ? 0.3 : 0.9, transform: `translateX(-50%) scaleX(${on ? 0.7 : 1})`, transition: t("opacity,transform") }} />
                    {/* the product: rests in the slot, lifts with a slight turn when chosen */}
                    <span aria-hidden className="absolute bottom-[13%] left-[20%] block w-[60%]" style={{ transform: on ? "translate3d(0,-27%,0) rotate(-2.5deg)" : "translate3d(0,0,0) rotate(0deg)", transformOrigin: "50% 100%", transition: t("transform") }}>
                      <span className="block transition-transform duration-300 ease-out [@media(hover:hover)]:group-hover:-translate-y-[3%]">
                        {x.art.length === 1 ? (
                          <VialImg src={x.art[0].src} alt="" sizes="(min-width: 640px) 130px, 26vw" className="block h-auto w-full" />
                        ) : (
                          <span className="relative block">
                            <VialImg src={x.art[1].src} alt="" sizes="100px" className="absolute bottom-[2%] left-[-24%] block h-auto w-[80%]" />
                            <VialImg src={x.art[0].src} alt="" sizes="(min-width: 640px) 130px, 26vw" className="relative left-[14%] block h-auto w-[88%]" />
                          </span>
                        )}
                      </span>
                    </span>
                    {/* front face with the category name */}
                    <span className={`absolute inset-x-0 bottom-0 flex h-[30%] flex-col items-center justify-center gap-0.5 ${end}`} style={{ background: "linear-gradient(180deg,#FFFFFF 0%,#E6F3F0 100%)", boxShadow: on ? "inset 0 1.5px 0 rgba(14,127,122,.9), inset 0 10px 14px -10px rgba(14,127,122,.35)" : "inset 0 1.5px 0 rgba(143,217,207,.95), inset 0 -1px 0 rgba(14,127,122,.12)", transition: t("box-shadow") }}>
                      <span className="relative px-[clamp(5px,1.8vw,14px)] py-1 text-[clamp(11px,3.2vw,14px)] font-bold leading-tight">
                        <span aria-hidden className="absolute inset-0 rounded-full max-[379px]:rounded-[10px]" style={{ boxShadow: `inset 0 0 0 1.5px ${T.teal}`, background: "rgba(143,217,207,.2)", opacity: on ? 1 : 0, transform: `scale(${on ? 1 : 0.88})`, transition: t("opacity,transform", 260) }} />
                        <span className="relative block text-center min-[380px]:whitespace-nowrap" style={{ color: on ? T.teal : T.ink, transition: t("color", 200) }}>{x.t}</span>
                      </span>
                      <span className="hidden text-[12px] sm:block" style={{ color: T.muted }}>{count(x.id)} {count(x.id) === 1 ? "product" : "products"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div aria-hidden className="mx-auto -mt-2 h-6 w-[96%] rounded-[50%] sm:h-8" style={{ background: "radial-gradient(closest-side, rgba(11,42,44,.22), transparent)" }} />
        </nav>
      </div>
    </section>
  );
}
