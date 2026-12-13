export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid min-h-[70dvh] place-items-center" style={{ background: "#EEF6F5" }}>
      <div className="flex flex-col items-center gap-4">
        <span className="v3-rotate block size-14 rounded-full" style={{ ["--rot" as string]: "1.2s", background: "conic-gradient(from 0deg, #0E7F7A, #8FD9CF, transparent 70%)", WebkitMask: "radial-gradient(farthest-side, transparent 62%, #000 64%)", mask: "radial-gradient(farthest-side, transparent 62%, #000 64%)" }} />
        <p className="text-[14px] font-semibold" style={{ color: "rgba(11,42,44,.64)" }}>Loading…</p>
      </div>
    </div>
  );
}
