"use client";

import type { CSSProperties } from "react";

export const T = { deep: "#070D18", ink: "#0A0A0A", teal: "#2357B5", aqua: "#78ABED", mist: "#EFF5FD", page: "#F6F9FE", muted: "#343B48", line: "#DFE6EF", ice: "#D9E8FC", black: "#000000", hover: "#17428F" };
export const h2 = "text-[30px] font-extrabold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[44px]";

export const I = {
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  bag: "M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z M9 7a3 3 0 0 1 6 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0",
  doc: "M7 3h7l4 4v14H7zM10 12h5M10 16h5",
  tag: "M3 12V4h8l10 10-8 8L3 12ZM7.5 7.5h.01",
  truck: "M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  chev: "M9 6l6 6-6 6",
  x: "M6 6l12 12M18 6L6 18",
  gift: "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  vial: "M9 3h6M10 3v4l-4 9a3 3 0 0 0 2.7 4.3h6.6A3 3 0 0 0 18 16l-4-9V3M7.5 13h9",
  drop: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z",
  mix: "M4 7h4l8 10h4M4 17h4l2.5-3.1M14.5 10.1 16 7h4M18 5l2 2-2 2M18 15l2 2-2 2",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  case: "M3 9h18v10H3zM8 9V6h8v3M3 13h18M9 13v2M15 13v2",
  sound: "M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
  mute: "M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  box: "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9",
  shield: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z",
  card: "M3 6h18v12H3zM3 10h18",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12l2-1-1-3-2 .3-1.4-1.4.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L5.8 7.3 4 7 3 10l2 1v2l-2 1 1 3 2-.3 1.4 1.4-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .3 1-3-2-1z",
  out: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",
  /** Lucide ArrowUpRight */
  upRight: "M7 7h10v10M7 17 17 7",
};

export function Icon({ d, size = 18, className, sw = 1.8 }: { d: string; size?: number; className?: string; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Product photo from public/c5f/vials. Images are 640 × 1141 with a 320 px variant. */
export function VialImg({ src, alt, className = "", style, sizes = "160px", eager = false }: { src: string; alt: string; className?: string; style?: CSSProperties; sizes?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${src}-sm.webp`}
      srcSet={`${src}-sm.webp 320w, ${src}.webp 640w`}
      sizes={sizes}
      alt={alt}
      width={320}
      height={570}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`select-none ${className}`}
      style={style}
    />
  );
}

/** The capital-Z wordmark from the handoff package (SVG, 2160 × 510). */
export function Logo({ light = false, className = "h-7 w-auto" }: { light?: boolean; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/c5v/logo/zythex-${light ? "white" : "teal"}.svg`} alt="Zythex Labs" width={2160} height={510} className={className} />;
}

/** Lucide ArrowUpRight for links that open a report or another site: an SVG, never the ↗ character
 *  (iOS draws that as a coloured emoji). Inherits the text colour. */
export function UpRight({ size = 15, className = "" }: { size?: number; className?: string }) {
  return <Icon d={I.upRight} size={size} sw={1.9} className={`inline-block shrink-0 align-[-0.15em] ${className}`} />;
}
