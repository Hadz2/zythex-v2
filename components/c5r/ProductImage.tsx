import { Vial, type VialSkin } from "@/components/Vial";
import type { Product } from "@/lib/products";
import { SupplyArt } from "./SupplyArt";

/**
 * The single place product imagery is drawn in Concept 5 Refined.
 * Peptides render the code-drawn vial, lab supplies their drawn packaging. When final photography
 * exists, set `image` on the product in lib/products.ts (a cut-out transparent PNG/WebP framed like the
 * 140 × 260 mockup) and every card, rack slot, carousel and cart thumbnail switches to it.
 */
export function ProductImage({ p, skin, className, shadow = true }: { p: Product; skin: VialSkin; className?: string; shadow?: boolean }) {
  if (p.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.image} alt={`${p.name} ${p.mg}`} className={`${className ?? ""} object-contain`} loading="lazy" />;
  }
  if (p.kind === "supply") return <SupplyArt p={p} className={className} shadow={shadow} />;
  return <Vial skin={skin} name={p.name} mg={p.mg} lot={p.lot} shadow={shadow} className={className} />;
}
