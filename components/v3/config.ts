/**
 * Concept 5 Final: every business fact the homepage shows lives in this file.
 * Source: the zythexlabs.com content audit and the owner's answers (Dec 2026).
 * Change prices, stock, lots, the sale window or shipping rules here; components read from it.
 */

import { WP } from "./site";
import WP_REPORTS from "./wp-reports.json";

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
  { id: "ghk-cu", name: "GHK-Cu", kind: "peptide", inStock: true, powder: "blue", lot: { code: "GHK0008", tested: "Sep 28, 2026" },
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

/* ------------------------------------------------------------------ technical data (compliance: scientific descriptions)
 * Formula, molecular weight and CAS come from published reference listings (PubChem, Cayman Chemical, MedChemExpress,
 * Selleckchem, R&D Systems). "measured" is the identity result on the lot's own certificate. Code-named compounds are
 * described by their certificate data only. Fields we could not confirm are left out rather than guessed. */
export type Tech = {
  summary: string;
  sequence?: string;
  formula?: string;
  mw?: string;
  cas?: string;
  measured?: string;
  components?: string;
  form: string;
  contents: (strength: string) => string;
  storage: string;
};
const LYO = "Lyophilized (freeze-dried) powder, sealed glass vial";
const COLD = "Store sealed at -20 °C, protected from light and moisture";
export const TECH: Record<string, Tech> = {
  "zl-r3": { summary: "ZL-R3 is a synthetic research peptide supplied under the Zythex code name ZL-R3. Identity is confirmed for every lot by mass spectrometry against its theoretical mass, and purity by reversed-phase HPLC.", measured: "4731.336 Da (lot R30011, theoretical 4731.421 Da)", form: LYO, contents: (s) => `${s} ZL-R3 peptide, lyophilized`, storage: COLD },
  "zl-t2": { summary: "ZL-T2 is a synthetic research peptide supplied under the Zythex code name ZL-T2. Identity is confirmed for every lot by mass spectrometry, and purity by reversed-phase HPLC.", measured: "4813.527 Da (lot T20007)", form: LYO, contents: (s) => `${s} ZL-T2 peptide, lyophilized`, storage: COLD },
  "zl-s1": { summary: "ZL-S1 is a synthetic research peptide supplied under the Zythex code name ZL-S1. Identity is confirmed for every lot by mass spectrometry, and purity by reversed-phase HPLC.", measured: "4113.641 Da (lot S10004)", form: LYO, contents: (s) => `${s} ZL-S1 peptide, lyophilized`, storage: COLD },
  "zl-tsm": { summary: "ZL-TSM is a synthetic 44-residue research peptide supplied under the Zythex code name ZL-TSM. Identity is confirmed for every lot by mass spectrometry, and purity by reversed-phase HPLC.", measured: "5135.856 Da (lot TES0002)", form: LYO, contents: (s) => `${s} ZL-TSM peptide, lyophilized`, storage: COLD },
  "bpc-157": { summary: "BPC-157 is a synthetic linear pentadecapeptide (15 amino acids) corresponding to a partial sequence of a gastric protein.", sequence: "Gly-Glu-Pro-Pro-Pro-Gly-Lys-Pro-Ala-Asp-Asp-Ala-Gly-Leu-Val (GEPPPGKPADDAGLV)", formula: "C62H98N16O22", mw: "1419.54 g/mol", cas: "137525-51-0", measured: "1419.653 Da (lot BPC0005)", form: LYO, contents: (s) => `${s} BPC-157 peptide, lyophilized`, storage: COLD },
  "tb-500": { summary: "TB-500 is supplied as synthetic thymosin beta-4 (Tβ4), a 43-residue, N-terminally acetylated peptide.", formula: "C212H350N56O78S", mw: "4963.49 g/mol", cas: "77591-33-4", measured: "4963.506 Da (lot TB50014)", form: LYO, contents: (s) => `${s} thymosin beta-4 peptide, lyophilized`, storage: COLD },
  "ghk-cu": { summary: "GHK-Cu is the copper(II) complex of the tripeptide glycyl-L-histidyl-L-lysine.", sequence: "Gly-His-Lys · Cu(II) (GHK-Cu)", formula: "C14H22CuN6O4", mw: "401.91 g/mol", cas: "89030-95-5", measured: "403.38 m/z (lot GHK0008)", form: "Lyophilized (freeze-dried) blue powder, sealed glass vial", contents: (s) => `${s} GHK-Cu (copper tripeptide), lyophilized`, storage: COLD },
  "semax": { summary: "Semax is a synthetic heptapeptide analog of the adrenocorticotropic hormone fragment ACTH(4-7), extended with Pro-Gly-Pro.", sequence: "Met-Glu-His-Phe-Pro-Gly-Pro (MEHFPGP)", formula: "C37H51N9O10S", mw: "813.92 g/mol", cas: "80714-61-0", measured: "813.928 Da (lot SMX0013)", form: LYO, contents: (s) => `${s} Semax peptide, lyophilized`, storage: COLD },
  "selank": { summary: "Selank is a synthetic heptapeptide analog of the tetrapeptide tuftsin, extended with Pro-Gly-Pro.", sequence: "Thr-Lys-Pro-Arg-Pro-Gly-Pro (TKPRPGP)", formula: "C33H57N11O9", mw: "751.87 g/mol", cas: "129954-34-3", measured: "751.887 Da (lot SEL0009)", form: LYO, contents: (s) => `${s} Selank peptide, lyophilized`, storage: COLD },
  "mots-c": { summary: "MOTS-c is a 16-residue synthetic peptide matching a sequence encoded in the mitochondrial 12S rRNA region.", sequence: "Met-Arg-Trp-Gln-Glu-Met-Gly-Tyr-Ile-Phe-Tyr-Pro-Arg-Lys-Leu-Arg (MRWQEMGYIFYPRKLR)", formula: "C101H152N28O22S2", mw: "2174.6 g/mol", cas: "1627580-64-6", measured: "2174.621 Da (lot MTC0006)", form: LYO, contents: (s) => `${s} MOTS-c peptide, lyophilized`, storage: COLD },
  "igf-1-lr3": { summary: "IGF-1 LR3 is an 83-residue recombinant analog of human insulin-like growth factor 1, with a 13-residue N-terminal extension and arginine substituted at position 3.", formula: "C400H625N111O115S9", mw: "approx. 9117 g/mol", measured: "9111.554 Da (lot IGF0010)", form: LYO, contents: (s) => `${s} IGF-1 LR3 protein, lyophilized`, storage: COLD },
  "cjc-dac": { summary: "CJC-1295 with DAC is a synthetic 30-residue analog of growth hormone-releasing hormone (1-29) carrying a C-terminal lysine linked to a maleimidopropionic acid (drug affinity complex) group.", formula: "C165H269N47O46", mw: "3647.3 g/mol", measured: "3647.25 Da (lot CWD0003)", form: LYO, contents: (s) => `${s} CJC-1295 with DAC peptide, lyophilized`, storage: COLD },
  "cjc-ipa": { summary: "A two-component lyophilized research blend of CJC-1295 without DAC (modified GRF 1-29, a 29-residue GHRH analog) and ipamorelin (a synthetic pentapeptide), in a 1:1 ratio by mass.", components: "CJC-1295 no DAC (C152H252N44O42) 5 mg + ipamorelin (Aib-His-D-2Nal-D-Phe-Lys-NH2, C38H49N9O5, 711.9 g/mol, CAS 170851-70-4) 5 mg; lot CNI0001 measured 5.16 mg + 4.83 mg", form: LYO, contents: (s) => `${s} total: 5 mg CJC-1295 (no DAC) + 5 mg ipamorelin, lyophilized`, storage: COLD },
  "glow": { summary: "GLOW is a three-component lyophilized research blend of GHK-Cu, BPC-157 and TB-500 (thymosin beta-4), each confirmed against its theoretical mass on every lot.", components: "GHK-Cu (C14H22CuN6O4) 50 mg + BPC-157 (C62H98N16O22) 10 mg + TB-500 / thymosin beta-4 (C212H350N56O78S) 10 mg; lot GLW0012 measured 54.21 + 10.84 + 10.39 mg", form: "Lyophilized (freeze-dried) powder, sealed glass vial", contents: (s) => `${s} total: 50 mg GHK-Cu + 10 mg BPC-157 + 10 mg TB-500, lyophilized`, storage: COLD },
  "zythex-h2o": { summary: "Zythex H2O is a laboratory diluent: water with 0.9% w/v benzyl alcohol as a bacteriostatic preservative, supplied in a sealed multi-use vial for reconstituting lyophilized research materials.", components: "Water + benzyl alcohol 0.9% w/v; lot measured 0.854% w/v benzyl alcohol, pH 5.48", form: "Clear, colorless liquid, sealed glass vial", contents: (s) => `${s} water with 0.9% w/v benzyl alcohol`, storage: "Store sealed at 20–25 °C, protected from light" },
};
/** The disclaimer the compliance review requires on every product, word for word. */
export const PRODUCT_DISCLAIMER = "All products currently listed on this site are for research purposes only.";
/** The footer disclaimer the compliance review requires, word for word. */
export const FOOTER_DISCLAIMER = "All products sold on this website are intended for research and identification purposes only. These products are not intended for human dosing, injection, or ingestion.";

export const byCompound = (id: string) => CATALOG.find((c) => c.id === id)!;
export const bySku = (sku: string) => {
  for (const c of CATALOG) for (const x of c.variants) if (x.sku === sku) return { c, v: x };
  throw new Error(`unknown sku ${sku}`);
};
export const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

/** Testing lab named on the published reports. Reports are PDFs linked from the lab results page. */
export const LAB = { name: "Axiom Analytics", scope: "Testing varies by lot. Each report lists the tests run on that lot." };

/* ------------------------------------------------------------------ the current sale */

const PREVIEW_SALE = {
  active: true,
  /** Buy one, get one free on the same compound and strength. Every second unit of a line is free. */
  bogo: { kinds: ["peptide"] as Kind[] },
  /** Free gift added to the cart automatically once the subtotal (after BOGO) reaches the threshold. */
  gift: { sku: "ghk-cu-50mg", threshold: 200 },
  /** Ends when the third Monday of January 2027 starts in Chicago: Jan 18, 2027, 00:00 CST (UTC−6). */
  endsAt: "2027-01-18T06:00:00Z",
  endsLabel: "Jan 18, 12:00 AM CT",
  /** How BOGO is worded on the page. */
  rule: "same compound and strength",
  /** Smaller gift tier (WordPress build only). */
  water: null as null | { sku: string; threshold: number },
};
/** The live Site Opening Sale on zythexlabs.com (parent theme inc/launch.php and inc/gifts.php):
 *  Dec 11 – Jan 18 Central (extended by the owner), the cheaper vial of every pair free,
 *  BAC Water at $100, GHK-Cu 50 mg at $200. */
const LIVE_SALE: typeof PREVIEW_SALE = {
  active: true,
  bogo: { kinds: ["peptide", "supply"] },
  gift: { sku: "ghk-cu-50mg", threshold: 200 },
  endsAt: "2027-01-19T05:59:59Z", // end of Jan 18, Central (matches zx_launch_window)
  endsLabel: "Jan 18",
  rule: "cheaper vial of every pair free",
  water: { sku: "zythex-h2o-10ml", threshold: 100 },
};
export const SALE = WP ? LIVE_SALE : PREVIEW_SALE;

/* ------------------------------------------------------------------ shipping and fulfilment */

const PREVIEW_SHIPPING = {
  freeOver: 150,
  flat: 9.99,
  cutoffHour: 14, // 2 PM
  timeZone: "America/Chicago",
  shipDays: [1, 2, 3, 4, 5], // Mon–Fri
  carriers: ["USPS", "UPS"],
  region: "United States only",
  delivery: "1–3 business days",
  insurance: 100,
  daysLabel: "Monday to Friday",
  packaging: "Vials are sealed in a branded Zythex pouch, then packed in a plain, discreet mailer.",
};
/** zythexlabs.com: USPS Priority Mail, $9.99 flat, free from $120, ships 7 days a week before 2 PM CT. */
const LIVE_SHIPPING: typeof PREVIEW_SHIPPING = {
  ...PREVIEW_SHIPPING,
  freeOver: 120,
  shipDays: [0, 1, 2, 3, 4, 5, 6],
  carriers: ["USPS Priority Mail"],
  delivery: "",
  daysLabel: "7 days a week",
};
export const SHIPPING = WP ? LIVE_SHIPPING : PREVIEW_SHIPPING;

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
  open: WP ? ["/verify/"] : ["/v3/verify", "/v3/terms", "/v3/privacy", "/v3/research-use"],
  /** The live theme's own gate remembers a visit in localStorage for 30 days; the WordPress build honours and sets it. */
  wpGateKey: "zx_gate",
  wpGateDays: 30,
};

