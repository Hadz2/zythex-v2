# Concept 5 v2

Route: `/concept-5-v2` (plus `/concept-5-v2/faq`). Components: `components/c5v` (forked from `c5f`; `/concept-5-final` is unchanged).

- **Hero:** placeholder option-5 ripple disc (`assets/build_ripple.py`, swap for the final art at `public/c5v/hero/ripple-disc*.webp`). It rotates once every 75 s while the tick ring and lighting stay still, with mouse parallax on desktop. The three vials float independently (±7 px / 4.8 s, ±10 px / 5.5 s, ±8 px / 4.3 s) with matching contact shadows.
- **Particles:** `components/c5v/particles.config.ts` holds every value. 46 on desktop and 20 on mobile; CSS transform/opacity only; paused off screen and in background tabs; off with reduced motion.
- **Mobile menu:** `MobileMenu.tsx`, a frosted sheet grouped into Shop (expandable), Explore and Support. Focus trap, scroll lock, Escape or backdrop to close, focus returns to the menu button.
- **Cart:** `cart.tsx`. One tracker with two stops ($150 shipping, $200 GHK-Cu), BOGO shown on each line, the gift row, an itemised summary with the same-day cutoff, and a branded empty state. Pricing logic is unchanged.
- **FAQ:** `Faq.tsx`. Homepage section and searchable, filterable page, both reading the same `FAQ` answers. Categories live in `FAQ_CATS`.
- **Launch Case:** `LaunchCase.tsx` + `case.config.ts`, ported from the approved handoff demo (`assets/case/START-HERE.md`). The reward is fictional; there is no claiming, eligibility or odds logic. The card face is drawn in code until the blank card art arrives (`card.art`).
