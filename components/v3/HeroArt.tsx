"use client";

// Art-directed floating compositions for the page heroes (Shop, About, Shipping, Rewards), sitting above the
// page pill like the Lab Results vials. Real assets only: master vial renders, the wordmark, the branded pouch
// and the reward cards. Motion is CSS (GPU transforms): a staggered entrance, an independent float with a
// 1–3° sway per object, a floor shadow that shrinks as the object rises, and a light pointer parallax on
// desktop. Paused off screen; reduced motion keeps everything still.

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { byCompound } from "./config";
import { REWARDS } from "./reward.config";
import { VialImg } from "./ui";

export type ArtVariant = "shop" | "about" | "shipping" | "rewards";

type Layer = {
  key: string;
  node: ReactNode;
  x: number; // centre, % of the stage width
  y: number; // bottom edge, % of the stage height
  w: number; // width, % of the stage width
  rot?: number; // resting tilt, degrees
  z?: number;
  d?: number; // parallax depth, px at full pointer travel
  f?: [amp: number, dur: number, delay: number, sway: number]; // float: px, s, s, degrees
  shadow?: number; // floor shadow strength 0..1 (0 = none)
  at?: number; // entrance delay, s
  origin?: string;
};

const vial = (id: string, i = 0, alt = "") => <VialImg src={byCompound(id).variants[i].image} alt={alt} sizes="(min-width:640px) 120px, 72px" eager className="block h-auto w-full" />;
const img = (src: string, w: number, h: number, sizes: string, srcSm?: string) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={srcSm ?? src} srcSet={srcSm ? `${srcSm} ${w / 2}w, ${src} ${w}w` : undefined} sizes={sizes} width={w} height={h} alt="" draggable={false} decoding="async" className="block h-auto w-full" />
);
const card = (id: string) => { const r = REWARDS.find((x) => x.id === id)!; return img(r.src, 1200, 720, "(min-width:640px) 240px, 150px"); };

const SCENES: Record<ArtVariant, { ratio: number; max: string; layers: Layer[] }> = {
  // five vials on a shallow arc: the flagship centred and nearest, each pair smaller, higher and turned out
  shop: {
    ratio: 2.3, max: "max-w-[330px] sm:max-w-[560px]",
    layers: [
      { key: "tb", node: vial("tb-500"), x: 20.5, y: 24, w: 12, rot: -13, z: 1, d: 6, f: [5, 5.6, -1.2, 2.2], shadow: 0.5, at: 0.32 },
      { key: "glow", node: vial("glow"), x: 79.5, y: 24, w: 12, rot: 13, z: 1, d: 6, f: [5, 5.9, -3.1, 2.4], shadow: 0.5, at: 0.4 },
      { key: "ghk", node: vial("ghk-cu"), x: 34.5, y: 13, w: 14.5, rot: -6.5, z: 2, d: 10, f: [6, 5.1, -2.4, 1.8], shadow: 0.7, at: 0.18 },
      { key: "bpc", node: vial("bpc-157"), x: 65.5, y: 13, w: 14.5, rot: 6.5, z: 2, d: 10, f: [6, 4.8, -0.6, 1.6], shadow: 0.7, at: 0.24 },
      { key: "r3", node: vial("zl-r3"), x: 50, y: 6, w: 17, z: 3, d: 15, f: [7, 5.4, 0, 1.2], shadow: 1, at: 0.06 },
    ],
  },
  // two tilted vials in front of a large, quiet wordmark
  about: {
    ratio: 2.2, max: "max-w-[340px] sm:max-w-[580px]",
    layers: [
      {
        key: "logo", x: 50, y: 24, w: 92, z: 0, d: -5, at: 0,
        // the wordmark as a mask: a teal gradient fill with a soft white edge below, like a frosted emboss
        node: <div className="ha-mark" style={{ ["--logo" as string]: "url(/c5v/logo/zythex-teal.svg)" }}><i /><i /></div>,
      },
      { key: "bpc", node: vial("bpc-157"), x: 41, y: 4, w: 15.5, rot: -12, z: 2, d: 16, f: [7, 5.3, 0, 2.2], shadow: 1, at: 0.22 },
      { key: "ghk", node: vial("ghk-cu"), x: 60, y: 15, w: 13, rot: 10, z: 1, d: 10, f: [6, 6.1, -2.6, 2.6], shadow: 0.7, at: 0.34 },
    ],
  },
  // the branded pouch, opened, with two vials rising out of it
  shipping: {
    ratio: 2, max: "max-w-[330px] sm:max-w-[540px]",
    layers: [
      { key: "v1", node: vial("bpc-157"), x: 44.5, y: 58, w: 10.5, rot: -9, z: 1, d: 12, f: [6, 5.2, -1, 2.2], at: 0.42 },
      { key: "v2", node: vial("ghk-cu"), x: 56, y: 54, w: 10, rot: 8, z: 1, d: 12, f: [5, 5.8, -3.2, 2.6], at: 0.5 },
      { key: "pouch", node: img("/c5v/pouch/open-empty.webp", 640, 851, "(min-width:640px) 160px, 100px", "/c5v/pouch/open-empty-sm.webp"), x: 50, y: 3, w: 26, rot: -3, z: 2, d: 8, f: [3, 6.4, -2, 1], shadow: 1, at: 0.08 },
    ],
  },
  // three reward cards fanned from a shared pivot, with a vial floating in front
  rewards: {
    ratio: 2.1, max: "max-w-[340px] sm:max-w-[580px]",
    layers: [
      { key: "c1", node: card("bogo-25"), x: 35, y: 14, w: 36, rot: -13, z: 1, d: 6, f: [5, 6, -1.4, 1.6], shadow: 0.6, at: 0.2, origin: "50% 100%" },
      { key: "c3", node: card("bogo-50"), x: 65, y: 14, w: 36, rot: 13, z: 1, d: 6, f: [5, 6.3, -3.6, 1.6], shadow: 0.6, at: 0.28, origin: "50% 100%" },
      { key: "c2", node: card("credit-800"), x: 50, y: 20, w: 38, z: 2, d: 10, f: [6, 5.5, 0, 1.2], shadow: 0.9, at: 0.08, origin: "50% 100%" },
      { key: "v", node: vial("zl-r3"), x: 80, y: 4, w: 11.5, rot: 11, z: 3, d: 18, f: [7, 4.9, -2, 2.6], shadow: 1, at: 0.42 },
    ],
  },
};

