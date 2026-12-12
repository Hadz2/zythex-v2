# Zythex: final asset requirements

For the refined homepage at `/concept-5-refined`. Every visual on that page is currently drawn in code (SVG, CSS 3D or layered HTML). This document lists the photography and renders that should replace those drawings, in priority order, with the exact framing each slot expects.

Screenshots of each temporary implementation are in `docs/asset-screens/`.

## How to read this document

- **P1** assets appear on every visit, above or near the fold, and are reused across sections. Commission these first.
- **P2** assets carry a single section.
- **P3** assets polish secondary moments; the drawn versions can ship until they arrive.
- **Wired** means the code already accepts the file: drop it in and set one field. **Needs wiring** means a small code change is required to use the file (noted per asset).
- All sizes are the delivery size. The page scales down for display and serves 1× and 2× from the same file.

### Global rules for every asset

| Rule | Detail |
|---|---|
| Brand palette | Deep teal `#0A3D3E`, ink `#0B2A2C`, teal `#0E7F7A`, aqua `#8FD9CF`, mist `#EEF7F5`, white. No orange, no multi-colour labels. |
| One label | Every vial carries the same white label with the deep-teal Zythex band, teal stripe and mg pill. No per-family colours. |
| No claims | No purity figures, test results, certifications, seals or "lab tested" marks on any label, box or card. |
| Placeholder text | Lot numbers, addresses, barcodes and tracking numbers must be obviously fictional (e.g. `ZX-0000`, "Sample Recipient"). |
| Light | Soft key light from the upper left, about 45°, with a large diffused source. Cool white (5500–6000 K). Gentle teal bounce from below. |
| Shadows | Soft contact shadow directly beneath the object, about 8–14% opacity. No hard cast shadows across the frame. |
| Cut-outs | Transparent PNG or WebP with straight (not premultiplied) alpha and a clean edge. No baked background, no baked shadow unless the asset says so. |
| Colour | sRGB, 8-bit. Export WebP at quality 85 for photos; keep a lossless master. |
| Lens | 85–100 mm equivalent for product shots (no wide-angle distortion on vials). |

---

## P1: commission first

### 1. Vial cut-outs, one per compound (8 files)

![Product card](docs/asset-screens/03-product-card.jpg)

