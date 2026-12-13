// Background scroll lock that holds on iPhone Safari too: the body is pinned in place (position fixed at
// the current offset) and the page returns to the same spot when the lock is released. Nested locks are
// counted, so a sheet opened from a dialog doesn't release the page early.

let depth = 0;
let saved = { y: 0, body: "", html: "" };

export function lockScroll(): () => void {
  if (typeof document === "undefined") return () => {};
  if (depth++ === 0) {
    const b = document.body, h = document.documentElement;
    saved = { y: window.scrollY, body: b.getAttribute("style") || "", html: h.style.overflow };
    h.style.overflow = "hidden"; // other components watch this to know an overlay is open
    Object.assign(b.style, { position: "fixed", top: `-${saved.y}px`, left: "0", right: "0", width: "100%", overscrollBehavior: "none" });
  }
  let done = false;
  return () => {
    if (done) return; done = true;
    if (--depth > 0) return;
    const b = document.body, h = document.documentElement;
    if (saved.body) b.setAttribute("style", saved.body); else b.removeAttribute("style");
    h.style.overflow = saved.html;
    window.scrollTo({ top: saved.y, behavior: "instant" as ScrollBehavior });
  };
}
