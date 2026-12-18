export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[70dvh] place-items-center" style={{ background: "#EFF5FD" }}>
      <div className="flex flex-col items-center gap-4">
        <span className="v3-rotate block size-14 rounded-full" style={{ ["--rot" as string]: "1.2s", background: "conic-gradient(from 0deg, #2357B5, #78ABED, transparent 70%)", WebkitMask: "radial-gradient(farthest-side, transparent 62%, #000 64%)", mask: "radial-gradient(farthest-side, transparent 62%, #000 64%)" }} />
        <p className="text-[14px] font-semibold" style={{ color: "rgba(7,13,24,.64)" }}>Loading…</p>
      </div>
    </div>
  );
}