export function HeroArt({ variant, className = "" }: { variant: ArtVariant; className?: string }) {
  const s = SCENES[variant];
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current; if (!el) return;
    // pause the loops while off screen
    const io = new IntersectionObserver(([e]) => { el.toggleAttribute("data-off", !e.isIntersecting); }, { rootMargin: "80px" });
    io.observe(el);
    // pointer parallax: desktop with a fine pointer, motion allowed
    const fine = matchMedia("(hover:hover) and (pointer:fine)").matches, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return () => io.disconnect();
    let raf = 0, mx = 0, my = 0;
    const move = (e: PointerEvent) => {
      mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (el.hasAttribute("data-off")) return; el.style.setProperty("--mx", mx.toFixed(3)); el.style.setProperty("--my", my.toFixed(3)); });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { io.disconnect(); removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={root} aria-hidden className={`ha pointer-events-none relative mx-auto w-full select-none ${s.max} ${className}`} style={{ aspectRatio: String(s.ratio) }}>
      {s.layers.map((l) => {
        const [amp, dur, delay, sway] = l.f ?? [0, 6, 0, 0];
        const vars = {
          left: `${l.x}%`, bottom: `${l.y}%`, width: `${l.w}%`, zIndex: l.z ?? 0,
          ["--d" as string]: `${l.d ?? 0}px`, ["--in" as string]: `${l.at ?? 0}s`,
          ["--amp" as string]: `${amp}px`, ["--dur" as string]: `${dur}s`, ["--delay" as string]: `${delay}s`, ["--sw" as string]: `${sway}deg`,
        } as CSSProperties;
        return (
          <div key={l.key} className="ha-l" style={vars}>
            <div className="ha-px">
              <div className="ha-in">
                {!!l.shadow && <span className="ha-sh" style={{ opacity: l.shadow }} />}
                <div style={{ rotate: `${l.rot ?? 0}deg`, transformOrigin: l.origin }}>
                  <div className={l.f ? "ha-f" : undefined}>{l.node}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
