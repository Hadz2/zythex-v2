// Zythex brand marks for Concept 4.
// Symbol: a flat-top hexagon (the "hex" in Zythex, and the ring shape of a molecule) split by one
// wave. Its top edge, the wave and its bottom edge trace a Z; the two halves read as air over water.
// Wordmark: monoline lowercase built on one 24-unit x-height with round terminals, drawn as paths.

export const T = {
  ink: "#072A2B", // text, primary buttons
  deep: "#0A3D3E", // deep water, footer
  teal: "#0E7F7A", // brand teal
  lagoon: "#16A396", // bright teal for highlights on dark
  aqua: "#8FD9CF", // signature accent
  foam: "#DDF3EF",
  mist: "#EEF6F5",
};

export const HEX_LEFT = "M10 2H30C16 12 24 28 10 38L0 20Z";
export const HEX_RIGHT = "M30 2L40 20L30 38H10C24 28 16 12 30 2Z";

export function HexMark({ size = 34, top = T.aqua, bottom = T.deep, className }: { size?: number; top?: string; bottom?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-3 -1 46 42" className={className} aria-hidden>
      <path d={HEX_LEFT} transform="translate(-1.5 0)" fill={top} stroke={top} strokeWidth="3" strokeLinejoin="round" />
      <path d={HEX_RIGHT} transform="translate(1.5 0)" fill={bottom} stroke={bottom} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

const LETTERS = [
  "M0 0H17L0 24H17", // z
  "M24 0L35.4 19.6 M42 0L29.5 34", // y
  "M53.5 -9V16.5C53.5 21.5 56 24 60.5 24H62.5 M48 0H62.5", // t
  "M69.5 -11V24 M69.5 10C69.5 3.5 73.5 0 78.5 0C84 0 87.5 3.5 87.5 9.5V24", // h
  "M94.5 12.4H116C116 5 111 0 105.2 0C98.8 0 94 5.3 94 12C94 18.8 98.8 24 105.4 24C109.6 24 112.8 22.2 114.8 19", // e
  "M123 0L141 24 M141 0L123 24", // x
];

export function Wordmark({ height = 20, color = T.ink, className, title }: { height?: number; color?: string; className?: string; title?: string }) {
  return (
    <svg viewBox="-3 -14 147 51" height={height} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ overflow: "visible" }}>
      <g fill="none" stroke={color} strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round">
        {LETTERS.map((d) => <path key={d} d={d} />)}
      </g>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5" aria-label="Zythex Labs" role="img">
      <HexMark size={32} top={T.aqua} bottom={light ? T.lagoon : T.deep} />
      <span className="flex items-baseline gap-1.5">
        <Wordmark height={21} color={light ? "#fff" : T.ink} />
        <span className="text-[10.5px] font-bold tracking-[0.02em]" style={{ color: light ? "rgba(255,255,255,.6)" : "rgba(7,42,43,.5)" }}>labs</span>
      </span>
    </span>
  );
}
