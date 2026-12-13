"use client";

// Grouped mobile navigation: a frosted full-height sheet with Shop / Explore / Support.
// Escape, the close button or a tap on the backdrop closes it; focus is trapped inside while open,
// the page behind does not scroll, and focus returns to the menu button on close.

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LINKS } from "./config";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, Logo, T } from "./ui";

type Item = { label: string; href?: string; icon: string; note?: string; onClick?: () => void };

export const openLaunchCase = () => window.dispatchEvent(new CustomEvent("c5v:case"));

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = useSafeReduce();
  const panel = useRef<HTMLDivElement>(null);
  const [shop, setShop] = useState(false);

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter((el) => !el.closest("[inert]"));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); html.style.overflow = prev; back?.focus?.(); };
  }, [open, onClose]);

  useEffect(() => { if (!open) setShop(false); }, [open]);

  const explore: Item[] = [
    { label: "Lab Results", href: LINKS.labResults, icon: I.doc },
    { label: "Mix & Match", href: `${LINKS.home}#mix`, icon: I.mix },
    { label: "Membership", href: LINKS.membership, icon: I.star },
    { label: "Launch Case", icon: I.case, note: "Preview", onClick: () => { onClose(); setTimeout(openLaunchCase, 220); } },
  ];
  const support: Item[] = [
    { label: "FAQ", href: LINKS.faq, icon: I.help },
    { label: "Contact Us", href: LINKS.contact, icon: I.mail },
    { label: "My Account", href: LINKS.account, icon: I.user },
  ];
  const shopItems: Item[] = [
    { label: "All Compounds", href: LINKS.shop, icon: I.grid },
    { label: "Peptides", href: `${LINKS.shop}?category=peptides`, icon: I.vial },
    { label: "Lab Supplies", href: `${LINKS.shop}?category=lab-supplies`, icon: I.drop },
  ];

  let n = 0; // stagger index
  const enter = () => {
    const i = n++;
    return reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.06 + i * 0.035, duration: 0.32, ease: [0.16, 1, 0.3, 1] as const } };
  };

  const row = (it: Item) => {
    const inner = (
      <>
        <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-white shadow-[0_1px_0_rgba(255,255,255,.9),0_6px_16px_-10px_rgba(11,42,44,.4)]" style={{ color: T.teal }}><Icon d={it.icon} size={18} /></span>
        <span className="flex-1 text-[16.5px] font-semibold" style={{ color: T.ink }}>{it.label}</span>
        {it.note && <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: T.aqua, color: T.deep }}>{it.note}</span>}
        <Icon d={I.chev} size={16} className="opacity-40" />
      </>
    );
    const cls = "flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left transition-colors active:bg-white/70 [@media(hover:hover)]:hover:bg-white/60";
    return it.href ? <a key={it.label} href={it.href} onClick={onClose} className={cls}>{inner}</a> : <button key={it.label} onClick={it.onClick} className={cls}>{inner}</button>;
  };

  const group = (title: string, children: React.ReactNode) => (
    <motion.section {...enter()} className="rounded-[24px] bg-white/45 p-1.5 ring-1 ring-white/70" aria-label={title}>
      <h2 className="px-3 pb-1 pt-2 text-[12.5px] font-bold" style={{ color: T.muted }}>{title}</h2>
      {children}
    </motion.section>
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <motion.div className="absolute inset-0" style={{ background: "rgba(10,40,42,.28)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 right-0 flex w-full flex-col overflow-y-auto overscroll-contain px-3 pb-[max(16px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))] backdrop-blur-2xl sm:max-w-[420px] sm:rounded-l-[32px]"
            style={{ background: "linear-gradient(180deg, rgba(238,250,248,.92) 0%, rgba(214,240,236,.9) 100%)", boxShadow: "0 30px 80px -20px rgba(11,42,44,.45)" }}
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduce ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between py-2 pl-3">
              <Logo className="h-[22px] w-auto" />
              <button data-autofocus onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-full bg-white/80 shadow-sm" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
            </div>

            <div className="mt-3 grid gap-3">
              {group("Shop", <>
                <button onClick={() => setShop((v) => !v)} aria-expanded={shop} aria-controls="c5v-menu-shop" className="flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left active:bg-white/70">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[14px] text-white" style={{ background: T.ink }}><Icon d={I.bag} size={18} /></span>
                  <span className="flex-1 text-[16.5px] font-semibold" style={{ color: T.ink }}>Shop compounds</span>
                  <Icon d={I.chev} size={16} className={`opacity-50 transition-transform duration-300 ${shop ? "rotate-90" : ""}`} />
                </button>
                <div id="c5v-menu-shop" className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none" style={{ gridTemplateRows: shop ? "1fr" : "0fr" }}>
                  <div className="overflow-hidden" inert={!shop}>
                    <div className="ml-6 border-l pl-2" style={{ borderColor: "rgba(11,42,44,.1)" }}>
                      {shopItems.map(row)}
                    </div>
                  </div>
                </div>
              </>)}
              {group("Explore", explore.map(row))}
              {group("Support", support.map(row))}
            </div>

            <motion.p {...enter()} className="mt-auto px-3 pt-6 text-[12px] leading-relaxed" style={{ color: T.muted }}>For laboratory research use only. Not for human or veterinary use. 21+.</motion.p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