/* ------------------------------------------------------------------ links (paths of the current site) */

const PREVIEW_LINKS = {
  home: "/v3", // every link below is a v3 preview route; the base path changes in one place
  shop: "/v3/shop",
  product: "/v3/product", // + /[compound id]
  labResults: "/v3/lab-results",
  mixMatch: "/v3/mix-match",
  membership: "/v3/membership",
  launchCase: "/v3/launch-case",
  faq: "/v3/faq",
  contact: "/v3/contact",
  shipping: "/v3/shipping",
  returns: "/v3/returns",
  about: "/v3/about",
  quality: "/v3/lab-results",
  research: "/v3/about",
  partner: "/v3/contact",
  orderStatus: "/v3/track",
  search: "/v3/search",
  account: "/v3/account",
  dashboard: "/v3/account/dashboard",
  orders: "/v3/account/orders",
  rewards: "/v3/account/rewards",
  terms: "/v3/terms", // draft pages, pending legal review
  privacy: "/v3/privacy",
  researchUse: "/v3/research-use",
  verify: "/v3/verify",
};
/** zythexlabs.com: pages the child theme renders with this design, and the real WordPress pages for everything else.
 *  An empty string hides the link (no such page on the live site yet). */
const LIVE_LINKS: typeof PREVIEW_LINKS = {
  home: "/",
  shop: "/shop/",
  product: "/product",
  labResults: "/lab-results/",
  mixMatch: "/mix-match/",
  membership: "",
  launchCase: "",
  faq: "/faq/",
  contact: "/contact/",
  shipping: "/shipping-handling/",
  returns: "/returns-refunds/",
  about: "/about/",
  quality: "/quality-standards/",
  research: "/research-notes/",
  partner: "/partner-program/",
  orderStatus: "/order-status/",
  search: "/shop/",
  account: "/my-account/",
  dashboard: "/my-account/",
  orders: "/my-account/orders/",
  rewards: "",
  terms: "/terms-of-service/",
  privacy: "/privacy-policy/",
  researchUse: "/research-use-policy/",
  verify: "/verify/",
};
export const LINKS = WP ? LIVE_LINKS : PREVIEW_LINKS;

