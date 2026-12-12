"use client";

import { useId } from "react";
import type { Product } from "@/lib/products";

/**
 * Temporary lab-supply mockups, drawn on the same 140 × 260 canvas as the vial (components/Vial.tsx)
 * so they drop into every slot, card and thumbnail that a vial fits. Every object stands on y ≈ 246.
 * Replace by setting `image` on the supply in lib/products.ts (transparent PNG/WebP, same framing).
 */

const DEEP = "#0A3D3E";
const TEAL = "#0E7F7A";
const font = { fontFamily: "var(--font-display), system-ui" } as const;

function useIds() {
  const raw = useId().replace(/:/g, "");
  return (s: string) => `${raw}-${s}`;
}

function Shadow({ id, rx = 50 }: { id: (s: string) => string; rx?: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id("sh")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="70" cy="249" rx={rx} ry="7" fill={`url(#${id("sh")})`} />
    </>
  );
}

export function BacWater({ lot, className, shadow = true }: { lot: string; className?: string; shadow?: boolean }) {
  const id = useIds();
  return (
    <svg viewBox="0 0 140 260" className={className} role="img" aria-label="Bacteriostatic water 30 mL bottle">
      <defs>
        <linearGradient id={id("g")} x1="0" x2="1">
          <stop offset="0" stopColor="#d3e3e3" />
          <stop offset="0.28" stopColor="#ffffff" />
          <stop offset="0.62" stopColor="#e6f1f1" />
          <stop offset="1" stopColor="#cddddf" />
        </linearGradient>
        <linearGradient id={id("w")} x1="0" x2="1">
          <stop offset="0" stopColor="#bfe6df" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#e9f8f5" stopOpacity="0.4" />
          <stop offset="1" stopColor="#a9dbd2" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={id("c")} x1="0" x2="1">
          <stop offset="0" stopColor={TEAL} stopOpacity="0.85" />
          <stop offset="0.32" stopColor={TEAL} />
          <stop offset="0.46" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor={TEAL} />
          <stop offset="1" stopColor={TEAL} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={id("m")} x1="0" x2="1">
          <stop offset="0" stopColor="#c3cfd0" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#c3cfd0" />
          <stop offset="1" stopColor="#c3cfd0" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={id("l")} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <clipPath id={id("b")}><path d="M24 104 Q24 86 44 80 L96 80 Q116 86 116 104 L116 236 Q116 246 104 246 L36 246 Q24 246 24 236 Z" /></clipPath>
      </defs>
      {shadow && <Shadow id={id} rx={54} />}
      <path d="M24 104 Q24 86 44 80 L96 80 Q116 86 116 104 L116 236 Q116 246 104 246 L36 246 Q24 246 24 236 Z" fill={`url(#${id("g")})`} stroke="#c9d6d9" strokeWidth="0.8" />
      <g clipPath={`url(#${id("b")})`}>
        <path d="M20 112 Q70 106 120 112 L120 250 L20 250 Z" fill={`url(#${id("w")})`} />
        <path d="M24 112 Q70 107 116 112" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.2" fill="none" />
        <rect x="24" y="124" width="92" height="104" fill="#fff" />
        <rect x="24" y="124" width="92" height="22" fill={DEEP} />
        <text x="70" y="139" textAnchor="middle" fontSize="8.5" fontWeight="800" letterSpacing="1.4" fill="#fff" style={font}>ZYTHEX</text>
        <rect x="24" y="146" width="92" height="3" fill={TEAL} />
        <text x="32" y="166" fontSize="10.5" fontWeight="800" letterSpacing="-0.3" fill={DEEP} style={font}>Bacteriostatic</text>
        <text x="32" y="179" fontSize="10.5" fontWeight="800" letterSpacing="-0.3" fill={DEEP} style={font}>water</text>
        <rect x="32" y="186" width="30" height="11" rx="5.5" fill={TEAL} />
        <text x="47" y="194" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" style={font}>30 mL</text>
        <text x="32" y="211" fontSize="4.6" fontWeight="700" fill={DEEP} style={font}>Lot {lot}</text>
        <text x="32" y="219" fontSize="3.9" fill={DEEP} opacity="0.55" style={font}>Laboratory research use only</text>
        <rect x="24" y="124" width="92" height="104" fill={`url(#${id("l")})`} />
      </g>
      <rect x="46" y="62" width="48" height="20" rx="3" fill={`url(#${id("g")})`} stroke="#c9d6d9" strokeWidth="0.8" />
      <rect x="40" y="38" width="60" height="28" rx="4" fill={`url(#${id("m")})`} />
      <rect x="36" y="12" width="68" height="30" rx="7" fill={`url(#${id("c")})`} />
      <rect x="36" y="12" width="68" height="7" rx="3.5" fill="#fff" opacity="0.18" />
      <path d="M29 100 Q29 90 34 86 L34 236 Q29 234 29 228 Z" fill="#fff" opacity="0.55" />
      <rect x="104" y="96" width="3" height="136" rx="1.5" fill="#fff" opacity="0.4" />
    </svg>
  );
}