| | |
|---|---|
| Section | Hero, sample rack, Featured carousel, collection grid, promo cards, campaign card, unboxing, shipping composition, journey. |
| Purpose | The single product image reused everywhere a vial appears. |
| Files | `bpc-157`, `tb-500`, `ghk-cu`, `nad`, `semax`, `ipamorelin`, `tesamorelin`, `mots-c` |
| Dimensions | 1400 × 2600 px |
| Aspect ratio | 7 : 13 (matches the drawn vial's 140 × 260 canvas) |
| Format | WebP with alpha, plus a lossless PNG master |
| Transparency | Yes, fully transparent background, no shadow |
| Camera | Straight-on, lens at label centre height, 0° tilt. Front label fully readable. |
| Positioning | Vial centred horizontally; base of the vial sits 14 px above the bottom edge; cap top about 40 px below the top edge. Keep this identical across all eight files, so vials line up in rows. |
| Lighting | Global rule, plus a thin vertical highlight on the left of the glass and a softer one on the right. |
| Shadows | None baked in. The page draws its own contact shadow. |
| Animation layers | Single layer. The page lifts, floats and tilts the whole image. |
| Desktop / mobile | One file serves both. Smallest display is about 46 px wide (rack on a 320 px phone); largest is about 300 px (hero at 1920). Label text must still read as a label at 46 px: keep the name large. |
| Wiring | **Wired.** Set `image: "/products/bpc-157.webp"` on the product in `lib/products.ts`. `components/c5r/ProductImage.tsx` switches every vial on the page to the file. |

**Prompt:**
> Studio product photograph of a single small pharmaceutical glass vial, 10 mL, frosted clear glass, deep teal aluminium flip-off cap, standing upright, shot straight-on at label height with an 85 mm lens. White wrap label with a vertical deep-teal band on the right printed "ZYTHEX", product name "BPC-157" in bold dark-teal sans-serif, a small teal pill reading "10 mg", a small lot line "Lot ZX-0000" and a fine line of small print. Soft diffused key light from upper left, cool white, subtle teal bounce light from below, clean vertical glass highlights. Isolated on a transparent background, no shadow, no reflections, no text other than the label. Photorealistic, crisp, high detail, 7:13 portrait.

### 2. Lab supply cut-outs (3 files)

![Supply cards](docs/asset-screens/04-supply-cards.jpg)

| | |
|---|---|
| Section | Sample rack ("All compounds" and "Lab supplies" slots), Featured carousel, collection grid. |
| Purpose | Product images for bacteriostatic water, sterile empty vials and alcohol prep pads. |
| Files | `bac-water`, `sterile-vials`, `prep-pads` |
| Dimensions / ratio | 1400 × 2600 px, 7 : 13, the same canvas as the vials |
| Format / transparency | WebP with alpha; transparent, no shadow |
| Camera | Straight-on, same height and lens as the vials. Water bottle upright. Vial carton angled about 20° to show one side face. Prep-pad box front-on. |
| Positioning | Same baseline as the vials (14 px from the bottom). The carton and pad box should fill about 75% of the width, so they read at the same visual weight as a vial. |
| Lighting / shadows | Global rule; no baked shadow. |
| Animation layers | Single layer. |
| Desktop / mobile | As vials. |
| Wiring | **Wired.** Set `image` on the supply in `lib/products.ts` (the `supplies` array). |

**Prompt (bacteriostatic water):**
> Studio product photograph of a 30 mL clear glass multi-dose vial of bacteriostatic water with a deep teal flip-off cap, upright, straight-on at label height, 85 mm lens. White label with a deep-teal header band reading "ZYTHEX", the words "Bacteriostatic water" in dark-teal sans-serif and a small teal pill "30 mL". Soft cool key light from upper left, teal bounce from below. Transparent background, no shadow. Photorealistic, 7:13 portrait.

**Prompt (sterile vials):**
> Studio product photograph of a small deep-teal cardboard carton holding ten empty sterile glass vials, top flaps open showing ten silver crimp caps in a grid, carton rotated 20° to show one side panel, white front panel printed "ZYTHEX / Sterile empty vials / 10 × 10 mL". Soft cool light from upper left. Transparent background, no shadow, 7:13 portrait.

**Prompt (prep pads):**
> Studio product photograph of a white dispenser box of alcohol prep pads, front-on, with a deep-teal band printed "ZYTHEX", the words "Alcohol prep pads" and a teal pill "100 pack", one foil pad peeking from the top slot. Soft cool light from upper left. Transparent background, no shadow, 7:13 portrait.

### 3. Hero vial group

![Hero](docs/asset-screens/01-hero.jpg)

| | |
|---|---|
| Section | Hero (first screen). |
| Purpose | The three-vial lineup on the lit disc. |
| Approach | Built from asset 1 (TB-500, GHK-Cu, BPC-157). No separate file is needed unless you want one photographed group with real glass interaction. |
| Optional group file | 2400 × 2000 px, 6 : 5, WebP with alpha |
| Camera | 5° above label height, 100 mm. GHK-Cu centred and about 18% larger (closer to camera); TB-500 left and BPC-157 right, each set back and turned about 8° toward centre. |
| Lighting | Global rule, plus a soft teal rim light from behind to separate the vials from the aqua disc. |
| Shadows | Soft shared contact shadow (keep as a separate layer, below). |
| Animation layers | If supplied as a group: (a) left vial, (b) centre vial, (c) right vial, (d) contact shadow, as four aligned transparent files, so the existing pointer parallax and rise-in keep working. |
| Desktop / mobile | Desktop about 560 px wide; mobile about 340 px. Centre vial must stay legible at 340 px. |
| Wiring | Individual vials: **wired** through asset 1. A group file: **needs wiring** in the `Hero` function of `components/c5r/Refined.tsx`. |

**Prompt (optional group):**
> Three small frosted glass vials with deep teal caps and identical white labels with a deep-teal "ZYTHEX" band, arranged as a lineup: the centre vial "GHK-Cu 50 mg" slightly forward and larger, "TB-500 10 mg" set back on the left, "BPC-157 10 mg" set back on the right, both angled slightly toward centre. Camera 5° above label height, 100 mm lens. Soft cool key light from upper left, soft teal rim light from behind. Transparent background, each vial separable. Photorealistic, 6:5.

### 4. Sample rack

![Rack](docs/asset-screens/02-rack.jpg)

| | |
|---|---|
| Section | "Shop by category", directly below the hero. |
| Purpose | A frosted-glass rack with three slots. The chosen product rises out of its slot. |
| Approach | The rack body stays code-drawn (it must light up, respond to taps and hold the category labels). Only the objects that sit in it are images, from assets 1 and 2. |
| Optional rack texture | 2400 × 700 px frosted-acrylic front-panel texture, PNG with alpha (about 85% opacity), 24 : 7 |
| Camera | Straight-on, eye level with the top face, so the slot openings read as ellipses. |
| Lighting | Even, very soft, with a brighter top edge where the glass catches light. |
| Shadows | None on the texture; the page draws the rising vial's shadow. |
| Animation layers | Back layer: the vial (moves). Front layer: the rack's front face (static, must be opaque enough to hide the lower 35% of the vial). Keep these separate. |
| Desktop / mobile | Rack max width 500 px on desktop; full width (about 290 px) on a 320 px phone, all three slots visible. |
| Wiring | Objects: **wired** via assets 1 and 2. Texture: **needs wiring** (background of the front face span in the `Rack` function). |

**Prompt (texture):**
> Seamless horizontal panel of frosted white acrylic, faintly translucent with a cool mint tint, a crisp polished top edge catching soft light, very subtle micro-texture, evenly lit, front-on orthographic view, transparent background beyond the panel, 24:7.

### 5. Concept mailer box: the packaging system

The unboxing section, the shipping composition and two journey stages all draw the same box from one component (`components/c5r/Box3D.tsx`). Final packaging artwork replaces the faces of that box. The box is built from flat panels in CSS 3D, so each face is an **orthographic flat texture**, not a photograph.

| Closed | Open with tissue | Vials and card | Labelled |
|---|---|---|---|
| ![](docs/asset-screens/07-unbox-closed.jpg) | ![](docs/asset-screens/08-unbox-open.jpg) | ![](docs/asset-screens/09-unbox-vials-card.jpg) | ![](docs/asset-screens/10-unbox-labelled.jpg) |

Box proportions are 300 (W) × 210 (D) × 150 (H). Supply every face at 8 px per unit:

| Layer | File | Size (px) | Ratio | Alpha | Notes |
|---|---|---|---|---|---|
| Outer front and back | `box-outer-long.webp` | 2400 × 1200 | 2 : 1 | No | Deep teal, Zythex symbol and wordmark left of centre, thin aqua band 18% from the bottom, `zythexlabs.com` small at bottom right. |
| Outer sides | `box-outer-short.webp` | 1680 × 1200 | 7 : 5 | No | Deep teal, "ZYTHEX LABS" set vertically, aqua band continuing at the same height. |
| Lid top | `lid-top.webp` | 2400 × 1680 | 10 : 7 | No | Deep teal; Zythex symbol and "zythex / RESEARCH COMPOUNDS" at the left, 9% in. Leave the bottom-right 36% clear for the shipping label. |
| Lid inside | `lid-inside.webp` | 2400 × 1680 | 10 : 7 | No | Mist, fine teal dot grid, small centred wordmark. Seen upside down while the lid is open, so design it the right way up when the lid is open toward the viewer. |
| Inner walls and floor | `box-inner.webp` | 2400 × 1680 | 10 : 7 | No | Plain mist board with a faint fibre texture. |
| Tissue sheet (×2) | `tissue.webp` | 1800 × 1680 | 15 : 14 | Yes, 92% | White tissue, very fine aqua Zythex symbol repeat, soft crumple highlights. The two halves fold in from left and right. |
| Foam insert | `insert.webp` | 2400 × 1680 | 10 : 7 | No | Mist moulded insert seen from above, with three round wells 80 units apart on the centre line. |
| Thank-you card | `card.webp` | 1488 × 1104 | 4 : 3 approx. | No | White card, symbol and wordmark, "Thank you for your order." Small research-use line. No signature, no founder note. |
| Shipping label | `ship-label.webp` | 900 × 560 | 45 : 28 | Yes | Fictional only: "SAMPLE LABEL", "Sample Recipient, 000 Placeholder Street", barcode reading `ZX 0000 0000 0000`. |

| | |
|---|---|
| Camera | Orthographic, perfectly flat, no perspective: the page supplies the 3D camera. |
| Lighting | Flat and even. Do not bake light or shadow into the faces; the page shades each face by its angle. |
| Animation layers | Each row above is a separate layer and moves on its own (lid hinge, tissue folds, card drop, label stamp). |
| Desktop / mobile | One set serves both; the box renders at about 340 px on desktop and about 190 px on a 320 px phone. Keep wordmarks large enough to read at 190 px. |
| Fallback | Without 3D support or with reduced motion, the page shows one still open-box frame. No WebGL is used. |
| Wiring | **Needs wiring.** Each face is a `Face` in `Box3D.tsx`; replace its `style` background with the texture. Roughly one line per face. |

**Prompt (outer long face):**
> Flat orthographic print artwork for the long side of a rigid mailer box, 2:1, solid deep teal #0A3D3E with a very subtle soft-touch paper grain, a white rounded-square monogram containing a bold geometric "Z" followed by the lowercase wordmark "zythex" in white geometric sans-serif left of centre, a thin aqua #8FD9CF horizontal band 18% from the bottom edge, small "zythexlabs.com" in aqua at the bottom right. No perspective, no lighting, no shadow, print-ready flat graphic.

**Prompt (tissue):**
> Flat sheet of white tissue paper, slightly translucent, with a sparse repeating pattern of a tiny aqua rounded-square "Z" monogram, gentle natural crumple highlights, evenly lit, top-down orthographic, transparent edges, 15:14.

**Prompt (thank-you card):**
> Flat orthographic print design for a small white insert card, 4:3, top left a small deep-teal rounded-square "Z" monogram and the wordmark "zythex", large bold dark-teal sans-serif text "Thank you for your order.", one small line beneath "Your compounds are inside, each with its lot number on the label. For laboratory research use only.", a thin aqua rule along the bottom. Clean, minimal, no signature, no lighting.

---

## P2: one section each

### 6. Shipping composition

![Shipping art](docs/asset-screens/11-shipping-art.jpg)

| | |
|---|---|
| Section | "Carefully packed. Promptly delivered." (left column on desktop, above the topics on mobile). |
| Purpose | An art-directed still life: the open mailer with vials in the insert, a padded outer mailer behind it, the thank-you card leaning against the front. |
| Dimensions | 2400 × 1920 px (desktop 5 : 4); mobile crop 2400 × 2112 (5 : 4.4), centred on the box |
| Format | WebP, no alpha (the background is part of the shot) |
| Camera | Three-quarter view from the front left, 30° above, 70 mm. Box centred slightly left; card front right; padded mailer back left, partly out of frame. |
| Lighting | Global rule on a mist-to-white seamless sweep; small aqua accent light at the back right. |
| Shadows | Soft, natural, all falling to the lower right. |
| Animation layers | Optional: deliver the card as a separate transparent file (1000 × 760) so it can keep its gentle float. Otherwise a single still. |
| Desktop / mobile | Desktop about 560 px wide; mobile full width. Keep the "Concept packaging" chip area (top left, 200 × 50 px) clear of detail. |
| Wiring | **Needs wiring.** Replace the drawn layers in `ShippingArt` (`components/c5r/Shipping.tsx`) with an `<img>`. |

**Prompt:**
> Premium e-commerce still life on a seamless mist-white background: an open deep-teal rigid mailer box with a white Zythex wordmark, inside a pale moulded insert holding three small frosted glass vials with deep teal caps and white labels, white branded tissue folded back over the sides, a padded deep-teal outer mailer behind it partly out of frame at back left, a small white thank-you card leaning against the front right of the box. Three-quarter view from front left, 30° above, 70 mm lens. Soft cool key light from upper left, small aqua accent light at the back right, soft natural shadows to the lower right. Photorealistic, calm, 5:4.

### 7. Order journey stage visuals (5 scenes)

| Confirmed | Being prepared | Packed | Dispatched | Delivered |
|---|---|---|---|---|
| ![](docs/asset-screens/12-journey-1.jpg) | ![](docs/asset-screens/12-journey-2.jpg) | ![](docs/asset-screens/12-journey-3.jpg) | ![](docs/asset-screens/12-journey-4.jpg) | ![](docs/asset-screens/12-journey-5.jpg) |

| | |
|---|---|
| Section | "From checkout to your doorstep." |
| Purpose | One scene per stage; the scene changes as the stage changes. |
| Dimensions | 2560 × 1600 px (desktop 16 : 10); mobile crop 2400 × 1980 (4 : 3.3), centred |
| Format | WebP, no alpha (mist radial background included) |
| Scenes | 1. Phone showing an order-confirmation screen (fictional order `ZX-000000`, two line items). 2. Hands at a clean bench checking vials against a printed picking list. 3. Closed sealed mailer with a sample label on a bench. 4. Courier parcel on a stylised light route map (illustrative, no real carrier branding). 5. The mailer on a doormat by a door, with a tracking screen showing all stages complete. |
| Camera | Scenes 1, 2 and 4: top-down or 60° above. Scenes 3 and 5: three-quarter, 25° above. Keep the subject centred in the middle 60%, so the mobile crop works. |
| Lighting / shadows | Global rule; consistent across all five so the swap feels continuous. |
| Animation layers | Optional. For scene 4, a transparent parcel layer (300 × 300) lets the parcel keep travelling along the drawn route. Others: single still with a 300 ms cross-fade. |
| Wiring | **Needs wiring.** In `components/c5r/Journey.tsx`, swap each stage component (`Confirmed`, `Preparing`, `Packed`, `Dispatched`, `Delivered`) for an `<img>`. |
| Rules | No real carrier logos, no real addresses, no delivery-time promises in any on-screen text. |

**Prompt (stage 2):**
> Top-down photograph of a clean white laboratory bench, gloved hands placing a small frosted glass vial with a deep teal cap into a pale moulded insert, a printed picking list beside it with three ticked lines, a deep-teal Zythex mailer box open at the edge of frame, soft cool diffused light, mist and teal palette, calm and precise, no faces, 16:10.

### 8. Campaign artwork (reusable)

![Campaign](docs/asset-screens/05-campaign.jpg)

| | |
|---|---|
| Section | Promotions row, right card. Reused for restocks, seasonal notes, shipping updates and announcements. |
| Purpose | One background image per campaign; the copy and button stay live text. |
| Dimensions | 1600 × 1260 px desktop (about 1.27 : 1); keep the subject in the lower-right 55% |
| Mobile | The same file; on phones the card grows taller and the artwork sits in a 150 px band below the button, so keep the lower 40% self-contained. |
| Format | WebP, no alpha |
| Camera | Free, but leave the top-left 60% × 55% calm and light for the headline (ink text must keep 4.5 : 1 contrast). For a `deep` tone campaign, invert: dark calm area, white text. |
| Lighting | Global rule. |
| Animation layers | Optional, for the pointer parallax: background, mid-ground objects and foreground card as three aligned transparent files. A single flat image also works. |
| Wiring | **Wired.** Set `image: "/campaigns/restock.webp"` on the campaign in `components/c5r/content.ts`. The drawn layers switch off automatically. |
| Rules | No invented discounts, countdowns, stock levels or urgency in the artwork. |

**Prompt (restock alerts):**
> Soft, airy product scene on a pale mist-to-aqua gradient background, two small frosted glass vials with deep teal caps standing in the lower right, slightly tilted, a softly blurred white notification card floating near them, large calm empty space at the top left for text, cool soft light from upper left, subtle aqua glow behind the vials, minimal and premium, 1.27:1.

---

## P3: polish

### 9. Certificate card thumbnail

![Certificate card](docs/asset-screens/13-certificate-card.jpg)

| | |
|---|---|
| Section | "The certificate behind your vial." |
| Purpose | The small vial tile at the top left of each card. Uses asset 1, so no new file is needed. |
| Optional | A blurred, unreadable document texture behind the tile (800 × 1000, WebP) to suggest a certificate. **It must not show any figures, seals or results.** |
| Wiring | Tile: **wired** via asset 1. Texture: **needs wiring** in `CoaCard`. |

### 10. "Build a 3-vial research stack" promo card

![Promo stack](docs/asset-screens/06-promo-stack.jpg)

| | |
|---|---|
| Section | Promotions row, left card (carried over from Concept 5). |
| Approach | Uses three vials from asset 1, so no new file is needed. |
| Optional | A deep-teal studio backdrop with a soft aqua glow (1800 × 1100, WebP, no alpha) behind the vials. |

### 11. Open Graph and share image

| | |
|---|---|
| Purpose | The link preview when the homepage is shared. |
| Size | 1200 × 630 px, JPG |
| Content | Hero vial group (asset 3) on the mist gradient, with the Zythex wordmark. No offers or claims. |
| Wiring | **Needs wiring** (`metadata.openGraph` in `app/concept-5-refined/page.tsx`). |

---

## Delivery checklist

- [ ] 8 vial cut-outs and 3 supply cut-outs on identical canvases and baselines
- [ ] Mailer face textures (9 layers), flat and unlit
- [ ] Shipping composition, desktop file plus mobile crop
- [ ] 5 journey scenes, consistent light
- [ ] Campaign artwork with a calm text area
- [ ] Every lot number, address, barcode and order number fictional
- [ ] No purity figures, test results, certifications, guarantees or delivery-time promises anywhere in the imagery
