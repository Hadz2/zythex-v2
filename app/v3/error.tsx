"use client";

import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="grid min-h-[80dvh] place-items-center px-6 text-center" style={{ background: "#EEF6F5", color: "#0B2A2C" }}>
      <div className="max-w-[440px]">
        <p className="text-[14px] font-bold" style={{ color: "#0E7F7A" }}>Something went wrong</p>
        <h1 className="mt-2 text-[clamp(30px,8vw,46px)] font-extrabold leading-[1.04] tracking-[-0.045em]">This page didn&apos;t load</h1>
        <p className="mt-3 text-[16px]" style={{ color: "rgba(11,42,44,.64)" }}>Try again. If it keeps happening, go back to the homepage.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={() => retry()} className="h-12 rounded-full px-7 text-[15px] font-bold text-white" style={{ background: "#0B2A2C" }}>Try again</button>
          <a href="/v3" className="inline-flex h-12 items-center rounded-full bg-white px-7 text-[15px] font-bold shadow-sm">Go home</a>
        </div>
      </div>
    </div>
  );
}
