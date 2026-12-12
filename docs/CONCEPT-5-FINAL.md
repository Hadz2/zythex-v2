# Concept 5 Final: delivery notes

Route: `/concept-5-final` (preview only). Concept 5, `/concept-5-refined` and every earlier concept are unchanged.

## Sections, in order
1. Announcement bar: the live sale (BOGO + free GHK-Cu at $200+, end date).
2. Floating nav with the official logo image (never HTML text): Shop, Lab Results, Mix & Match, Membership (link only, `/membership`), FAQ, account, cart.
3. Hero: ZL-R3, BPC-157 and GHK-Cu product photos on the Concept 5 dial; BOGO card (hidden under 640 px, where the bar already says it); quick add.
4. Shop by category: exactly three slots (All Compounds, Peptides, Lab Supplies), always all visible. CSS transitions on transform/opacity only, 340 ms, no overshoot, instant press state, `touch-action: manipulation`. The product row updates as a deferred render so the rack paints first.
5. Featured products: strength chips, prices, sold-out state (Selank). No benefit tags. "View All Products" goes to `/shop`.
6. Offers: BOGO card, free GHK-Cu card, free-shipping strip. Only real offers and the configured end date; no countdown pressure.
7. Inside every Zythex order: pouch only. About 4.6 s, plays once when half in view, pauses offscreen, Replay. No scroll pinning. Reduced motion and no-JS show the sealed pouch. Dispatch card: logo, decorative barcode (not a tracking number), live same-day cut-off in Chicago time, Packed → Shipped → Delivered, carriers, US only, free-shipping threshold, insurance, shipping details link.
8. The certificate behind your vial: every compound's real lot code, report date and lab (Axiom Analytics). No purity figures. GHK-Cu note: the report covers the 100 mg vial.
9. Mix & Match: moulded tray, vials lie flat (different object from the rack). In-stock peptides only, standard prices, adds the set to the cart. On phones the picker sits above the tray so each vial is seen landing.
10. Questions answered: one FAQ covering shipping, payment, returns, BOGO and the gift.
11. Footer: The Zythex Network newsletter, contact, address, link columns to the current site's paths, research-use and FDA disclaimers, oversized official wordmark.

## Business rules (all in `components/c5f/config.ts`)
- BOGO: every second unit of the same compound and strength is free. Peptides only (Zythex H2O excluded).
- Gift: GHK-Cu 50 mg added automatically when the cart reaches $200 after BOGO savings; removed if it drops below. A toast announces both.
- Shipping: $9.99 flat, free at $150+ (after savings). Cut-off 2 PM CT, Mon–Fri. USPS and UPS. US only. Insured to $100.
- Sale end: 2027-01-18 00:00 America/Chicago (`2027-01-18T06:00:00Z`).
- Checkout is not connected; the cart says so.

## Assets
- `public/c5f/vials/`: 24 vial images (640 and 320 wide WebP), generated 1:1 from the BPC-157 master (GHK-Cu sizes from the GHK-Cu master) by `assets/build_vials.py`. Only name and strength change. Powder is white except GHK-Cu (blue); Zythex H2O is clear liquid.
- `public/c5f/pouch/`: back/front layers (open and closed) and a final composite, from `assets/build_pouch.py`. The front layers have a see-through window; front-open is cut above the mouth.
- `public/c5f/logo/`: teal and white logo at 320 and 1800 px.
- Masters stay in `assets/masters/` and are not served.

## Still temporary or open
- Social links: none found on the current site (`BRAND.social` is empty, nothing is shown).
- `/shop`, `/lab-results` and the other footer paths point to the current site's structure and 404 on the preview.
- Report links open the Lab Results page, not the individual PDFs (PDF URLs were not supplied).
- Membership page (`/membership`, Rewards/Plus/Elite) is planned; only the link exists.
- Newsletter sign-up and checkout are not connected.
- Cut-off countdown ignores public holidays.
- The pouch window and vials are composited from flat images: convincing at page size, but not a photograph. A real filled-pouch photo shot to the same framing would replace the layers 1:1.
- Tested in Chromium only; WebKit could not be downloaded in this environment. The page avoids CSS 3D entirely because WebKit rendered the previous 3D box blank.
