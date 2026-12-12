"use client";

/**
 * Zythex shipping box, built from CSS 3D planes (no WebGL, so it renders on every device).
 * Every part is its own layer and can be swapped for final artwork independently:
 *   outer walls → .bx-outer   inner walls → .bx-inner   lid → BoxLid   tissue → Tissue
 *   foam insert → Foam        vials → BoxItem          insert card → InsertCard   label → ShipLabel
 * All animatable inputs accept a number or a MotionValue, so the same box serves the scroll-driven
 * unboxing sequence and the static compositions elsewhere on the page.
 * TEMPORARY CONCEPT ARTWORK: replace prints and textures once packaging specifications are confirmed.
 */

import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import type { Product } from "@/lib/products";

type N = number | MotionValue<number>;

function useMV(v: N): MotionValue<number> {
  const local = useMotionValue(typeof v === "number" ? v : 0);
  useEffect(() => { if (typeof v === "number") local.set(v); }, [v, local]);
  return typeof v === "number" ? local : v;
}

const DEEP = "#0A3D3E";
const AQUA = "#8FD9CF";
const NOISE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const CRINKLE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='c'><feTurbulence type='fractalNoise' baseFrequency='.012 .05' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.1 1.05'/></filter><rect width='100%' height='100%' filter='url(%23c)'/></svg>\")";

const card = (bg: string, extra: CSSProperties = {}): CSSProperties => ({ backgroundImage: `${NOISE}, ${bg}`, backgroundSize: "140px 140px, 100% 100%", backgroundBlendMode: "soft-light, normal", ...extra });

/** A plane centred on the box origin. Hidden from behind so inner and outer faces can share a wall. */
function Face({ w, h, t, style, className = "", children, both = false }: { w: number; h: number; t: string; style?: CSSProperties; className?: string; children?: ReactNode; both?: boolean }) {
  return (
    <div className={`absolute ${both ? "" : "[backface-visibility:hidden]"} ${className}`} style={{ width: w, height: h, left: -w / 2, top: -h / 2, transform: t, ...style }}>
      {children}
    </div>
  );
}

export function Mark({ size = 22, invert = false }: { size?: number; invert?: boolean }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-[28%]" style={{ width: size, height: size, background: invert ? DEEP : "#fff" }}>
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} aria-hidden>
        <path d="M6 6.5h12L6 17.5h12" stroke={invert ? "#fff" : DEEP} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Wordmark({ size = 18, color = "#fff" }: { size?: number; color?: string }) {
  return (
    <span className="flex items-center gap-[0.35em] font-extrabold tracking-[-0.04em]" style={{ fontSize: size, color, lineHeight: 1 }}>
      <Mark size={size * 1.25} invert={color !== "#fff"} />zythex
    </span>
  );
}

export type BoxItemSpec = { p: Product; x: number; z: number; drop?: N; opacity?: N; render: (p: Product) => ReactNode };

