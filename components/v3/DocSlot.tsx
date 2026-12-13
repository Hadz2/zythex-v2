"use client";

// Slot for WordPress page content (WordPress build). The child theme renders the page's own template
// (hero, text, forms, FAQ) into #zx3-doc on the server; React keeps that markup as it is and never
// re-renders it, so the parent theme's script can still run the forms and the FAQ search.
// Pages with their own hero composition get it mounted above the hero pill (a portal into that markup).

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HeroArt, type ArtVariant } from "./HeroArt";
import { WP } from "./site";
import { T } from "./ui";

/** WordPress page slug → hero composition. */
const ART: Record<string, ArtVariant> = { about: "about", "shipping-handling": "shipping" };

export function DocSlot() {
  const [html] = useState(() => (typeof document === "undefined" ? "" : document.getElementById("zx3-doc")?.innerHTML ?? ""));
  const box = useRef<HTMLDivElement>(null);
  const [art, setArt] = useState<{ el: HTMLElement; v: ArtVariant } | null>(null);
  useEffect(() => {
    const v = ART[location.pathname.replace(/^\/+|\/+$/g, "").split("/").pop() ?? ""];
    const hero = box.current?.querySelector<HTMLElement>(".zxh"), inner = hero?.querySelector<HTMLElement>(".zxh-in");
    if (!v || !hero || !inner) return;
    const el = document.createElement("div"); el.className = "zxh-art";
    inner.insertBefore(el, inner.querySelector(".zxh-p") ?? inner.querySelector("h1"));
    hero.classList.add("has-art");
    setArt({ el, v });
    return () => { el.remove(); hero.classList.remove("has-art"); };
  }, []);
  if (!WP) return <p className="mx-auto mt-16 max-w-[640px] px-4 text-center text-[15px]" style={{ color: T.muted }}>On the live site this page shows the WordPress page content (about, policies, contact, FAQ, order status).</p>;
  return (
    <>
      <div ref={box} id="zx3-doc" className="zx3-doc" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      {art && createPortal(<HeroArt variant={art.v} />, art.el)}
    </>
  );
}
