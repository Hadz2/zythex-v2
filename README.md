# Zythex Labs: brand concepts (round 1)

Three interactive homepage directions for the new Zythex Labs identity. Pick one to build out into the full store.

| Route | Concept | Direction |
|---|---|---|
| `/` | Comparison board | All three side by side: previews, logo, palette, type, packaging, motion |
| `/concept-1` | **Tide** | Closest to Ascend's language, in aqua and deep teal with apricot promotions |
| `/concept-2` | **Grove** | Amino's cleanliness with Refined's one-colour cohesion, in emerald and mint |
| `/concept-3` | **Daybreak** | Own blend: smoked glass and copper under a sunrise glow, real-time 3D vial, drop energy |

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
- `public/previews`: screenshots of the concepts for the comparison board

Prices, lot numbers and test figures are sample data. Product imagery is code-drawn until final photography.