export type BoxProps = {
  W?: number; D?: number; H?: number;
  /** camera pitch (deg, negative looks down) and yaw */
  cx?: N; cy?: N;
  /** lid hinge angle: 0 closed, ~112 open */
  lid?: N;
  /** tissue hinge angles: 0 folded flat over the contents, ±210 draped over the walls */
  tissueL?: N; tissueR?: N;
  tissue?: boolean;
  foam?: boolean;
  items?: BoxItemSpec[];
  insert?: { drop: N; opacity?: N } | null;
  label?: N;
  /** lifts the lid clear of the box for exploded compositions */
  lidLift?: N;
  shadow?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function Box3D({ W = 300, D = 210, H = 150, cx = -26, cy = -32, lid = 0, tissueL = 0, tissueR = 0, tissue = true, foam = true, items = [], insert = null, label = 0, lidLift = 0, shadow = true, className = "", style }: BoxProps) {
  const rx = useMV(cx), ry = useMV(cy), lidA = useMV(lid), tl = useMV(tissueL), tr = useMV(tissueR), lab = useMV(label), lift = useMV(lidLift);
  const labScale = useTransform(lab, [0, 1], [1.18, 1]);
  const outerFront = card(`linear-gradient(180deg, #0F5455 0%, ${DEEP} 55%, #072e2f 100%)`);
  const outerSide = card(`linear-gradient(180deg, #0C4849 0%, #083435 100%)`);
  const inner = card("linear-gradient(180deg, #E9F4F2 0%, #D3E8E4 100%)");
  const rim = { background: "linear-gradient(90deg,#d7ebe7,#f4faf9,#cfe5e1)" };
  return (
    <div className={`relative [perspective:1500px] ${className}`} style={style}>
      <motion.div className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]" style={{ rotateX: rx, rotateY: ry }}>
        {/* floor contact shadow, in the box's own space so it turns with the camera */}
        {shadow && <Face both w={W + 170} h={D + 170} t={`translateY(${H / 2 + 1}px) rotateX(90deg)`} style={{ background: "radial-gradient(closest-side, rgba(3,25,26,.55), rgba(3,25,26,.22) 55%, transparent)" }} />}

        {/* inner walls and floor */}
        <Face w={W - 2} h={D - 2} t={`rotateX(90deg) translateZ(${-(H / 2 - 1)}px)`} className="bx-inner" style={inner} />
        <Face w={W - 2} h={H} t={`rotateY(180deg) translateZ(${-(D / 2 - 1)}px)`} className="bx-inner" style={{ ...inner, backgroundImage: `${NOISE}, linear-gradient(180deg,#F3FAF8,#D8EBE7)` }} />
        <Face w={W - 2} h={H} t={`translateZ(${-(D / 2 - 1)}px)`} className="bx-inner" style={{ ...inner, backgroundImage: `${NOISE}, linear-gradient(180deg,#E5F2EF,#C9E1DC)` }} />
        <Face w={D - 2} h={H} t={`rotateY(90deg) translateZ(${-(W / 2 - 1)}px)`} className="bx-inner" style={{ ...inner, backgroundImage: `${NOISE}, linear-gradient(180deg,#EDF7F5,#CFE5E0)` }} />
        <Face w={D - 2} h={H} t={`rotateY(-90deg) translateZ(${-(W / 2 - 1)}px)`} className="bx-inner" style={{ ...inner, backgroundImage: `${NOISE}, linear-gradient(180deg,#DDEEEA,#C3DCD7)` }} />

        {/* moulded protective insert with one well per vial */}
        {foam && (
          <Face w={W - 8} h={D - 8} t={`translateY(${H / 2 - 26}px) rotateX(90deg)`} className="bx-foam" style={card("linear-gradient(160deg,#FBFEFD,#E3F0ED)", { borderRadius: 6, boxShadow: "inset 0 0 0 1px rgba(14,127,122,.12)" })}>
            {items.map((it) => (
              <span key={it.p.id} className="absolute rounded-[50%]" style={{ width: 62, height: 34, left: (W - 8) / 2 + it.x - 31, top: (D - 8) / 2 + it.z - 17, background: "radial-gradient(closest-side, rgba(10,61,62,.35), rgba(10,61,62,.12) 70%, transparent)" }} />
            ))}
          </Face>
        )}

        {/* insert card, leaning on the back wall */}
        {insert && <InsertCard W={W} D={D} H={H} drop={insert.drop} opacity={insert.opacity ?? 1} />}

        {/* products standing in the insert; each faces the camera */}
        {items.map((it) => <BoxItem key={it.p.id} spec={it} H={H} ry={ry} rx={rx} />)}

        {/* tissue paper, hinged on the left and right rims */}
        {tissue && (
          <>
            <motion.div className="absolute [transform-style:preserve-3d]" style={{ x: -(W / 2 - 3), y: -H / 2 + 4, rotateZ: tl }}>
              <div className="absolute [transform-origin:0_50%]" style={{ width: W / 2 + 16, height: D - 10, left: 0, top: -(D - 10) / 2, transform: "rotateX(90deg)", ...tissueStyle }} />
            </motion.div>
            <motion.div className="absolute [transform-style:preserve-3d]" style={{ x: W / 2 - 3, y: -H / 2 + 3, rotateZ: tr }}>
              <div className="absolute [transform-origin:100%_50%]" style={{ width: W / 2 + 16, height: D - 10, left: -(W / 2 + 16), top: -(D - 10) / 2, transform: "rotateX(90deg)", ...tissueStyle }} />
            </motion.div>
          </>
        )}

        {/* wall rims */}
        <Face both w={W} h={3} t={`translate3d(0,${-H / 2}px,${D / 2 - 1.5}px) rotateX(90deg)`} style={rim} />
        <Face both w={W} h={3} t={`translate3d(0,${-H / 2}px,${-D / 2 + 1.5}px) rotateX(90deg)`} style={rim} />
        <Face both w={D} h={3} t={`translate3d(${-W / 2 + 1.5}px,${-H / 2}px,0) rotateY(90deg) rotateX(90deg)`} style={rim} />
        <Face both w={D} h={3} t={`translate3d(${W / 2 - 1.5}px,${-H / 2}px,0) rotateY(90deg) rotateX(90deg)`} style={rim} />

        {/* outer walls */}
        <Face w={W} h={H} t={`translateZ(${D / 2}px)`} className="bx-outer" style={outerFront}>
          <div className="absolute inset-x-0 bottom-[14%] h-[3px]" style={{ background: AQUA, opacity: 0.85 }} />
          <div className="absolute inset-0 grid place-items-center pb-[6%]"><Wordmark size={H * 0.2} /></div>
          <span className="absolute bottom-[4%] right-[4%] text-[7px] font-semibold tracking-[0.02em] text-white/55">zythexlabs.com</span>
          <div className="absolute inset-0" style={{ background: "linear-gradient(100deg, rgba(255,255,255,.10), transparent 40%, rgba(0,0,0,.16))" }} />
        </Face>
        <Face w={W} h={H} t={`rotateY(180deg) translateZ(${D / 2}px)`} className="bx-outer" style={outerSide} />
        <Face w={D} h={H} t={`rotateY(-90deg) translateZ(${W / 2}px)`} className="bx-outer" style={{ ...outerSide, filter: "brightness(1.15)" }}>
          <div className="absolute inset-x-0 bottom-[14%] h-[3px]" style={{ background: AQUA, opacity: 0.85 }} />
        </Face>
        <Face w={D} h={H} t={`rotateY(90deg) translateZ(${W / 2}px)`} className="bx-outer" style={outerSide}>
          <div className="absolute inset-x-0 bottom-[14%] h-[3px]" style={{ background: AQUA, opacity: 0.85 }} />
          <span className="absolute inset-0 grid place-items-center text-[11px] font-extrabold tracking-[0.32em] text-white/85">ZYTHEX LABS</span>
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.05), rgba(0,0,0,.28))" }} />
        </Face>

        {/* lid, hinged on the back rim */}
        <BoxLid W={W} D={D} H={H} angle={lidA} lift={lift} label={lab} labScale={labScale} />
      </motion.div>
    </div>
  );
}

