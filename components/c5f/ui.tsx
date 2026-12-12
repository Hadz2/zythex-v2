"use client";

import type { CSSProperties } from "react";

export const T = { deep: "#0A3D3E", ink: "#0B2A2C", teal: "#0E7F7A", aqua: "#8FD9CF", mist: "#EEF6F5", muted: "rgba(11,42,44,.64)", line: "rgba(11,42,44,.1)" };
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

export function Logo({ light = false, className = "h-7 w-auto" }: { light?: boolean; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/c5f/logo/logo-${light ? "white" : "teal"}-320.png`} alt="Zythex Labs" width={320} height={66} className={className} />;
}
