/**
 * Atmospheric particles over the hero. One place to tune every value.
 * Plain dots and label-style specks only: no snowflakes, stars, confetti or sparkle shapes.
 */
export const PARTICLES = {
  enabled: true,
  desktop: { count: 46, size: [1, 4], duration: [12, 30], opacity: [0.1, 0.4] },
  mobile: { count: 20, size: [1, 3], duration: [15, 30], opacity: [0.1, 0.3] },
  /** The site-wide layer (every page): fewer and fainter, since it sits over content. */
  site: { desktop: { count: 64, size: [2, 5], duration: [6, 15], opacity: [0.22, 0.42] }, mobile: { count: 32, size: [2, 4.5], duration: [6, 15], opacity: [0.22, 0.4] } },
  /** Site-wide palette: deep teal shows on the pale sections, aqua and white on the dark footer and banners. */
  siteColors: ["#2357B5", "#2357B5", "#4768AB", "#6A92E2", "#6A92E2", "#78ABED", "#D8E5FD", "#FFFFFF"],
  /** Share of site-wide particles drawn larger and softly blurred, as a far/near depth layer. */
  blurShare: 0.16,
  /** Sideways sway at mid-fall for the site-wide layer, in px. */
  sway: 14,
  /** Viewport width below which the mobile settings apply. */
  mobileBelow: 768,
  /** Colours: white, aqua, teal, plus the dark label-speckle tone used for a share of them. */
  colors: ["#FFFFFF", "#FFFFFF", "#D8E5FD", "#78ABED", "#6A92E2", "#2357B5"],
  /** Share of particles drawn as label speckles (smaller, darker, slightly oval). */
  speckShare: 0.25,
  speckColor: "#0A0A0A",
  /** Maximum sideways drift over a fall, in px. Kept small so nothing reads as snow sway. */
  drift: 24,
  siteDrift: 40,
  /** Seed so the layout is the same on every visit. */
  seed: 11,
} as const;