export function SterileVials({ className, shadow = true }: { className?: string; shadow?: boolean }) {
  const id = useIds();
  return (
    <svg viewBox="0 0 140 260" className={className} role="img" aria-label="Carton of sterile empty vials">
      <defs>
        <linearGradient id={id("f")} x1="0" x2="1">
          <stop offset="0" stopColor="#0c4a4b" />
          <stop offset="0.5" stopColor={DEEP} />
          <stop offset="1" stopColor="#082f30" />
        </linearGradient>
        <linearGradient id={id("t")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#167572" />
          <stop offset="1" stopColor="#0f5b5a" />
        </linearGradient>
        <linearGradient id={id("cap")} x1="0" x2="1">
          <stop offset="0" stopColor="#bfe8e1" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#a6d9cf" />
        </linearGradient>
      </defs>
      {shadow && <Shadow id={id} rx={58} />}
      {/* top face */}
      <path d="M16 124 L40 106 L124 106 L124 124 Z" fill={`url(#${id("t")})`} />
      {/* window in the top showing vial caps */}
      <path d="M34 120 L48 110 L114 110 L114 120 Z" fill="#062626" />
      {[52, 68, 84, 100].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="115" rx="6.2" ry="3.2" fill={`url(#${id("cap")})`} />
          <ellipse cx={x} cy="114.2" rx="3.4" ry="1.5" fill="#fff" opacity="0.7" />
        </g>
      ))}
      {/* right side */}
      <path d="M124 106 L124 228 L118 246 L118 124 Z" fill="#072a2b" />
      {/* front */}
      <rect x="16" y="124" width="102" height="122" rx="2" fill={`url(#${id("f")})`} />
      <rect x="16" y="124" width="102" height="2" fill="#fff" opacity="0.18" />
      <rect x="24" y="146" width="86" height="80" rx="5" fill="#fff" />
      <rect x="24" y="146" width="86" height="4" rx="2" fill={TEAL} />
      <text x="31" y="167" fontSize="10" fontWeight="800" letterSpacing="-0.3" fill={DEEP} style={font}>Sterile</text>
      <text x="31" y="179" fontSize="10" fontWeight="800" letterSpacing="-0.3" fill={DEEP} style={font}>empty vials</text>
      <rect x="31" y="186" width="42" height="11" rx="5.5" fill={TEAL} />
      <text x="52" y="194" textAnchor="middle" fontSize="6.3" fontWeight="700" fill="#fff" style={font}>10 × 10 mL</text>
      <text x="31" y="214" fontSize="3.9" fill={DEEP} opacity="0.55" style={font}>Laboratory research use only</text>
      <text x="67" y="138" textAnchor="middle" fontSize="7.5" fontWeight="800" letterSpacing="1.6" fill="#fff" style={font}>ZYTHEX</text>
      <text x="67" y="238" textAnchor="middle" fontSize="4.4" fill="#8FD9CF" style={font}>Lab supplies</text>
    </svg>
  );
}

export function PrepPads({ className, shadow = true }: { className?: string; shadow?: boolean }) {
  const id = useIds();
  return (
    <svg viewBox="0 0 140 260" className={className} role="img" aria-label="Box of alcohol prep pads">
      <defs>
        <linearGradient id={id("f")} x1="0" x2="1">
          <stop offset="0" stopColor="#eef5f4" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dde9e7" />
        </linearGradient>
        <linearGradient id={id("p")} x1="0" x2="1">
          <stop offset="0" stopColor="#dfe9ea" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfdcdd" />
        </linearGradient>
      </defs>
      {shadow && <Shadow id={id} rx={60} />}
      {/* foil packet peeking out */}
      <path d="M50 128 L54 98 L90 100 L88 130 Z" fill={`url(#${id("p")})`} stroke="#c8d5d6" strokeWidth="0.6" />
      <path d="M55 104 L87 106" stroke="#c8d5d6" strokeWidth="0.6" strokeDasharray="1.5 1.5" />
      <text x="71" y="118" textAnchor="middle" fontSize="4.6" fontWeight="800" fill={TEAL} transform="rotate(3 71 118)" style={font}>ZYTHEX</text>
      {/* top face with dispenser slot */}
      <path d="M12 150 L34 132 L128 132 L128 150 Z" fill="#e3efed" />
      <ellipse cx="72" cy="141" rx="26" ry="5" fill="#9fb8b6" />
      <path d="M50 141 L54 128 L88 130 L94 141 Z" fill={`url(#${id("p")})`} />
      <path d="M128 132 L128 230 L122 246 L122 150 Z" fill="#c7dbd8" />
      {/* front */}
      <rect x="12" y="150" width="110" height="96" rx="3" fill={`url(#${id("f")})`} stroke="#d1e0de" strokeWidth="0.6" />
      <rect x="12" y="150" width="110" height="20" rx="3" fill={DEEP} />
      <text x="67" y="164" textAnchor="middle" fontSize="7.5" fontWeight="800" letterSpacing="1.6" fill="#fff" style={font}>ZYTHEX</text>
      <rect x="12" y="170" width="110" height="3" fill={TEAL} />
      <text x="22" y="190" fontSize="10" fontWeight="800" letterSpacing="-0.3" fill={DEEP} style={font}>Alcohol prep pads</text>
      <rect x="22" y="198" width="38" height="11" rx="5.5" fill={TEAL} />
      <text x="41" y="206" textAnchor="middle" fontSize="6.3" fontWeight="700" fill="#fff" style={font}>100 pack</text>
      <text x="22" y="234" fontSize="3.9" fill={DEEP} opacity="0.55" style={font}>Laboratory research use only</text>
    </svg>
  );
}

export function SupplyArt({ p, className, shadow = true }: { p: Product; className?: string; shadow?: boolean }) {
  if (p.id === "sterile-vials") return <SterileVials className={className} shadow={shadow} />;
  if (p.id === "prep-pads") return <PrepPads className={className} shadow={shadow} />;
  return <BacWater lot={p.lot} className={className} shadow={shadow} />;
}