const tissueStyle: CSSProperties = {
  backgroundImage: `${CRINKLE}, radial-gradient(circle at 30% 40%, rgba(143,217,207,.22) 0 2px, transparent 3px), linear-gradient(135deg, rgba(255,255,255,.96), rgba(233,246,243,.92))`,
  backgroundSize: "220px 220px, 26px 26px, 100% 100%",
  backgroundBlendMode: "multiply, normal, normal",
  boxShadow: "0 0 0 .5px rgba(14,127,122,.12)",
  opacity: 0.97,
};

function BoxLid({ W, D, H, angle, lift, label, labScale }: { W: number; D: number; H: number; angle: MotionValue<number>; lift: MotionValue<number>; label: MotionValue<number>; labScale: MotionValue<number> }) {
  const LW = W + 6, LD = D + 6;
  const y = useTransform(lift, (l) => -H / 2 - 1 - l);
  return (
    <motion.div className="bx-lid absolute [transform-style:preserve-3d]" style={{ y, z: -LD / 2, rotateX: angle }}>
      <div className="absolute [transform-origin:50%_0] [transform-style:preserve-3d]" style={{ width: LW, height: LD, left: -LW / 2, top: 0, transform: "rotateX(90deg)" }}>
        {/* top of the lid: the plane's natural face points up once rotated */}
        <div className="absolute inset-0 rounded-[3px] [backface-visibility:hidden]" style={{ ...card(`linear-gradient(160deg, #146061 0%, ${DEEP} 60%, #08393a 100%)`), transform: "translateZ(.5px)" }}>
          <div className="absolute inset-y-0 left-[9%] grid place-items-center">
            <div className="flex flex-col items-start gap-2 opacity-95"><Wordmark size={D * 0.13} /><span className="text-[7.5px] font-semibold tracking-[0.3em] text-[#8FD9CF]">RESEARCH COMPOUNDS</span></div>
          </div>
          <ShipLabel label={label} scale={labScale} />
        </div>
        {/* inside of the lid, printed */}
        <div className="absolute inset-0 rounded-[3px] [backface-visibility:hidden]" style={{ ...card("linear-gradient(180deg,#F2FAF8,#D7EBE7)"), transform: "rotateX(180deg)" }}>
          <div className="absolute inset-0 opacity-[.5]" style={{ backgroundImage: "radial-gradient(circle, rgba(14,127,122,.32) 1px, transparent 1.5px)", backgroundSize: "14px 14px" }} />
          <div className="absolute inset-0 grid place-items-center opacity-80"><Wordmark size={D * 0.1} color={DEEP} /></div>
        </div>
      </div>
      {/* front lip */}
      <div className="absolute [transform-style:preserve-3d]" style={{ width: LW, height: 16, left: -LW / 2, top: 0, transform: `translateZ(${LD}px)` }}>
        <div className="absolute inset-0 [backface-visibility:hidden]" style={card(`linear-gradient(180deg, #0F5455, ${DEEP})`)}><div className="absolute inset-x-0 bottom-0 h-px bg-white/15" /></div>
        <div className="absolute inset-0 [backface-visibility:hidden]" style={{ ...card("linear-gradient(180deg,#E6F2EF,#D3E6E2)"), transform: "rotateY(180deg)" }} />
      </div>
    </motion.div>
  );
}

