/**
 * Concept 5 Final: every business fact the homepage shows lives in this file.
 * Source: the zythexlabs.com content audit and the owner's answers (Dec 2026).
 * Change prices, stock, lots, the sale window or shipping rules here; components read from it.
 */

export type Kind = "peptide" | "supply";
export type Variant = { sku: string; strength: string; price: number; image: string };
export type Lot = { code: string; tested: string; note?: string };
export type Compound = {
  id: string;
  name: string;
  kind: Kind;
  variants: Variant[];
  inStock: boolean;
  lot: Lot;
  /** Glass colour of the powder, used for alt text only. */
  powder?: "white" | "blue";
};

const v = (slug: string, strength: string, price: number): Variant => ({ sku: slug, strength, price, image: `/c5f/vials/${slug}` });

export const CATALOG: Compound[] = [
  { id: "zl-r3", name: "ZL-R3", kind: "peptide", inStock: true, lot: { code: "R30011", tested: "Oct 15, 2026" },
    variants: [v("zl-r3-10mg", "10 mg", 55), v("zl-r3-20mg", "20 mg", 95), v("zl-r3-30mg", "30 mg", 130), v("zl-r3-60mg", "60 mg", 225)] },
  { id: "bpc-157", name: "BPC-157", kind: "peptide", inStock: true, lot: { code: "BPC0005", tested: "Oct 10, 2026" }, variants: [v("bpc-157-10mg", "10 mg", 35)] },
  { id: "ghk-cu", name: "GHK-Cu", kind: "peptide", inStock: true, powder: "blue", lot: { code: "GHK0008", tested: "Sep 28, 2026", note: "Report covers the 100 mg vial." },
    variants: [v("ghk-cu-50mg", "50 mg", 25), v("ghk-cu-100mg", "100 mg", 40)] },
  { id: "tb-500", name: "TB-500", kind: "peptide", inStock: true, lot: { code: "TB50014", tested: "Sep 28, 2026" }, variants: [v("tb-500-10mg", "10 mg", 35)] },
  { id: "zl-t2", name: "ZL-T2", kind: "peptide", inStock: true, lot: { code: "T20007", tested: "Sep 28, 2026" },
    variants: [v("zl-t2-10mg", "10 mg", 40), v("zl-t2-20mg", "20 mg", 63), v("zl-t2-30mg", "30 mg", 95), v("zl-t2-60mg", "60 mg", 170)] },
  { id: "glow", name: "GLOW", kind: "peptide", inStock: true, lot: { code: "GLW0012", tested: "Sep 28, 2026" }, variants: [v("glow-70mg", "70 mg", 70)] },
  { id: "cjc-ipa", name: "CJC-1295 No DAC + Ipamorelin", kind: "peptide", inStock: true, lot: { code: "CNI0001", tested: "Sep 28, 2026" }, variants: [v("cjc-ipa-10mg", "10 mg", 47)] },
  { id: "mots-c", name: "MOTS-C", kind: "peptide", inStock: true, lot: { code: "MTC0006", tested: "Sep 28, 2026" }, variants: [v("mots-c-10mg", "10 mg", 32), v("mots-c-40mg", "40 mg", 120)] },
  { id: "zl-tsm", name: "ZL-TSM", kind: "peptide", inStock: true, lot: { code: "TES0002", tested: "Sep 28, 2026" }, variants: [v("zl-tsm-10mg", "10 mg", 70), v("zl-tsm-20mg", "20 mg", 120)] },
  { id: "cjc-dac", name: "CJC-1295 w/ DAC", kind: "peptide", inStock: true, lot: { code: "CWD0003", tested: "Sep 28, 2026" }, variants: [v("cjc-dac-10mg", "10 mg", 55)] },
  { id: "igf-1-lr3", name: "IGF-1 LR3", kind: "peptide", inStock: true, lot: { code: "IGF0010", tested: "Sep 28, 2026" }, variants: [v("igf-1-lr3-1mg", "1 mg", 55)] },
  { id: "semax", name: "Semax", kind: "peptide", inStock: true, lot: { code: "SMX0013", tested: "Sep 28, 2026" }, variants: [v("semax-10mg", "10 mg", 25)] },
  { id: "zl-s1", name: "ZL-S1", kind: "peptide", inStock: true, lot: { code: "S10004", tested: "Sep 28, 2026" }, variants: [v("zl-s1-10mg", "10 mg", 45)] },
  { id: "selank", name: "Selank", kind: "peptide", inStock: false, lot: { code: "SEL0009", tested: "Sep 28, 2026" }, variants: [v("selank-10mg", "10 mg", 25)] },
  { id: "zythex-h2o", name: "Zythex H2O", kind: "supply", inStock: true, lot: { code: "INT-ZYTH-H2O-20261012-01", tested: "Oct 16, 2026" }, variants: [v("zythex-h2o-10ml", "10 mL", 12)] },
];

export const byCompound = (id: string) => CATALOG.find((c) => c.id === id)!;
export const bySku = (sku: string) => {
  for (const c of CATALOG) for (const x of c.variants) if (x.sku === sku) return { c, v: x };
  throw new Error(`unknown sku ${sku}`);
};
export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

/** Testing lab named on the published reports. Reports are PDFs linked from the lab results page. */
export const LAB = { name: "Axiom Analytics", scope: "Testing varies by lot. Each report lists the tests run on that lot." };

/* ------------------------------------------------------------------ the current sale */

