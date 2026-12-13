# Zythex Labs: brand concepts

Interactive homepage directions for the new Zythex Labs identity. Round 1 explored three directions; round 2 (`/concept-4`) refines Tide; round 3 (`/concept-5`) combines the original Tide and Grove; round 4 (`/concept-5-refined`) refines Concept 5's homepage; round 5 (`/concept-5-final`) is the launch candidate.
- `/concept-5-v2`: Concept 5 v2 (ripple hero, floating vials, particles, grouped mobile menu, two-stop cart, FAQ page, Launch Case preview)
- `/v3`: master build in progress (Phase 1: verification gate, entrance sequence, Launch Case invitation). See `docs/V3.md`.

| Route | Concept | Direction |
|---|---|---|
| `/` | Comparison board | All four side by side: previews, logo, palette, type, packaging, motion |
| `/concept-1` | **Tide** | Closest to Ascend's language, in aqua and deep teal with apricot promotions |
| `/concept-2` | **Grove** | Amino's cleanliness with Refined's one-colour cohesion, in emerald and mint |
| `/concept-3` | **Daybreak** | Own blend: smoked glass and copper under a sunrise glow, real-time 3D vial, drop energy |
| `/concept-4` | **Tide Refined** | Round 2: Tide's aqua and teal with a new split-hex symbol and monoline wordmark, a waterline hero with a 3D vial, Grove-style cards and certificates, no test figures shown |
| `/concept-5` | **Zythex Signature** | Round 3: the original Tide storefront (palette, type, floating nav, multi-vial hero) with Grove's cards, carousel, category nav, certificate cards, volume tiers and motion. No WebGL. Product images swap in one place, `components/c5/ProductImage.tsx` (set `image` on a product in `lib/products.ts`) |
| `/concept-5-refined` | **Signature Refined** | Round 4: Concept 5 with a three-slot category rack (All compounds, Peptides, Lab supplies) that filters the products below it, a scroll-driven CSS 3D unboxing, a shipping section, an order journey and a reusable campaign card (`components/c5r/content.ts`). Code lives in `components/c5r/`. Final photography and packaging specs: `ZYTHEX-FINAL-ASSET-REQUIREMENTS.md` |
| `/concept-5-final` | **Concept 5 Final** | Round 5: real product photography and the official logo, a touch-tuned category rack, featured products with strength options, the live sale (BOGO + free GHK-Cu, cart applies both), the pouch sequence with a dispatch card, real lot reports, Mix & Match, FAQ and the newsletter footer. Business facts live in `components/c5f/config.ts`; code in `components/c5f/`; image generators in `assets/` (masters in `assets/masters/`, not served). Notes: `docs/CONCEPT-5-FINAL.md` |

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production build
```

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Motion for UI motion, Three.js with React Three Fiber and drei for the 3D vial.

## Structure

- `components/Vial.tsx`: parameterised SVG vial used as the temporary packaging mockup for every brand
- `components/cart/Cart.tsx`: shared cart state and right-side drawer (260 ms ease-out slide, 180 ms backdrop fade, focus trap, Escape, reduced motion), themed per concept through CSS variables
- `components/fx.tsx`: reveal, count-up, magnetic, tilt, countdown and marquee helpers
- `components/c1`, `c2`, `c3`: one file per concept, with the 3D vial in `c3/Vial3D.tsx`
- `components/c4`: Tide Refined. `Brand.tsx` holds the colour tokens, symbol and wordmark; `VialTide3D.tsx` is the cool-lit 3D vial that sits on the hero waterline
- `public/previews`: screenshots of the concepts for the comparison board

Prices, lot numbers and test figures are sample data. Concepts 4 and 5 show no test results, customer counts or certifications; Concept 5 marks its offers, lot codes and certificate cards as placeholders. Product imagery is code-drawn until final photography.
