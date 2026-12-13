/**
 * Build target. The same components build two ways:
 * - preview (default): the /v3 design preview on Vercel, with demo cart and demo account pages.
 * - wp (NEXT_PUBLIC_ZX_TARGET=wp): the zythex-v3 WordPress child theme on zythexlabs.com. Links go to the real
 *   WordPress pages, the cart is the real WooCommerce cart, and sale/shipping facts come from the live theme.
 */
export const WP = process.env.NEXT_PUBLIC_ZX_TARGET === "wp";

/** Our catalog ids that differ from the WooCommerce product slugs on zythexlabs.com. */
const WC_SLUG: Record<string, string> = {
  "cjc-ipa": "cjc-1295-no-dac-ipamorelin",
  "cjc-dac": "cjc-1295-w-dac",
  "zl-tsm": "tesamorelin",
};
export const wcSlug = (id: string) => WC_SLUG[id] ?? id;
export const idFromSlug = (slug: string) => Object.keys(WC_SLUG).find((k) => WC_SLUG[k] === slug) ?? slug;

/** Product page URL for a catalog id. */
export const productHref = (id: string) => (WP ? `/product/${wcSlug(id)}/` : `/v3/product/${id}`);

/** One WooCommerce product or variation, as the child theme prints it. */
export type WPProduct = { slug: string; size: string; id: number; price: number; stock: boolean };
/** Data the child theme prints into each page (window.ZXWP). */
export type WPData = {
  products: WPProduct[];
  cartUrl: string;
  checkoutUrl: string;
  storeApi: string;
  nonce: string;
  ajax: string;
  freeShipMin: number;
};
export const wpData = (): WPData | null => (typeof window === "undefined" ? null : ((window as unknown as { ZXWP?: WPData }).ZXWP ?? null));
/** "10 mL" and "10 ml" are the same size. */
export const sizeKey = (s: string) => s.toLowerCase().replace(/\s+/g, "");

/** Live WooCommerce price and stock for one variant (WordPress build), or null in the preview. Call after mount. */
export function liveVariant(id: string, strength: string, single: boolean): { price: number; stock: boolean } | null {
  const list = wpData()?.products;
  if (!list?.length) return null;
  const slug = wcSlug(id);
  const rows = list.filter((p) => p.slug === slug);
  const hit = rows.find((p) => sizeKey(p.size) === sizeKey(strength)) ?? (single ? rows[0] : undefined);
  return hit ? { price: hit.price, stock: hit.stock } : { price: 0, stock: false };
}
