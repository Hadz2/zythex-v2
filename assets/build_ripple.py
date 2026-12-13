"""Placeholder hero ripple disc in the style of reference option 5 (pale aqua concentric ripples
with a fine grain), used until the final art arrives. Rotation-safe: shading is radial, and a slight
organic wobble plus grain let the slow rotation read without a travelling highlight.
Writes public/c5v/hero/ripple-disc(.webp|-sm.webp)."""
import numpy as np
from PIL import Image, ImageFilter
N = 1400
rng = np.random.default_rng(7)
y, x = np.mgrid[0:N, 0:N] / (N - 1) * 2 - 1
r = np.hypot(x, y); a = np.arctan2(y, x)
k = np.clip(r / 0.25, 0, 1) ** 2  # fade the wobble in away from the centre (no pinch point)
wob = k * (0.007 * np.sin(3 * a + 2.0) + 0.005 * np.sin(5 * a - 1.1) + 0.0035 * np.sin(8 * a + 0.4))
rings = 9.5
u = (r + wob) * rings
ph = u - np.floor(u)
# ridge profile: crisp lit crest, long soft shadow falloff (like embossed rings)
ridge = np.where(ph < 0.18, ph / 0.18, (1 - (ph - 0.18) / 0.82) ** 1.6)
crest = np.exp(-((ph - 0.17) / 0.035) ** 2)
grain = rng.normal(0, 1, (N, N))
grain = np.array(Image.fromarray(((grain * 18) + 128).clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(0.6)), float) / 255 - 0.5
pale = np.array([238, 250, 248]); mid = np.array([170, 224, 216]); deep = np.array([92, 178, 168])
t = ridge[..., None]
col = mid * (1 - t) + pale * t
col = col * (1 - 0.22 * (1 - ridge)[..., None]) + deep * 0.22 * (1 - ridge)[..., None]
col = col + 16 * crest[..., None] + 30 * grain[..., None]
col = col * (0.93 + 0.1 * np.exp(-(r / 0.6) ** 2))[..., None]
alpha = np.clip((1 - r) * N / 3, 0, 1) * 255
img = Image.fromarray(np.dstack([np.clip(col, 0, 255), alpha]).astype("uint8"), "RGBA")
for s, n in [(1200, "ripple-disc"), (640, "ripple-disc-sm")]:
    img.resize((s, s), Image.LANCZOS).save(f"public/c5v/hero/{n}.webp", quality=84, method=6)
img.resize((600, 600), Image.LANCZOS).save("/tmp/claude-0/s/455193810341/scratchpad/ripple-preview.png")