/** Fictional shipping label: every field is a placeholder. */
function ShipLabel({ label, scale }: { label: MotionValue<number>; scale: MotionValue<number> }) {
  return (
    <motion.div className="bx-label absolute bottom-[12%] right-[6%] w-[36%] rounded-[3px] bg-white p-[6px] shadow-[0_2px_6px_rgba(0,0,0,.25)]" style={{ opacity: label, scale, rotate: -2 }}>
      <div className="flex items-center justify-between border-b border-black/15 pb-[3px]"><span className="text-[6px] font-extrabold tracking-[0.12em]" style={{ color: DEEP }}>ZYTHEX</span><span className="text-[5px] font-bold text-black/50">SAMPLE LABEL</span></div>
      <p className="mt-[3px] text-[5px] leading-[1.35] text-black/70">SHIP TO<br /><b className="text-black/85">Sample Recipient</b><br />000 Placeholder Street</p>
      <div className="mt-[4px] h-[14px]" style={{ backgroundImage: "repeating-linear-gradient(90deg,#0B2A2C 0 1px,transparent 1px 2.5px,#0B2A2C 2.5px 4px,transparent 4px 5px,#0B2A2C 5px 5.6px,transparent 5.6px 7.5px)" }} />
      <p className="mt-[2px] text-center text-[4.5px] tracking-[0.18em] text-black/55">ZX 0000 0000 0000</p>
    </motion.div>
  );
}

function BoxItem({ spec, H, ry, rx }: { spec: BoxItemSpec; H: number; ry: MotionValue<number>; rx: MotionValue<number> }) {
  const drop = useMV(spec.drop ?? 0);
  const op = useMV(spec.opacity ?? 1);
  // visibility, not opacity: opacity below 1 makes the browser flatten and mis-sort the 3D planes
  const vis = useTransform(op, (v) => (v > 0.5 ? "visible" : "hidden"));
  const y = useTransform(drop, (d) => H / 2 - 26 - d);
  const face = useTransform(ry, (v) => -v);
  // lean the vial back toward the camera as the camera looks further down, so it never reads as squashed
  const lean = useTransform(rx, (v) => -v * 0.8);
  return (
    <motion.div className="absolute [transform-style:preserve-3d]" style={{ x: spec.x, y, z: spec.z, visibility: vis }}>
      <motion.div className="[transform-style:preserve-3d]" style={{ rotateY: face }}>
        <motion.div className="absolute bottom-0 left-[-34px] w-[68px]" style={{ rotateX: lean, transformOrigin: "50% 100%" }}>{spec.render(spec.p)}</motion.div>
      </motion.div>
    </motion.div>
  );
}

function InsertCard({ W, D, H, drop, opacity }: { W: number; D: number; H: number; drop: N; opacity: N }) {
  const d = useMV(drop), o = useMV(opacity);
  const y = useTransform(d, (v) => -H * 0.08 - v);
  const vis = useTransform(o, (v) => (v > 0.5 ? "visible" : "hidden"));
  const cw = W * 0.62, ch = H * 0.92;
  return (
    <motion.div className="bx-card absolute [transform-style:preserve-3d]" style={{ x: 0, y, z: -D / 2 + 12, rotateX: -8, visibility: vis }}>
      <div className="absolute rounded-[4px] p-[10px] [backface-visibility:hidden]" style={{ width: cw, height: ch, left: -cw / 2, top: -ch / 2, background: "linear-gradient(170deg,#FFFFFF,#EEF7F5)", boxShadow: "0 6px 14px -6px rgba(0,0,0,.35)" }}>
        <div className="flex items-center gap-1.5"><Mark size={14} invert /><span className="text-[9px] font-extrabold tracking-[-0.02em]" style={{ color: DEEP }}>zythex</span></div>
        <p className="mt-[10px] text-[15px] font-extrabold leading-[1.02] tracking-[-0.04em]" style={{ color: DEEP }}>Thank you for<br />your order.</p>
        <p className="mt-[6px] text-[6.5px] leading-[1.45] text-[#0B2A2C]/60">Your compounds are inside, each with its lot number on the label. For laboratory research use only.</p>
        <div className="absolute bottom-[10px] left-[10px] right-[10px] h-[3px] rounded-full" style={{ background: AQUA }} />
      </div>
    </motion.div>
  );
}
