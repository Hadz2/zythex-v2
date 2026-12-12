"""
Builds the pouch animation layers from the approved pouch mockups (assets/masters).

Layers, all on the same 1254 x 1254 canvas so they stack exactly:
  back-open / back-closed   whole pouch, opaque: the inner wall seen through the window
  front-open / front-closed the same pouch with the clear window made see-through (film highlights kept),
                            so vials placed between back and front show through the window only.
                            front-open is cut away above the mouth's lower lip so vials can enter.
  final                     back + BPC-157 + GHK-Cu + front: static fallback and resting frame

Edges are cleaned (the supplied cut-outs had a light fringe). Output: public/c5f/pouch/*.webp
Run: python3 assets/build_pouch.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(ROOT, "masters")
OUT = os.path.join(ROOT, "..", "public", "c5f", "pouch")
VIALS = os.path.join(ROOT, "..", "public", "c5f", "vials")
os.makedirs(OUT, exist_ok=True)

WINDOW = (242, 426, 1012, 1090)
WINDOW_R = 50
# vial slots inside the window (canvas px): left edge x, top y, height
SLOTS = [(300, 438, 612), (612, 438, 612)]


def clean(im):
    a = np.asarray(im).astype(float)
    alpha = Image.fromarray(a[..., 3].astype(np.uint8))
    alpha = alpha.point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    a[..., 3] = np.asarray(alpha)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def window_mask(size):
    ss = 4
    m = Image.new("L", (size[0] * ss, size[1] * ss), 0)
    x0, y0, x1, y1 = WINDOW
    ImageDraw.Draw(m).rounded_rectangle((x0 * ss, y0 * ss, x1 * ss, y1 * ss), radius=WINDOW_R * ss, fill=255)
    return np.asarray(m.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))).astype(float) / 255


def make_front(im, cut_mouth=False):
    a = np.asarray(im).astype(float)
    rgb = a[..., :3]
    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    win = window_mask(im.size)
    # film: mostly clear, highlights stay; printed wave (saturated) stays solid
    film = 0.1 + 0.62 * np.clip((lum - 222) / 30, 0, 1)
    wave = np.clip((sat - 10) / 22, 0, 1)
    film = np.maximum(film, wave)
    alpha = a[..., 3] / 255
    alpha = alpha * (1 - win) + alpha * film * win
    if cut_mouth:
        H, W = alpha.shape
        xs = np.arange(W)
        lip = 186 + 20 * (1 - ((xs - 627) / 327.0) ** 2)   # curved lower lip of the open mouth
        ys = np.arange(H)[:, None]
        keep = np.clip((ys - lip[None, :]) / 3 + 0.5, 0, 1)
        alpha = alpha * keep
    a[..., 3] = alpha * 255
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")


def place_vial(canvas, path, slot):
    v = Image.open(path).convert("RGBA")
    x, y, h = slot
    w = round(v.width * h / v.height)
    v = v.resize((w, h), Image.LANCZOS)
    canvas.alpha_composite(v, (x, y))


def save(im, name, widths=(960, 560)):
    for w in widths:
        suffix = "" if w == widths[0] else "-sm"
        im.resize((w, w), Image.LANCZOS).save(os.path.join(OUT, f"{name}{suffix}.webp"), "WEBP", quality=88, method=6)


if __name__ == "__main__":
    closed = clean(Image.open(os.path.join(M, "pouch-closed-empty.png")).convert("RGBA"))
    opened = clean(Image.open(os.path.join(M, "pouch-open-empty.png")).convert("RGBA"))
    save(closed, "back-closed")
    save(opened, "back-open")
    fc = make_front(closed)
    fo = make_front(opened, cut_mouth=True)
    save(fc, "front-closed")
    save(fo, "front-open")
    final = closed.copy()
    place_vial(final, os.path.join(VIALS, "bpc-157-10mg.webp"), SLOTS[0])
    place_vial(final, os.path.join(VIALS, "ghk-cu-50mg.webp"), SLOTS[1])
    final.alpha_composite(fc)
    save(final, "final")
    # preview sheet on the site's mist colour
    prev = Image.new("RGBA", (1254 * 3, 1254), (226, 241, 238, 255))
    prev.alpha_composite(opened, (0, 0))
    t = opened.copy(); place_vial(t, os.path.join(VIALS, "bpc-157-10mg.webp"), (338, 40, 548)); t.alpha_composite(fo); prev.alpha_composite(t, (1254, 0))
    prev.alpha_composite(final, (2508, 0))
    prev.convert("RGB").resize((1881, 627)).save("/tmp/claude-0/s/455193810341/scratchpad/pouch-preview.jpg", quality=85)
    print("done")
