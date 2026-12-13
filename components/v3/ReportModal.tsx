"use client";

// The lot certificate for one compound, in a dialog: the published Axiom report (LotReport) where the
// live report data exists, otherwise the lot card. Opened from product cards and the product page.

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LINKS, REPORTS } from "./config";
import { LotReport, liveLot } from "./LotReport";
import { lockScroll } from "./scrollLock";
import { useSafeReduce } from "./useSafeReduce";
import { I, Icon, T } from "./ui";

/** A report a visitor can actually open: the published certificate link, or the live report data. */
export const hasReport = (id: string) => { const r = REPORTS.find((x) => x.id === id); return !!r && (!!r.pdf || !!liveLot(r.lot)); };

export function ReportModal({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const reduce = useSafeReduce();
  const r = REPORTS.find((x) => x.id === id)!;
  const box = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll(), prev = document.activeElement as HTMLElement | null;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    setTimeout(() => box.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true }), 50);
    return () => { document.removeEventListener("keydown", k); unlock(); prev?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);
  if (!host) return null;
  // portalled to <body>: cards sit inside transformed carousels, which would trap a fixed overlay
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[126] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 touch-none bg-[#0B2A2C]/45 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div ref={box} role="dialog" aria-modal="true" aria-label={`${r.compound} lab report`}
            className="relative max-h-[88dvh] w-full touch-pan-y overflow-y-auto overscroll-contain rounded-t-[28px] bg-[#F4FAF9] px-4 pb-[max(18px,env(safe-area-inset-bottom))] pt-3 sm:max-w-[560px] sm:rounded-[28px] sm:px-6 sm:pt-5"
            initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }} transition={{ type: "tween", duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}>
            <span className="mx-auto mb-2 block h-1.5 w-10 rounded-full bg-[rgba(11,42,44,.15)] sm:hidden" aria-hidden />
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[17px] font-bold" style={{ color: T.ink }}><Icon d={I.doc} size={18} className="text-[#0E7F7A]" />{r.compound} lab report</p>
              <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-white" style={{ color: T.ink }}><Icon d={I.x} size={18} /></button>
            </div>
            {liveLot(r.lot) ? <LotReport lot={r.lot} href={r.pdf} /> : (
              <div className="mt-4 rounded-[22px] bg-white p-5">
                <dl className="grid grid-cols-2 gap-3 text-[14px]">
                  <div><dt style={{ color: T.muted }}>Lot</dt><dd className="break-all font-bold" style={{ color: T.teal }}>{r.lot}</dd></div>
                  <div><dt style={{ color: T.muted }}>Report date</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.tested}</dd></div>
                  <div className="col-span-2"><dt style={{ color: T.muted }}>Tested by</dt><dd className="font-semibold" style={{ color: T.ink }}>{r.lab}</dd></div>
                </dl>
                {!r.pdf && <p className="mt-3 text-[13.5px]" style={{ color: T.muted }}>This lot&apos;s PDF is pending publication.</p>}
              </div>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {r.pdf && <a href={r.pdf} target="_blank" rel="noopener" className="zb zb-sq flex h-12 items-center justify-center gap-2 text-[14.5px] font-bold">Open full certificate<Icon d="M7 17L17 7M8 7h9v9" size={16} /></a>}
              <a href={`${LINKS.labResults}?q=${encodeURIComponent(r.lot)}#library`} className="zb2 flex h-12 items-center justify-center gap-2 rounded-[16px] text-[14.5px] font-bold">All lab results</a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    host,
  );
}
