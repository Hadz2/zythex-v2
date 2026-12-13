# Zythex Labs · Concept 5 handoff

Use the attached offline demo as the motion and visual reference for the Launch Case. Open Zythex-Case-Demo.html in a browser. It runs without sign-in or a build step. The standalone page demonstrates the interaction only. Keep the existing Concept 5 homepage and use its original hero.

## Corrections to the refinement plan

Replace the entire reward strip, centre marker, tick sequence and spin with a direct reveal. Remove any instruction to tap three times or lift between swipes. The user should feel the latches releasing under their finger.

1. Enter from a small Launch Case button. Keep it clear of the mobile safe area, cart, menu and FAQ controls. Open one dismissible dialog. Return focus on close.
2. Capture the pointer on the case. Accumulate distance along its path during pointermove, including reversals. Ignore jitter, taps and extra fingers. Keep progress if a finger lifts. Never use pointerup to count a swipe. One continuous back-and-forth movement must be enough.
3. Start with the demo's travel target of 2.25 times the effective case width, capped at 1125 CSS pixels. Release the latches near 32% and 68%. The case trembles in response to movement, then settles when motion stops. Keep the background, camera framing outside the case, page and text still. Follow the finger with a fine aqua trail and a few sparks.
4. At 100%, stop accepting charge and start the opening immediately. Keep the base visible. Rotate the lid on the rear hinge to about 99 degrees, settling at 96 over approximately 1.05 seconds. Show the exterior, edge thickness and lining throughout the turn. Avoid a frame swap, crossfade or full-screen flash.
5. After the lid settles, raise the card from the central slot over 760 ms. Let it bob gently on a three-second cycle with slight tilt and a soft aqua glow. Keep the case stationary. Provide replay in demo mode.
6. Support drag, keyboard-accessible instant reveal, reduced motion and muted sound by default. Keep the preview reward clearly fictional. No real claims, checkout, eligibility, odds or redemption logic.

## Implementation and assets

The prototype uses projected image textures and a code-drawn rim. Use it for timing and appearance. A lazy-loaded Three.js model is welcome if it preserves the approved look and runs smoothly on phones. Keep the prototype as a fallback. Match the front handle, two silver clasps, deep teal shell and single illuminated slot. The open image is a transparent empty case. The closed image includes a backdrop. The demo extracts the sample card from open.png with a clip path. Its $25 is baked in for demonstration only. In the final component render reward values as editable text on blank artwork.

The HTML embeds its assets and scripts. Run unpack.py with Python 3 in this folder to extract a readable local copy and individual files into demo/. The two capital-Z brand SVGs are included separately.

## Homepage scope

Keep the floating vials, stationary lighting and tick marks, rotating ripple texture, restrained particles, grouped mobile menu, two-stop cart tracker and Questions, answered. section. Use the supplied logo. Keep the three category choices All Compounds, Peptides and Lab Supplies. The ripple disc can be a placeholder pending final art. Recommend a searchable /faq using the same answer source. Keep the $150 shipping and $200 gift milestones. Confirm the $9.99 shipping fee, same-day cutoff, sale end time and testing claims with the owner before publishing them.

Before coding, report remaining artwork needs and any decisions that require owner approval. Use this as a reference handoff only. Do not change the live store.
