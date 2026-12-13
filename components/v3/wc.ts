/**
 * WooCommerce Store API client for the WordPress build (same origin as the shop, so the shopper's WooCommerce
 * session cookie applies). Every write returns the whole cart, priced by WooCommerce: the parent theme's BOGO fee
 * and automatic gifts are already in it. Nothing here runs in the preview build.
 */
import { wpData } from "./site";

export type WCItem = {
  key: string;
  id: number;
  quantity: number;
  name: string;
  variation: { attribute: string; value: string }[];
  item_data?: { name?: string; key?: string; value: string }[];
  prices: { price: string; regular_price: string; currency_minor_unit: number };
  totals: { line_subtotal: string; line_total: string; currency_minor_unit: number };
};
export type WCCart = {
  items: WCItem[];
  items_count: number;
  fees: { key: string; name: string; totals: { total: string; currency_minor_unit: number } }[];
  coupons: { code: string; totals: { total_discount: string; currency_minor_unit: number } }[];
  totals: { total_items: string; total_fees: string; total_discount: string; total_shipping: string | null; total_price: string; currency_minor_unit: number };
  errors?: { code: string; message: string }[];
};

let nonce = "";
const base = () => (wpData()?.storeApi ?? "/wp-json/wc/store/v1").replace(/\/$/, "");

async function call(path: string, body?: object): Promise<WCCart> {
  if (!nonce) nonce = wpData()?.nonce ?? "";
  const res = await fetch(`${base()}${path}`, {
    method: body ? "POST" : "GET",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(nonce ? { Nonce: nonce } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const n = res.headers.get("Nonce");
  if (n) nonce = n;
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(plain(json?.message) || "Something went wrong. Please try again.");
  return json as WCCart;
}

/** WooCommerce messages can contain HTML entities and tags; show plain text. */
function plain(s?: string) {
  if (!s) return "";
  const d = document.createElement("div");
  d.innerHTML = s;
  return d.textContent?.trim() ?? "";
}

export const wc = {
  cart: () => call("/cart"),
  add: (id: number, quantity = 1, extra: Record<string, string> = {}) => call("/cart/add-item", { id, quantity, ...extra }),
  update: (key: string, quantity: number) => call("/cart/update-item", { key, quantity }),
  remove: (key: string) => call("/cart/remove-item", { key }),
};

/** Minor units ("2500") → dollars (25). */
export const dollars = (v: string | null | undefined, unit = 2) => (v == null ? null : Number(v) / 10 ** unit);
