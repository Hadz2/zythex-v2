"""
Builds every product vial image from the approved masters, 1:1.

- Standard vials: assets/masters/vial-bpc-157-master.png with only the product name and the dosage pill
  replaced. GHK-Cu sizes come from vial-ghk-cu-master.png (blue powder). Zythex H2O swaps the powder
  for clear liquid.
- The label text is erased by copying clean label rows from the same columns (keeps the label's
  gradient and particle texture), then redrawn in Figtree, stretched to the master's letter proportions.
- Background removed with a flood fill from the edges; the clear glass shoulder stays slightly
  translucent so the vial sits naturally on tinted backgrounds.
- Writes public/c5f/vials/<slug>.webp (640 px wide) and <slug>-sm.webp (320 px wide), all on one
  shared crop so every vial lines up.

Run: python3 assets/build_vials.py <path-to-Figtree.ttf>
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "..", "public", "c5f", "vials")
FONT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "fonts", "Figtree.ttf")
os.makedirs(OUT, exist_ok=True)

BPC = os.path.join(ROOT, "masters", "vial-bpc-157-master.png")
GHK = os.path.join(ROOT, "masters", "vial-ghk-cu-master.png")

# Geometry measured on the 1254 x 1254 masters.
NAME_BOX = (395, 630, 770, 736)        # erase area for a one-line name
NAME_BOX2 = (395, 548, 770, 736)       # erase area for a two-line name
PILL_BOX = (398, 742, 600, 828)        # erase area for the dosage pill
CLEAN_ROWS = (836, 942)                # clean label rows used as fill texture
NAME_LEFT, NAME_CAP_BOTTOM, NAME_CAP = 392, 724, 78   # master name: left x, baseline y, cap height
NAME_MAXW = 368
NAME_XSCALE = 0.86                     # master letters are narrower than Figtree's
PILL = dict(x=403, y=748, h=74, padx=19, cap=35)
INK = (6, 84, 76)
PILL_FILL = (40, 226, 214)
CROP = (300, 70, 954, 1236)            # shared crop, same for every vial


def fill_from_clean(im, box):
    """Replace box with clean label texture from the same columns."""
    x0, y0, x1, y1 = box
    src0, src1 = CLEAN_ROWS
    h = y1 - y0
    y = y0
    while y < y1:
        step = min(src1 - src0, y1 - y)
        patch = im.crop((x0, src0, x1, src0 + step))
        im.paste(patch, (x0, y))
        y += step
    return im


def font(size, weight=800):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([weight])
    return f


def text_layer(text, cap, xscale, weight=800):
    """Render text with a given cap height, horizontally scaled; returns RGBA image tight to the ink."""
    f = font(200, weight)
    capb = f.getbbox("H")
    s = cap / (capb[3] - capb[1])
    f = font(max(8, int(round(200 * s))), weight)
    bb = f.getbbox(text)
    w, h = bb[2] - bb[0] + 4, bb[3] - bb[1] + 4
    capb = f.getbbox("H")
    layer = Image.new("L", (w, int(h * 1.4)), 0)
    d = ImageDraw.Draw(layer)
    d.text((2 - bb[0], 2 - capb[1]), text, font=f, fill=255)
    layer = layer.crop(layer.getbbox())
    layer = layer.resize((max(1, int(layer.width * xscale)), layer.height), Image.LANCZOS)
    # cap-aligned: top of layer is the cap top (descenders like y/p are rare in these names)
    return layer


def draw_name(im, name):
    lines = name.split("\n")
    if len(lines) == 1:
        fill_from_clean(im, NAME_BOX)
        cap = NAME_CAP
        layer = text_layer(lines[0], cap, NAME_XSCALE)
        if layer.width > NAME_MAXW:
            k = NAME_MAXW / layer.width
            layer = text_layer(lines[0], cap * k, NAME_XSCALE)
        top = NAME_CAP_BOTTOM - layer.height
        im.paste(Image.new("RGB", layer.size, INK), (NAME_LEFT, top), layer)
    else:
        fill_from_clean(im, NAME_BOX2)
        cap = 54
        layers = [text_layer(l, cap, NAME_XSCALE) for l in lines]
        widest = max(l.width for l in layers)
        if widest > NAME_MAXW:
            k = NAME_MAXW / widest
            layers = [text_layer(l, cap * k, NAME_XSCALE) for l in lines]
        gap = int(cap * 0.42)
        bottom = NAME_CAP_BOTTOM
        for layer in reversed(layers):
            top = bottom - layer.height
            im.paste(Image.new("RGB", layer.size, INK), (NAME_LEFT, top), layer)
            bottom = top - gap
    return im


def draw_pill(im, text):
    fill_from_clean(im, PILL_BOX)
    t = text_layer(text, PILL["cap"], 0.96, weight=700)
    w = t.width + PILL["padx"] * 2 + 4
    x, y, h = PILL["x"], PILL["y"], PILL["h"]
    # supersampled rounded pill for clean edges
    ss = 4
    mask = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), radius=h * ss // 2, fill=255)
    mask = mask.resize((w, h), Image.LANCZOS)
    pill = Image.new("RGB", (w, h), PILL_FILL)
    # soft top highlight like the printed pill
    hl = Image.new("L", (w, h), 0)
    ImageDraw.Draw(hl).rectangle((0, 0, w, h // 2), fill=28)
    hl = hl.filter(ImageFilter.GaussianBlur(6))
    pill = Image.composite(Image.new("RGB", (w, h), (255, 255, 255)), pill, hl)
    im.paste(pill, (x, y), mask)
    tx = x + (w - t.width) // 2
    ty = y + (h - t.height) // 2
    im.paste(Image.new("RGB", t.size, INK), (tx, ty), t)
    return im


def clear_liquid(im):
    """Swap the white powder below the label for clear liquid (Zythex H2O)."""
    box = (398, 1036, 858, 1168)
    region = im.crop(box)
    a = np.asarray(region).astype(float)
    smooth = np.asarray(region.filter(ImageFilter.GaussianBlur(9))).astype(float)
    tint = np.array([226, 241, 240], float)
    out = smooth * 0.45 + tint * 0.55
    # meniscus highlight along the top of the liquid
    out[0:5] = out[0:5] * 0.5 + 255 * 0.5
    # keep the glass edges (strong vertical lines at the sides) from the original
    edge = np.zeros(a.shape[:2])
    edge[:, :18] = 1
    edge[:, -18:] = 1
    out = out * (1 - edge[..., None]) + a * edge[..., None]
    im.paste(Image.fromarray(out.clip(0, 255).astype("uint8")), box)
    return im


def cut_out(im):
    """Flood-fill the background from the edges to transparent; keep the vial; soften the glass shoulder."""
    a = np.asarray(im).astype(int)
    H, W = a.shape[:2]
    bg = np.median(np.concatenate([a[0:6, :].reshape(-1, 3), a[:, 0:6].reshape(-1, 3)]), axis=0)
    near = (np.abs(a - bg).max(axis=2) <= 9)
    from collections import deque
    seen = np.zeros((H, W), bool)
    q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if near[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if near[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and not seen[ny, nx] and near[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    alpha = np.where(seen, 0, 255).astype(np.uint8)
    am = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    alpha = np.asarray(am).astype(float) / 255
    # clip the studio floor shadow: below y=1100 keep only the vial base (rounded bottom corners)
    ss = 4
    base = Image.new("L", (W * ss, H * ss), 0)
    ImageDraw.Draw(base).rounded_rectangle((384 * ss, 0, 871 * ss, 1204 * ss), radius=36 * ss, fill=255)
    base = np.asarray(base.resize((W, H), Image.LANCZOS)).astype(float) / 255
    base[:1100] = 1
    alpha = alpha * base
    # translucent clear glass on the shoulder (between collar and label) and below the label
    rgb = a.astype(float)
    light = rgb.min(axis=2)
    zone = np.zeros((H, W), bool)
    zone[318:486, 380:875] = True
    t = np.clip((light - 205) / 50, 0, 1)
    glass_a = 1 - 0.5 * t
    alpha = np.where(zone, np.minimum(alpha, glass_a), alpha)
    # un-premultiply against white so the glass keeps its tint where it becomes translucent
    with np.errstate(divide="ignore", invalid="ignore"):
        un = (rgb - (1 - alpha[..., None]) * 255) / np.maximum(alpha[..., None], 1e-3)
    rgb = np.where(zone[..., None], un, rgb).clip(0, 255)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def save(img, slug):
    img = img.crop(CROP)
    big = img.resize((640, round(640 * img.height / img.width)), Image.LANCZOS)
    sm = img.resize((320, round(320 * img.height / img.width)), Image.LANCZOS)
    big.save(os.path.join(OUT, f"{slug}.webp"), "WEBP", quality=88, method=6)
    sm.save(os.path.join(OUT, f"{slug}-sm.webp"), "WEBP", quality=86, method=6)
    return big.size


# slug, master, name (\n for two lines), pill text, liquid
VIALS = [
    ("zl-r3-10mg", BPC, "ZL-R3", "10 MG", False),
    ("zl-r3-20mg", BPC, "ZL-R3", "20 MG", False),
    ("zl-r3-30mg", BPC, "ZL-R3", "30 MG", False),
    ("zl-r3-60mg", BPC, "ZL-R3", "60 MG", False),
    ("zl-t2-10mg", BPC, "ZL-T2", "10 MG", False),
    ("zl-t2-20mg", BPC, "ZL-T2", "20 MG", False),
    ("zl-t2-30mg", BPC, "ZL-T2", "30 MG", False),
    ("zl-t2-60mg", BPC, "ZL-T2", "60 MG", False),
    ("zl-s1-10mg", BPC, "ZL-S1", "10 MG", False),
    ("cjc-ipa-10mg", BPC, "CJC-1295 No DAC\n+ Ipamorelin", "10 MG", False),
    ("glow-70mg", BPC, "GLOW", "70 MG", False),
    ("cjc-dac-10mg", BPC, "CJC-1295\nw/ DAC", "10 MG", False),
    ("bpc-157-10mg", BPC, None, None, False),
    ("tb-500-10mg", BPC, "TB-500", "10 MG", False),
    ("ghk-cu-50mg", GHK, None, None, False),
    ("ghk-cu-100mg", GHK, None, "100 MG", False),
    ("igf-1-lr3-1mg", BPC, "IGF-1 LR3", "1 MG", False),
    ("selank-10mg", BPC, "Selank", "10 MG", False),
    ("semax-10mg", BPC, "Semax", "10 MG", False),
    ("zl-tsm-10mg", BPC, "ZL-TSM", "10 MG", False),
    ("zl-tsm-20mg", BPC, "ZL-TSM", "20 MG", False),
    ("mots-c-10mg", BPC, "MOTS-C", "10 MG", False),
    ("mots-c-40mg", BPC, "MOTS-C", "40 MG", False),
    ("zythex-h2o-10ml", BPC, "Zythex H2O", "10 ML", True),
]

if __name__ == "__main__":
    only = set(sys.argv[2:])
    for slug, master, name, pill, liquid in VIALS:
        if only and slug not in only:
            continue
        im = Image.open(master).convert("RGB")
        if name:
            draw_name(im, name)
        if pill:
            draw_pill(im, pill)
        if liquid:
            clear_liquid(im)
        size = save(cut_out(im), slug)
        print(slug, size)