export const SALE = {
  active: true,
  /** Buy one, get one free on the same compound and strength. Every second unit of a line is free. */
  bogo: { kinds: ["peptide"] as Kind[] },
  /** Free gift added to the cart automatically once the subtotal (after BOGO) reaches the threshold. */
  gift: { sku: "ghk-cu-50mg", threshold: 200 },
  /** Ends when the third Monday of January 2027 starts in Chicago: Jan 18, 2027, 00:00 CST (UTC−6). */
  endsAt: "2027-01-18T06:00:00Z",
  endsLabel: "Jan 18, 12:00 AM CT",
};

/* ------------------------------------------------------------------ shipping and fulfilment */

export const SHIPPING = {
  freeOver: 150,
  flat: 9.99,
  cutoffHour: 14, // 2 PM
  timeZone: "America/Chicago",
  shipDays: [1, 2, 3, 4, 5], // Mon–Fri
  carriers: ["USPS", "UPS"],
  region: "United States only",
  delivery: "1–3 business days",
  insurance: 100,
  packaging: "Vials are sealed in a branded Zythex pouch, then packed in a plain, discreet mailer.",
};

/* ------------------------------------------------------------------ entrance flow */

export const FLOW = {
  /** Minimum age to enter. */
  minAge: 21,
  /** Session flag set after verification. Only "1" is stored: never the date of birth or any answer. */
  verifiedKey: "zx-v3-verified",
  /** Session flag: the Launch Case invitation has already been shown once this session. */
  invitedKey: "zx-v3-case-invited",
  /** The invitation opens this long after the hero appears (ms). Brief: 3–5 s. */
  inviteDelayMs: 4000,
  /** One full turn of the hero ripple disc (s). Brief: 70–90 s. */
  heroRotateS: 75,
  /** Where Exit sends a visitor who leaves the gate. */
  exitUrl: "https://www.google.com",
  /** Pages readable without verification (legal pages linked from the gate). */
  open: ["/v3/verify", "/v3/terms", "/v3/privacy", "/v3/research-use"],
};

/* ------------------------------------------------------------------ links (paths of the current site) */

export const LINKS = {
  home: "/v3", // preview route of this homepage
  shop: "/shop",
  labResults: "/lab-results",
  quality: "/quality-standards",
  about: "/about",
  research: "/research-notes",
  partner: "/partner-program",
  contact: "/contact",
  faq: "/v3/faq", // preview route; the live store uses /faq
  shipping: "/shipping-handling",
  returns: "/returns-refunds",
  orderStatus: "/order-status",
  terms: "/v3/terms", // draft pages, pending legal review
  privacy: "/v3/privacy",
  researchUse: "/v3/research-use",
  verify: "/v3/verify",
  account: "/my-account",
  membership: "/membership", // planned: Zythex Rewards, Plus and Elite
};

export const BRAND = {
  legal: "Zythex Labs LLC",
  address: "422 S Main Street #1157, Lombard, IL 60148",
  email: "info@zythexlabs.com",
  phone: "(815) 364-7776",
  // No support response time is shown: none has been confirmed (master brief, business rules).
  payment: "Zelle",
  newsletter: { name: "The Zythex Network", title: "Stay ahead of the curve.", cta: "Join the List" },
  // PLACEHOLDER: no social accounts were found on the current site.
  social: [] as { label: string; href: string }[],
};

export const FAQ: [string, string][] = [
  ["Are Zythex products for human use?", "No. Every Zythex product is sold for laboratory research use only. It is not for human or veterinary use, and it is not a drug, food or cosmetic."],
  ["Where do I find the certificate for my vial?", "Every compound has a lot report on the Lab Results page. Find your compound, match the lot number, and open the PDF. Testing varies by lot; each report lists what was tested."],
  ["When will my order ship?", "Orders placed before 2 PM Central, Monday to Friday, ship the same business day. Later orders ship the next business day. Delivery takes 1–3 business days by USPS or UPS, and a tracking link is emailed when the label is created."],
  ["How much is shipping?", "Shipping is a flat $9.99, and free on orders of $150 or more. We ship within the United States only. Packages are insured up to $100."],
  ["How is my order packed?", "Your vials are sealed in a branded Zythex pouch, then packed in a plain, discreet mailer with nothing on the outside that names the contents."],
  ["How does the BOGO offer work?", "Buy one, get one free on the same compound and strength: add two of the same vial and you pay for one. It applies to peptides until Jan 18, 12:00 AM Central, and is calculated in your cart."],
  ["How do I get the free GHK-Cu?", "When your cart reaches $200 after discounts, a GHK-Cu 50 mg vial is added free. If the total drops below $200, the gift is removed."],
  ["How do I pay?", "We accept Zelle. Payment details are shown at checkout. You need an account to order, and you must be 21 or older."],
  ["Can I cancel or return an order?", "You can cancel for a full refund until the shipping label is created. Sales are final, except a wrong item (report within 14 days for a replacement), a broken or compromised vial (within 7 days), or a verified certificate discrepancy (within 30 days for a refund or replacement). Opened, reconstituted or misstored items can't be returned."],
];

/** FAQ categories. Answers stay in FAQ above, word for word; this only groups them by question. */
export const FAQ_CATS = [
  { id: "products", label: "Products & testing", icon: "shield", qs: [0, 1] },
  { id: "shipping", label: "Shipping", icon: "truck", qs: [2, 3, 4] },
  { id: "offers", label: "Offers", icon: "gift", qs: [5, 6] },
  { id: "orders", label: "Orders & payment", icon: "card", qs: [7, 8] },
] as const;
