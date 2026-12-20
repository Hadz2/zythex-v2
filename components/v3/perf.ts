"use client";

// Site-wide smoothness helpers, started once by the Gate:
// 1. While the page is being scrolled, <html> gets .zx-scrolling and decorative loops (particles, vial sway,
//    glints, floats, the hero wave) hold still, so the phone spends every frame on the scroll itself.
// 2. Pages open faster: browsers with Speculation Rules (Chrome, Edge, Android) prerender a page as soon as a
//    finger touches its link or the pointer rests on it; others get a low-priority prefetch of the same page.
//    Never for cart, checkout, account, sign-out, admin or add-to-cart links.

const SKIP = /\/(cart|checkout|my-account|wp-admin|wp-login|logout)|add-to-cart|customer-logout|\?|#/;

let started = false;
export function startPerf() {
  if (started || typeof window === "undefined") return;
  started = true;

  // 1. scroll flag
  const root = document.documentElement;
  let t = 0;
  addEventListener("scroll", () => {
    if (!t) root.classList.add("zx-scrolling");
    clearTimeout(t);
    t = window.setTimeout(() => { root.classList.remove("zx-scrolling"); t = 0; }, 160);
  }, { passive: true });

  // 2. prerender / prefetch same-site pages on intent
  if (HTMLScriptElement.supports?.("speculationrules")) {
    const s = document.createElement("script");
    s.type = "speculationrules";
    s.textContent = JSON.stringify({
      prerender: [{
        where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/cart*" } }, { not: { href_matches: "/checkout*" } }, { not: { href_matches: "/my-account*" } },
          { not: { href_matches: "/wp-*" } }, { not: { href_matches: "/*logout*" } }, { not: { selector_matches: "[target=_blank], [download], [href*='?'], [href*='add-to-cart']" } }] },
        eagerness: "moderate",
      }],
    });
    document.head.appendChild(s);
    return;
  }
  const done = new Set<string>();
  const warm = (e: Event) => {
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || a.target === "_blank" || a.origin !== location.origin) return;
    const u = a.pathname;
    if (u === location.pathname || done.has(u) || SKIP.test(a.href.replace(location.origin, ""))) return;
    done.add(u);
    const l = document.createElement("link");
    l.rel = "prefetch"; l.href = u; l.as = "document";
    document.head.appendChild(l);
  };
  addEventListener("touchstart", warm, { passive: true, capture: true });
  addEventListener("mouseover", warm, { passive: true, capture: true });
}
