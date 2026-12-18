#!/usr/bin/env python3
"""Arctic Blue x Pure Black: move every teal / mint / emerald / turquoise color in source files
to the Arctic palette, at its source (hex and rgb[a] literals), without layering overrides.

Named brand tokens map exactly to the handover's tokens. Every other color in the teal hue band
keeps its OKLab lightness and moves to the Arctic hue, so tints, shadows and glows keep their
weight. Neutrals, semantic feedback colors (success green, error red, warning amber) and
anything outside the band are left as they are.

usage: arctic-colors.py FILE [FILE ...]   (edits in place, prints a summary)
"""
import re
import sys
import math

EXACT = {
    "0e7f7a": "2357B5",  # teal -> Arctic
    "0b2a2c": "0A0A0A",  # ink -> text primary
    "0a3d3e": "070D18",  # deep -> surface dark
    "8ff0dd": "78ABED",  # aqua -> Glacier
    "8fd9cf": "78ABED",
    "45ffe6": "78ABED",  # neon aqua -> Glacier (no neon)
    "45c9b8": "2357B5",  # focus ring -> Arctic
    "eef6f5": "EFF5FD",  # mist -> brand soft
    "f7fbfa": "F6F9FE",  # page -> background
    "ddf5ef": "D9E8FC",  # mint -> ice
    "365455": "343B48",  # muted -> text secondary
    "a8b8b5": "A3ACBA",  # sold-out dot
    "15847c": "2563EB",
    "0b5553": "17428F",
    "0e5553": "17428F",
    "0c5653": "17428F",
    # parent theme (WooCommerce checkout, account, emails): emerald family
    "0f7b5a": "2357B5",
    "0b5f46": "17428F",
    "e7f3ee": "E7F0FC",
    "eef6f2": "EFF5FD",
}
KEEP = {"18b37e"}  # semantic success
KEEP_RGB = {(24, 179, 126)}
RGB_EXACT = {(11, 42, 44): (7, 13, 24), (14, 127, 122): (35, 87, 181), (143, 217, 207): (120, 171, 237), (69, 255, 230): (120, 171, 237)}

TARGET_H = 263.5
BAND = (150.0, 215.0)


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def delin(c):
    c = min(max(c, 0.0), 1.0)
    return c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def oklab(r, g, b):
    r, g, b = lin(r), lin(g), lin(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = l ** (1 / 3), m ** (1 / 3), s ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def rgb_of(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)


def remap(r, g, b):
    """r,g,b in 0..255 -> new (r,g,b) or None when the color is not teal-family."""
    L, A, B = oklab(r / 255, g / 255, b / 255)
    C = math.hypot(A, B)
    H = (math.degrees(math.atan2(B, A)) + 360) % 360
    if C < 0.02 or not (BAND[0] <= H <= BAND[1]):
        return None
    if L < 0.34:  # near-black teal surfaces -> blue-black
        C2 = min(C, 0.035)
    else:
        C2 = C * 1.3
    h = math.radians(TARGET_H)
    for _ in range(30):
        out = rgb_of(L, C2 * math.cos(h), C2 * math.sin(h))
        if all(-1e-4 <= x <= 1 + 1e-4 for x in out):
            break
        C2 *= 0.9
    return tuple(round(delin(x) * 255) for x in out)


HEX = re.compile(r"#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])")
RGBA = re.compile(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*((?:,\s*[\d.]+%?\s*)?)\)")


def fix_hex(m, stats):
    h = m.group(1)
    full = "".join(c * 2 for c in h) if len(h) == 3 else h
    base, alpha = full[:6].lower(), full[6:]
    if base in KEEP:
        return m.group(0)
    if base in EXACT:
        new = EXACT[base]
    else:
        r = remap(int(base[0:2], 16), int(base[2:4], 16), int(base[4:6], 16))
        if r is None:
            return m.group(0)
        new = "%02X%02X%02X" % r
    stats[base] = new
    out = "#" + new + alpha.upper()
    return out.lower() if h.islower() else out


def fix_rgb(m, stats):
    r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if (r, g, b) in KEEP_RGB:
        return m.group(0)
    new = RGB_EXACT.get((r, g, b)) or remap(r, g, b)
    if new is None:
        return m.group(0)
    stats["rgb(%d,%d,%d)" % (r, g, b)] = "rgb(%d,%d,%d)" % new
    a = m.group(4).strip()
    return ("rgba(%d,%d,%d%s)" % (*new, "," + a.lstrip(",").strip())) if a else ("rgb(%d,%d,%d)" % new)


if __name__ == "__main__":
    stats = {}
    for p in sys.argv[1:]:
        s = open(p, encoding="utf-8").read()
        t = HEX.sub(lambda m: fix_hex(m, stats), s)
        t = RGBA.sub(lambda m: fix_rgb(m, stats), t)
        if t != s:
            open(p, "w", encoding="utf-8").write(t)
            print("updated", p)
    for k, v in sorted(stats.items()):
        print(f"  {k} -> {v}")
