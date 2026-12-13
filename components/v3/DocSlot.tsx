"use client";

// Slot for WordPress page content (WordPress build). The child theme renders the page's own template
// (hero, text, forms, FAQ) into #zx3-doc on the server; React keeps that markup as it is and never
// re-renders it, so the parent theme's script can still run the forms and the FAQ search.

import { useState } from "react";
import { WP } from "./site";
import { T } from "./ui";

export function DocSlot() {
  const [html] = useState(() => (typeof document === "undefined" ? "" : document.getElementById("zx3-doc")?.innerHTML ?? ""));
  if (!WP) return <p className="mx-auto mt-16 max-w-[640px] px-4 text-center text-[15px]" style={{ color: T.muted }}>On the live site this page shows the WordPress page content (about, policies, contact, FAQ, order status).</p>;
  return <div id="zx3-doc" className="zx3-doc" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
