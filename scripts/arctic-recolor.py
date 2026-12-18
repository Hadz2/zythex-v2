#!/usr/bin/env python3
"""Arctic Blue recolor for product artwork (vials, pouch, logo PNGs, case art).

Selective mask, not a global hue rotation: only pixels whose OKLCH hue sits in the old
teal band (about 150-215 deg) and that carry real chroma are moved to the Arctic hue.
Perceived lightness (OKLab L) is kept, so shading, reflections and label layout stay
exactly as photographed. Neutral pixels (silver crimp, glass, white powder) and
out-of-band colors (GHK-Cu's blue powder, any red/amber) are left untouched.

usage: arctic-recolor.py IN OUT [IN OUT ...]
"""
import sys
import numpy as np
from PIL import Image

TARGET_H = 263.5  # OKLCH hue of #2357B5
BAND = (150.0, 215.0)  # teal / mint / emerald / turquoise
FEATHER = 12.0
C_LO, C_HI = 0.012, 0.035  # chroma below this is treated as neutral


def srgb_to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin_to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055)


M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
M1i = np.linalg.inv(M1)
M2i = np.linalg.inv(M2)


def to_oklab(rgb):
    lms = srgb_to_lin(rgb) @ M1.T
    return np.cbrt(lms) @ M2.T


def from_oklab(lab):
    lms = (lab @ M2i.T) ** 3
    return lin_to_srgb(lms @ M1i.T)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def hexlch(h):
    v = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255.0
    o = to_oklab(v)
    return float(o[0]), float(np.hypot(o[1], o[2])), float((np.degrees(np.arctan2(o[2], o[1])) + 360) % 360)


# Handover asset colors (owner's update): saturated royal Arctic, no dusty or periwinkle tones.
CAP, STRIP, NAME, BADGE = hexlch("#1455F5"), hexlch("#1649D8"), hexlch("#123B9E"), hexlch("#A8D4FF")
POUCH = STRIP  # pouch branding #1649D8
# measured on the original teal artwork (median OKLab L and chroma of each element)
SRC = {"name": (0.409, 0.072), "strip": (0.501, 0.089), "badge": (0.824, 0.139), "cap": (0.559, 0.095)}
ANCH = [(SRC["name"], NAME), (SRC["strip"], STRIP), (SRC["badge"], BADGE)]


def curve(L, anchors):
    """Piecewise-linear map from the original lightness to (target L, target C, target hue, source C).
    Outside the anchors the lightness offset is kept 1:1, so highlights and shadows stay as photographed."""
    xs = np.array([a[0][0] for a in anchors])
    tl = np.interp(L, xs, [a[1][0] for a in anchors])
    tl = tl + np.where(L < xs[0], L - xs[0], 0) + np.where(L > xs[-1], L - xs[-1], 0)
    tc = np.interp(L, xs, [a[1][1] for a in anchors])
    th = np.interp(L, xs, [a[1][2] for a in anchors])
    sc = np.interp(L, xs, [a[0][1] for a in anchors])
    return tl, tc, th, sc


def recolor(path_in, path_out):
    im = Image.open(path_in).convert("RGBA")
    a = np.asarray(im).astype(np.float64) / 255.0
    rgb, alpha = a[..., :3], a[..., 3:]
    lab = to_oklab(rgb)
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(A, B)
    H = (np.degrees(np.arctan2(B, A)) + 360) % 360
    w = smooth(BAND[0] - FEATHER, BAND[0], H) * (1 - smooth(BAND[1], BAND[1] + FEATHER, H)) * smooth(C_LO, C_HI, C)
    if "/pouch/" in path_in:
        strong = (w > 0.9) & (C > 0.05) & (alpha[..., 0] > 0.5)
        lm = float(np.median(L[strong])) if strong.any() else 0.5
        cm = float(np.median(C[strong])) if strong.any() else 0.09
        tl, tc, th, sc = L - lm + POUCH[0], np.full_like(L, POUCH[1]), np.full_like(L, POUCH[2]), np.full_like(L, cm)
    else:
        tl, tc, th, sc = curve(L, ANCH)
        if "/vials/" in path_in:  # the cap is the top ~12% of every vial photo
            y = np.linspace(0, 1, L.shape[0])[:, None] * np.ones_like(L)
            k = 1 - smooth(0.115, 0.14, y)
            tl = tl * (1 - k) + (L - SRC["cap"][0] + CAP[0]) * k
            tc = tc * (1 - k) + CAP[1] * k
            th = th * (1 - k) + CAP[2] * k
            sc = sc * (1 - k) + SRC["cap"][1] * k
    C2 = tc * np.clip(C / sc, 0, 1.25)
    h2 = np.radians(th)
    tl = np.clip(tl, 0, 1)
    out = from_oklab(np.stack([tl, C2 * np.cos(h2), C2 * np.sin(h2)], -1))
    for _ in range(12):  # gamut clip: pull chroma back only where the color is not displayable
        bad = np.any((out < -1e-4) | (out > 1 + 1e-4), -1) & (w > 0)
        if not bad.any():
            break
        C2 = np.where(bad, C2 * 0.9, C2)
        out = from_oklab(np.stack([tl, C2 * np.cos(h2), C2 * np.sin(h2)], -1))
    mixed = rgb * (1 - w[..., None]) + np.clip(out, 0, 1) * w[..., None]
    res = np.concatenate([mixed, alpha], -1)
    img = Image.fromarray(np.round(res * 255).astype(np.uint8), "RGBA")
    ext = path_out.rsplit(".", 1)[-1].lower()
    if ext == "webp":
        img.save(path_out, "WEBP", quality=90, method=6)
    elif ext == "png":
        img.save(path_out, "PNG", optimize=True)
    else:
        img.convert("RGB").save(path_out, quality=90)


if __name__ == "__main__":
    args = sys.argv[1:]
    for i in range(0, len(args), 2):
        recolor(args[i], args[i + 1])
        print("recolored", args[i])
