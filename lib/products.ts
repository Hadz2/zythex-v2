// Sample catalogue for the concept previews. Prices, lots and purity figures are placeholders.
export type Product = {
  id: string;
  name: string;
  short: string; // label code
  mg: string;
  price: number;
  compare?: number;
  purity: number;
  lot: string;
  tested: string;
  tag?: string;
  family: "repair" | "signal" | "longevity" | "cognitive";
  /** Optional product photo. When set, Concept 5 shows it instead of the drawn vial mockup. */
  image?: string;
  /** Store category. Peptides by default; lab supplies are listed separately in `supplies`. */
  kind?: "peptide" | "supply";
};

export const products: Product[] = [
  { id: "bpc-157", name: "BPC-157", short: "BPC", mg: "10 mg", price: 42, compare: 54, purity: 99.71, lot: "ZX-2611-B", tested: "Nov 21, 2026", tag: "Best seller", family: "repair" },
  { id: "tb-500", name: "TB-500", short: "TB5", mg: "10 mg", price: 48, purity: 99.42, lot: "ZX-2611-T", tested: "Nov 19, 2026", family: "repair" },
  { id: "ghk-cu", name: "GHK-Cu", short: "GHK", mg: "50 mg", price: 34, purity: 99.86, lot: "ZX-2612-G", tested: "Dec 02, 2026", tag: "New lot", family: "longevity" },
  { id: "nad", name: "NAD+", short: "NAD", mg: "500 mg", price: 69, purity: 99.58, lot: "ZX-2610-N", tested: "Oct 30, 2026", family: "longevity" },
  { id: "ipamorelin", name: "Ipamorelin", short: "IPA", mg: "5 mg", price: 38, purity: 99.64, lot: "ZX-2611-I", tested: "Nov 12, 2026", family: "signal" },
  { id: "tesamorelin", name: "Tesamorelin", short: "TSM", mg: "10 mg", price: 74, compare: 88, purity: 99.33, lot: "ZX-2611-S", tested: "Nov 08, 2026", tag: "Limited", family: "signal" },
  { id: "semax", name: "Semax", short: "SMX", mg: "5 mg", price: 36, purity: 99.51, lot: "ZX-2612-X", tested: "Dec 04, 2026", family: "cognitive" },
  { id: "mots-c", name: "MOTS-c", short: "MOT", mg: "10 mg", price: 52, purity: 99.47, lot: "ZX-2610-M", tested: "Oct 26, 2026", family: "longevity" },
];

// Lab supplies (placeholder names, sizes and prices). Only Concept 5 Refined lists these; they live in a
// separate array so the earlier concepts keep showing peptides only. `family` and `purity` are unused here.
export const supplies: Product[] = [
  { id: "bac-water", name: "Bacteriostatic water", short: "BAC", mg: "30 mL", price: 14, purity: 0, lot: "ZX-S-0000", tested: "", family: "repair", kind: "supply" },
  { id: "sterile-vials", name: "Sterile empty vials", short: "SEV", mg: "10 × 10 mL", price: 22, purity: 0, lot: "ZX-S-0000", tested: "", family: "repair", kind: "supply" },
  { id: "prep-pads", name: "Alcohol prep pads", short: "APP", mg: "100 pack", price: 8, purity: 0, lot: "ZX-S-0000", tested: "", family: "repair", kind: "supply" },
];

export const byId = (id: string) => (products.find((p) => p.id === id) ?? supplies.find((p) => p.id === id))!;
export const money = (n: number) => `$${n.toFixed(2)}`;
