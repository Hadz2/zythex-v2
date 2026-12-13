"use client";

// Grouped mobile navigation: a frosted full-height sheet with Shop / Explore / Support / Account, with a product strip.
// Escape, the close button or a tap on the backdrop closes it; focus is trapped inside while open,
// the page behind does not scroll, and focus returns to the menu button on close.

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LINKS, byCompound, money } from "./config";
import { WP, productHref } from "./site";
import { lockScroll } from "./scrollLock";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, Logo, T, VialImg } from "./ui";

type Item = { label: string; href?: string; icon: string; note?: string; onClick?: () => void };

const STRIP = ["bpc-157", "ghk-cu", "zl-r3", "tb-500", "mots-c", "zythex-h2o"];

export const openLaunchCase = () => window.dispatchEvent(new CustomEvent("v3:case"));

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
    const unlock = lockScroll();
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); unlock(); back?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);

  useEffect(() => { if (!open) setShop(false); }, [open]);

  const explore: Item[] = [
    { label: "Lab Results", href: LINKS.labResults, icon: I.doc },
    { label: "Mix & Match", href: LINKS.mixMatch, icon: I.mix },
    { label: "Membership", href: LINKS.membership, icon: I.star },
    { label: "Zythex Launch Case", icon: I.case, note: WP ? "Win a prize" : "Preview", onClick: () => { onClose(); setTimeout(openLaunchCase, 220); } },
  ].filter((it) => (WP ? it.href || it.onClick : true));
  const support: Item[] = [
    { label: "FAQ", href: LINKS.faq, icon: I.help },
    { label: "Contact Us", href: LINKS.contact, icon: I.mail },
    { label: "Shipping & Delivery", href: LINKS.shipping, icon: I.truck },
    { label: "Returns & Refunds", href: LINKS.returns, icon: I.box },
  ];
  const account: Item[] = [
    { label: "My Account", href: LINKS.account, icon: I.user },
    { label: "Order History", href: LINKS.orders, icon: I.doc },
    { label: "Rewards", href: LINKS.rewards, icon: I.gift },
  ].filter((it) => !("href" in it) || it.href);
  const shopItems: Item[] = [
    { label: "All Compounds", href: LINKS.shop, icon: I.grid },
    { label: "Peptides", href: `${LINKS.shop}?cat=peptides`, icon: I.vial },
    { label: "Lab Supplies", href: `${LINKS.shop}?cat=supplies`, icon: I.drop },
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
        <div className="fixed inset-0 z-[90] overscroll-none lg:hidden">
          <motion.div className="absolute inset-0 touch-none" style={{ background: "rgba(10,40,42,.28)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }} onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden backdrop-blur-2xl sm:max-w-[420px] sm:rounded-l-[32px]"
            style={{ background: "linear-gradient(180deg, rgba(238,250,248,.92) 0%, rgba(214,240,236,.9) 100%)", boxShadow: "0 30px 80px -20px rgba(11,42,44,.45)" }}
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduce ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* header stays put; only the list below scrolls, and only vertically */}
            <div className="flex shrink-0 items-center justify-between px-3 pb-2 pl-6 pt-[max(14px,env(safe-area-inset-top))]">
              <Logo className="h-[22px] w-auto" />
              <button data-autofocus onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-full bg-white/80 shadow-sm" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
            </div>
            <div className="flex min-h-0 flex-1 touch-pan-y flex-col overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-[max(16px,env(safe-area-inset-bottom))] [-webkit-overflow-scrolling:touch]">
            <div className="mt-1 grid gap-3">
              {group("Shop", <>
                <button onClick={() => setShop((v) => !v)} aria-expanded={shop} aria-controls="v3-menu-shop" className="flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left active:bg-white/70">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[14px] text-white" style={{ background: T.ink }}><Icon d={I.bag} size={18} /></span>
                  <span className="flex-1 text-[16.5px] font-semibold" style={{ color: T.ink }}>Shop compounds</span>
                  <Icon d={I.chev} size={16} className={`opacity-50 transition-transform duration-300 ${shop ? "rotate-90" : ""}`} />
                </button>
                <div id="v3-menu-shop" className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none" style={{ gridTemplateRows: shop ? "1fr" : "0fr" }}>
                  <div className="overflow-hidden" inert={!shop}>
                    <div className="ml-6 border-l pl-2" style={{ borderColor: "rgba(11,42,44,.1)" }}>
                      {shopItems.map(row)}
                    </div>

                  </div>
                </div>
                {/* product visual strip */}
                    <ul className="mt-2 grid grid-cols-3 gap-2 px-1.5 pb-2" aria-label="Popular compounds">
                      {STRIP.map((id) => { const c = byCompound(id); return (
                        <li key={id} className="min-w-0">
                          <a href={productHref(id)} onClick={onClose} className="flex w-full flex-col items-center rounded-2xl bg-white/70 px-2 pb-2 pt-3 text-center ring-1 ring-white">
                            <VialImg src={c.variants[0].image} alt="" sizes="60px" className="h-[86px] w-auto drop-shadow-[0_8px_8px_rgba(11,42,44,.2)]" />
                            <span className="mt-1.5 line-clamp-1 text-[12px] font-bold" style={{ color: T.ink }}>{c.name}</span>
                            <span className="text-[11.5px]" style={{ color: T.muted }}>{money(c.variants[0].price)}</span>
                          </a>
                        </li>
                      ); })}
                    </ul>
              </>)}
              {group("Explore", explore.map(row))}
              {group("Support", support.map(row))}
              {group("Account", account.map(row))}
            </div>

            <motion.p {...enter()} className="mt-auto px-3 pt-6 text-[12px] leading-relaxed" style={{ color: T.muted }}>For laboratory research use only. Not for human or veterinary use. 21+.</motion.p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
