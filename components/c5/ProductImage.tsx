import { Vial, type VialSkin } from "@/components/Vial";
import type { Product } from "@/lib/products";

/**
 * The single place product imagery is drawn in Concept 5.
 * Today it renders the code-drawn vial. When final photography exists, add `image` to the product
 * in lib/products.ts (a transparent PNG or WebP of the vial, cut out) and every card, carousel,
 * showcase and cart thumbnail switches to it with no layout changes.
 */
export function ProductImage({ p, skin, className, shadow = true }: { p: Product; skin: VialSkin; className?: string; shadow?: boolean }) {
  if (p.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.image} alt={`${p.name} ${p.mg}`} className={`${className ?? ""} object-contain`} loading="lazy" />;
  }
  return <Vial skin={skin} name={p.name} mg={p.mg} lot={p.lot} shadow={shadow} className={className} />;
}
