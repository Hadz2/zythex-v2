"use client";

// Shared header for every secondary page: frosted pill, headline, floating tilted vials and particles.

import type { ReactNode } from "react";
import { byCompound } from "./config";
import { HeroArt, type ArtVariant } from "./HeroArt";
import { Particles } from "./Particles";
import { Icon, T, VialImg } from "./ui";

const SIDES: { pos: string; rot: string; w: string; f: [string, string, string] }[] = [
  { pos: "left-[3%] top-[18%] hidden sm:block", rot: "-14deg", w: "w-[96px] lg:w-[118px]", f: ["8px", "5.2s", "-1s"] },
  { pos: "left-[13%] bottom-[6%] hidden md:block", rot: "9deg", w: "w-[84px] lg:w-[96px]", f: ["6px", "4.4s", "-2.2s"] },
  { pos: "right-[3%] top-[14%] hidden sm:block", rot: "13deg", w: "w-[96px] lg:w-[118px]", f: ["9px", "5.6s", "-0.4s"] },
  { pos: "right-[13%] bottom-[8%] hidden md:block", rot: "-8deg", w: "w-[84px] lg:w-[96px]", f: ["7px", "4.8s", "-3s"] },
];

export function PageHeader({ icon, eyebrow, title, sub, vials = ["bpc-157", "ghk-cu", "zl-r3", "tb-500"], children, compact = false, art }: {
  icon: string; eyebrow: string; title: ReactNode; sub?: ReactNode; vials?: string[]; children?: ReactNode; compact?: boolean;
  /** a page's own composition above the pill, in place of the side vials and the phone trio */
  art?: ArtVariant;
}) {
  return (
    <section className="mx-auto mt-4 max-w-[1320px] px-3 sm:px-4">
      <div className={`relative overflow-hidden rounded-[30px] px-5 text-center sm:rounded-[40px] ${compact ? (art ? "pb-9 pt-5 sm:pb-12 sm:pt-9" : "pb-9 pt-7 sm:pb-12 sm:pt-14") : (art ? "pb-12 pt-6 sm:pb-16 sm:pt-10" : "pb-12 pt-8 sm:pb-16 sm:pt-20")}`}
        style={{ background: "radial-gradient(60% 80% at 50% 0%, #ffffff 0%, transparent 70%), linear-gradient(180deg,#E9F7F4 0%,#D6EFEA 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.8)" }}>
        <Particles />
        {!art && vials.slice(0, 4).map((id, i) => {
          const s = SIDES[i], c = byCompound(id);
          const vars = { ["--amp" as string]: s.f[0], ["--dur" as string]: s.f[1], ["--delay" as string]: s.f[2] };
          return (
            <div key={id + i} aria-hidden className={`pointer-events-none absolute ${s.pos} ${s.w} opacity-90`} style={{ rotate: s.rot }}>
              <div className="v3-float" style={vars}>
                <VialImg src={c.variants[0].image} alt="" sizes="120px" className="h-auto w-full drop-shadow-[0_18px_16px_rgba(11,42,44,.22)]" />
              </div>
            </div>
          );
        })}
        <div className="relative mx-auto max-w-[720px]">
          {/* phones: a small floating trio above the eyebrow instead of side vials */}
          {art ? <HeroArt variant={art} className="mb-3 sm:mb-5" /> : <div aria-hidden className="mb-4 flex items-end justify-center gap-1 sm:hidden">
            {vials.slice(0, 3).map((id, i) => (
              <div key={id} className={i === 1 ? "w-[58px]" : "w-[46px]"} style={{ rotate: ["-10deg", "0deg", "10deg"][i] }}>
                <div className="v3-float" style={{ ["--amp" as string]: "5px", ["--dur" as string]: ["4.6s", "5.2s", "4.2s"][i], ["--delay" as string]: ["-1s", "0s", "-2s"][i] }}>
                  <VialImg src={byCompound(id).variants[0].image} alt="" sizes="60px" className="h-auto w-full drop-shadow-[0_10px_10px_rgba(11,42,44,.22)]" />
                </div>
              </div>
            ))}
          </div>}
          <p className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1.5 text-[13px] font-bold shadow-sm backdrop-blur" style={{ color: T.teal }}><Icon d={icon} size={15} />{eyebrow}</p>
          <h1 className="mx-auto mt-4 max-w-[640px] text-balance text-[clamp(34px,8.5vw,64px)] font-extrabold leading-[1] tracking-[-0.05em]" style={{ color: T.ink }}>{title}</h1>
          {sub && <p className="mx-auto mt-4 max-w-[520px] text-pretty text-[15.5px] leading-relaxed sm:text-[17px]" style={{ color: T.muted }}>{sub}</p>}
          {children && <div className="mt-7">{children}</div>}
        </div>
      </div>
    </section>
  );
}

/** Small "demo" banner used on pages that show sample data. */
export function DemoNote({ children }: { children: ReactNode }) {
  return <p className="mx-auto mt-4 max-w-[1320px] px-4"><span className="inline-flex rounded-full px-3 py-1.5 text-[12.5px] font-bold" style={{ background: "#FFF4E5", color: "#8A4B00" }}>{children}</span></p>;
}
