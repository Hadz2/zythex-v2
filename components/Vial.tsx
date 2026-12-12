import { useId } from "react";

export type VialSkin = {
  capTop: string; // flip-off cap colour
  capRing: string; // crimp collar
  glass: "clear" | "frost" | "smoke";
  label: string; // label paper
  ink: string; // label text
  band: string; // accent band
  brand: string; // wordmark on the label
  layout: "tide" | "grove" | "daybreak" | "refined" | "signature";
};

type Props = {
  skin: VialSkin;
  name: string;
  mg: string;
  lot?: string;
  className?: string;
  shadow?: boolean;
  title?: string;
};

/** A parameterised 10 ml research vial used as the temporary product mockup in every concept. */
export function Vial({ skin, name, mg, lot = "ZX-2611", className, shadow = true, title }: Props) {
  const raw = useId().replace(/:/g, "");
  const id = (s: string) => `${raw}-${s}`;
  const glassFill =
    skin.glass === "smoke" ? ["#2a2622", "#4a423a", "#1a1714"] : skin.glass === "frost" ? ["#e8f1f1", "#ffffff", "#d6e2e3"] : ["#eef3f4", "#ffffff", "#dfe7ea"];
  const isDarkGlass = skin.glass === "smoke";

  return (
    <svg viewBox="0 0 140 260" className={className} role="img" aria-label={title ?? `${name} ${mg} vial`}>
      <defs>
        <linearGradient id={id("glass")} x1="0" x2="1">
          <stop offset="0" stopColor={glassFill[2]} />
          <stop offset="0.28" stopColor={glassFill[1]} />
          <stop offset="0.62" stopColor={glassFill[0]} />
          <stop offset="1" stopColor={glassFill[2]} />
        </linearGradient>
        <linearGradient id={id("metal")} x1="0" x2="1">
          <stop offset="0" stopColor={skin.capRing} stopOpacity="0.75" />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.55" stopColor={skin.capRing} />
          <stop offset="1" stopColor={skin.capRing} stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={id("cap")} x1="0" x2="1">
          <stop offset="0" stopColor={skin.capTop} stopOpacity="0.85" />
          <stop offset="0.3" stopColor={skin.capTop} />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor={skin.capTop} />
          <stop offset="1" stopColor={skin.capTop} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={id("label")} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.32" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id("body")}>
          <path d="M30 96 Q30 84 44 80 L96 80 Q110 84 110 96 L110 236 Q110 246 100 246 L40 246 Q30 246 30 236 Z" />
        </clipPath>
      </defs>

      {shadow && <ellipse cx="70" cy="249" rx="48" ry="7" fill={`url(#${id("shadow")})`} />}

      {/* glass body */}
      <path d="M30 96 Q30 84 44 80 L96 80 Q110 84 110 96 L110 236 Q110 246 100 246 L40 246 Q30 246 30 236 Z" fill={`url(#${id("glass")})`} stroke={isDarkGlass ? "#0d0b09" : "#c9d6d9"} strokeWidth="0.8" />
      {/* lyophilised cake */}
      <g clipPath={`url(#${id("body")})`}>
        <path d="M30 222 Q50 214 70 218 Q92 222 110 214 L110 250 L30 250 Z" fill={isDarkGlass ? "#d9cfc2" : "#ffffff"} opacity={isDarkGlass ? 0.55 : 0.95} />
      </g>
      {/* neck */}
      <rect x="48" y="62" width="44" height="20" rx="3" fill={`url(#${id("glass")})`} stroke={isDarkGlass ? "#0d0b09" : "#c9d6d9"} strokeWidth="0.8" />
      {/* crimp collar */}
      <rect x="42" y="40" width="56" height="28" rx="4" fill={`url(#${id("metal")})`} />
      <rect x="42" y="61" width="56" height="5" rx="2" fill="#000" opacity="0.12" />
      {/* flip-off cap */}
      <rect x="38" y="14" width="64" height="30" rx="7" fill={`url(#${id("cap")})`} />
      <rect x="38" y="14" width="64" height="7" rx="3.5" fill="#fff" opacity="0.18" />

      {/* label */}
      <g clipPath={`url(#${id("body")})`}>
        {skin.layout === "tide" && (
          <g>
            <rect x="30" y="112" width="80" height="96" fill={skin.label} />
            <rect x="30" y="112" width="80" height="6" fill={skin.band} />
            <text x="70" y="136" textAnchor="middle" fontSize="9.5" fontWeight="800" letterSpacing="-0.2" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{skin.brand}</text>
            <text x="70" y="163" textAnchor="middle" fontSize={name.length > 8 ? 10.5 : name.length > 6 ? 12.5 : 14} fontWeight="800" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{name}</text>
            <rect x="52" y="171" width="36" height="12" rx="6" fill={skin.band} />
            <text x="70" y="180" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-display), system-ui" }}>{mg}</text>
            <text x="70" y="199" textAnchor="middle" fontSize="4.6" fill={skin.ink} opacity="0.6" style={{ fontFamily: "var(--font-display), system-ui" }}>{lot} · research use only</text>
          </g>
        )}
        {skin.layout === "grove" && (
          <g>
            <rect x="30" y="104" width="80" height="112" fill={skin.label} />
            <rect x="92" y="104" width="18" height="112" fill={skin.band} />
            <text x="101" y="160" textAnchor="middle" fontSize="9" fontWeight="800" fill={skin.label} transform="rotate(-90 101 160)" style={{ fontFamily: "var(--font-display), system-ui" }} letterSpacing="0.5">{skin.brand}</text>
            <text x="38" y="128" fontSize={name.length > 9 ? 8 : name.length > 7 ? 9.5 : 12.5} fontWeight="800" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{name}</text>
            <rect x="38" y="135" width="30" height="11" rx="5.5" fill={skin.ink} />
            <text x="53" y="143" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={skin.label} style={{ fontFamily: "var(--font-display), system-ui" }}>{mg}</text>
            <circle cx="44" cy="186" r="6" fill="none" stroke={skin.ink} strokeOpacity="0.35" strokeWidth="0.8" />
            <path d="M41 186 l2 2 l4 -4" stroke={skin.ink} strokeWidth="1" fill="none" />
            <text x="53" y="185" fontSize="4.6" fontWeight="700" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>Purity ≥ 99%</text>
            <text x="53" y="191" fontSize="4" fill={skin.ink} opacity="0.6" style={{ fontFamily: "var(--font-display), system-ui" }}>{lot}</text>
            <text x="38" y="208" fontSize="4" fill={skin.ink} opacity="0.55" style={{ fontFamily: "var(--font-display), system-ui" }}>For laboratory research only</text>
          </g>
        )}
        {skin.layout === "daybreak" && (
          <g>
            <rect x="30" y="108" width="80" height="104" fill={skin.label} />
            <circle cx="70" cy="136" r="15" fill="none" stroke={skin.band} strokeWidth="1.2" />
            <path d="M58 136 h24" stroke={skin.band} strokeWidth="1.2" />
            <circle cx="70" cy="136" r="7" fill={skin.band} opacity="0.9" />
            <text x="70" y="168" textAnchor="middle" fontSize={name.length > 8 ? 10 : name.length > 6 ? 12 : 13.5} fontWeight="800" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }} letterSpacing="-0.3">{name}</text>
            <text x="70" y="180" textAnchor="middle" fontSize="6.5" fontWeight="600" fill={skin.band} style={{ fontFamily: "var(--font-display), system-ui" }} letterSpacing="1.2">{mg.toUpperCase()}</text>
            <line x1="42" x2="98" y1="188" y2="188" stroke={skin.ink} strokeOpacity="0.2" strokeWidth="0.6" />
            <text x="70" y="198" textAnchor="middle" fontSize="6.5" fontWeight="800" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }} letterSpacing="2">{skin.brand}</text>
            <text x="70" y="206" textAnchor="middle" fontSize="3.8" fill={skin.ink} opacity="0.55" style={{ fontFamily: "var(--font-display), system-ui" }}>{lot} · in vitro research only</text>
          </g>
        )}
        {skin.layout === "refined" && (
          <g>
            <rect x="30" y="104" width="80" height="112" fill={skin.label} />
            <rect x="30" y="104" width="80" height="5" fill={skin.band} />
            <g transform="translate(62.5 117) scale(0.375)">
              <path d="M10 2H30C16 12 24 28 10 38L0 20Z" fill={skin.ink} transform="translate(-1.4 0)" stroke={skin.ink} strokeWidth="3" strokeLinejoin="round" />
              <path d="M30 2L40 20L30 38H10C24 28 16 12 30 2Z" fill={skin.band} transform="translate(1.4 0)" stroke={skin.band} strokeWidth="3" strokeLinejoin="round" />
            </g>
            <text x="70" y="150" textAnchor="middle" fontSize={name.length > 8 ? 10.5 : name.length > 6 ? 12.5 : 14.5} fontWeight="800" letterSpacing="-0.4" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{name}</text>
            <text x="70" y="163" textAnchor="middle" fontSize="7" fontWeight="700" fill={skin.band} style={{ fontFamily: "var(--font-display), system-ui" }}>{mg}</text>
            <line x1="44" x2="96" y1="174" y2="174" stroke={skin.ink} strokeOpacity="0.14" strokeWidth="0.6" />
            <text x="70" y="186" textAnchor="middle" fontSize="5.6" fontWeight="800" letterSpacing="1.6" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{skin.brand}</text>
            <text x="70" y="197" textAnchor="middle" fontSize="4.2" fill={skin.ink} opacity="0.6" style={{ fontFamily: "var(--font-display), system-ui" }}>Lot {lot}</text>
            <text x="70" y="204" textAnchor="middle" fontSize="3.8" fill={skin.ink} opacity="0.5" style={{ fontFamily: "var(--font-display), system-ui" }}>Laboratory research use only</text>
          </g>
        )}
        {skin.layout === "signature" && (
          <g>
            {/* Grove's label architecture in Tide colours: white wrap, deep-teal vertical brand band, family accent */}
            <rect x="30" y="104" width="80" height="112" fill={skin.label} />
            <rect x="92" y="104" width="18" height="112" fill={skin.ink} />
            <text x="101" y="160" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff" transform="rotate(-90 101 160)" letterSpacing="1.2" style={{ fontFamily: "var(--font-display), system-ui" }}>{skin.brand}</text>
            <rect x="30" y="104" width="62" height="4" fill={skin.band} />
            <text x="37" y="127" fontSize={name.length > 9 ? 8 : name.length > 7 ? 9.5 : 12.5} fontWeight="800" letterSpacing="-0.3" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>{name}</text>
            <rect x="37" y="134" width="30" height="11" rx="5.5" fill={skin.band} />
            <text x="52" y="142" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#ffffff" style={{ fontFamily: "var(--font-display), system-ui" }}>{mg}</text>
            <line x1="37" x2="86" y1="172" y2="172" stroke={skin.ink} strokeOpacity="0.14" strokeWidth="0.6" />
            <rect x="37" y="178" width="9" height="9" rx="2.6" fill={skin.ink} />
            <path d="M39.6 180.6h3.8l-3.8 3.8h3.8" stroke="#fff" strokeWidth="0.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <text x="49.5" y="182.2" fontSize="4.4" fontWeight="700" fill={skin.ink} style={{ fontFamily: "var(--font-display), system-ui" }}>Lot {lot}</text>
            <text x="49.5" y="187.4" fontSize="3.7" fill={skin.ink} opacity="0.6" style={{ fontFamily: "var(--font-display), system-ui" }}>Store at -20 °C</text>
            <text x="37" y="207" fontSize="3.8" fill={skin.ink} opacity="0.55" style={{ fontFamily: "var(--font-display), system-ui" }}>Laboratory research use only</text>
          </g>
        )}
        <rect x="30" y="100" width="80" height="120" fill={`url(#${id("label")})`} />
      </g>

      {/* glass highlights */}
      <path d="M35 100 Q35 92 39 89 L39 236 Q35 234 35 228 Z" fill="#fff" opacity={isDarkGlass ? 0.16 : 0.55} />
      <rect x="99" y="96" width="3" height="136" rx="1.5" fill="#fff" opacity={isDarkGlass ? 0.1 : 0.45} />
    </svg>
  );
}