export const BRAND = {
  legal: "Zythex Labs LLC",
  address: "422 S Main Street #1157, Lombard, IL 60148",
  email: "info@zythexlabs.com",
  phone: "(815) 364-7776",
  // Support hours shown next to the phone number (compliance: contact days/hours). Set Dec 20, 2026; owner to confirm.
  hours: "Monday to Friday, 9 AM to 5 PM Central",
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

// Questions added for the master brief (facts already confirmed above; nothing new is claimed)
FAQ.push(
  ["Who can buy from Zythex Labs?", "Researchers aged 21 or older in the United States. You confirm your age and research use when you enter the site, and you need an account to order."],
  ["What is the Zythex Launch Case?", "A preview of an upcoming launch campaign. It is a demonstration only: no reward is issued, saved or redeemable, and final rules and odds will be published before any live campaign."],
  ["Do offers combine with each other?", "No. Offers don't stack: when volume pricing launches it will not combine with BOGO, and each order gets one offer per item."],
  ["What does a lab report show?", "Each report is issued for a specific lot and lists the tests run on that lot. Testing varies by lot, so always match the lot number on your vial to the report."],
  ["What if a report says pending?", "A lot shows \u201cReport pending\u201d until its PDF is published on the Lab Results page. We never show results for a lot before its report is available."],
  ["Which carriers do you use?", "Orders ship by USPS or UPS within the United States only. A tracking link is emailed when the label is created."],
);

// Live (WordPress) build: answers that differ on the real store, matching the parent theme's rules.
if (WP) {
  const live: Record<string, string> = {
    "Where do I find the certificate for my vial?": "Every compound has a lot report from Axiom Analytics on the Lab Results page and on its product page. Match the lot number on your vial and open the certificate.",
    "When will my order ship?": "We ship 7 days a week. Orders placed before 2 PM Central ship the same day; later orders ship the next day, by USPS Priority Mail with tracking.",
    "How much is shipping?": "Shipping is a flat $9.99, and free on orders of $120 or more. We ship within the United States only.",
    "How does the BOGO offer work?": "During the Site Opening Sale (until Jan 18, Central), buy one, get one free: the cheaper vial of every pair in your cart is free, worked out automatically. Discount codes can't be combined with it.",
    "How do I get the free GHK-Cu?": "Gifts are added to your cart automatically: a free Zythex H2O at $100 and a free GHK-Cu 50 mg at $200, counted on what you pay after BOGO. If the total drops, the gift is removed.",
    "How do I pay?": "Payment options are shown at checkout. You must be 21 or older to order.",
    "What is the Zythex Launch Case?": "Enter your email and open the case to win a real prize: a discount code, free shipping or free vials. One case per email; the prizes and odds are listed under the case. Codes are single use, valid 30 days and can't be combined with other offers.",
    "Do offers combine with each other?": "No. One offer per order: while the launch BOGO runs, discount codes can't be added on top of it.",
    "What if a report says pending?": "Every compound in the shop has its current lot report posted on the Lab Results page. If a certificate ever isn\u2019t showing, contact us before you order.",
    "Which carriers do you use?": "Orders ship by USPS Priority Mail within the United States. A tracking link is emailed when the label is created.",
  };
  for (const f of FAQ) if (live[f[0]]) f[1] = live[f[0]];
}

/** FAQ categories (master brief). Answers stay in FAQ above, word for word; this only groups them. */
export const FAQ_CATS = [
  { id: "general", label: "General", icon: "help", qs: [0, 9, 10] },
  { id: "products", label: "Products", icon: "vial", qs: [5, 6, 11] },
  { id: "shipping", label: "Shipping & Delivery", icon: "truck", qs: [2, 3, 4, 14] },
  { id: "orders", label: "Orders & Payments", icon: "card", qs: [7] },
  { id: "returns", label: "Returns & Refunds", icon: "box", qs: [8] },
  { id: "testing", label: "Laboratory Testing", icon: "shield", qs: [1, 12, 13] },
] as const;

/** Stable slug for a question, used for #deep-links. */
export const faqSlug = (i: number) => FAQ[i][0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

/* ------------------------------------------------------------------ lab reports */

export type Report = { id: string; compound: string; lot: string; tested: string; lab: string; note?: string; strengths: string[]; pdf?: string };
/** One report per compound's current lot. Add a PDF path (public/…) to make "Download PDF" live; until then it shows as pending. */
/** In the WordPress build, wp-reports.json holds the live theme's assets/reports.json (copied at build time):
 *  each compound links to its real certificate, matched by lot code. */
type LiveReport = { id: string; lot: string; released: string };
const liveReport = (lot: string) => (WP ? (WP_REPORTS as LiveReport[]).find((r) => r.lot === lot) : undefined);
export const REPORTS: Report[] = CATALOG.map((c) => {
  const r = liveReport(c.lot.code);
  return {
    id: c.id, compound: c.name, lot: c.lot.code, tested: r?.released ?? c.lot.tested, lab: LAB.name, note: c.lot.note,
    strengths: c.variants.map((v) => v.strength), pdf: r ? `https://axiomanalyticslab.com/coa/${encodeURIComponent(r.id)}` : undefined,
  };
});

/* ------------------------------------------------------------------ volume pricing (pending) */

/** Volume pricing is separate from Mix & Match and from BOGO, and never stacks with them.
 *  Thresholds and percentages are PENDING the owner's decision: null shows "to be announced". */
export const VOLUME = {
  live: false,
  tiers: [{ min: 10, pct: null as number | null }, { min: 25, pct: null as number | null }, { min: 50, pct: null as number | null }],
};

/* ------------------------------------------------------------------ membership (billing disabled) */

export const PLANS = [
  { id: "plus", name: "Zythex Plus", price: 14.99, perks: ["7% off every order", "6× reward points", "Early access to new compounds", "Member-only launches"], note: "Free shipping is not included automatically." },
  { id: "elite", name: "Zythex Elite", price: 79.99, perks: ["12× reward points", "3,000 bonus points every month", "Priority shipment", "Early access to new compounds", "Member-only launches"], note: "" },
];
