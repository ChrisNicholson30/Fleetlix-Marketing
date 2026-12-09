"""Rebuild the Lix portrait with a true circular ring and clean edges.

The source has a slightly oval ring (about 18px wider than tall), an uneven ring
width and faint stray pixels outside it. This keeps the character exactly as
drawn and redraws only the ring, on the same canvas and centre:

  python3 clean-lix.py assets/lix-portrait.png assets/lix-portrait-clean.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
a = np.asarray(im).astype(np.float64)
H, W, _ = a.shape
rgb, A = a[..., :3], a[..., 3]
mx, mn = rgb.max(-1), rgb.min(-1)
sat = (mx - mn) / np.maximum(mx, 1)

CX, CY = 624.2, 626.3          # measured centre of the source ring
R_IN, R_OUT = 559.0, 596.0     # inside the source's narrowest inner edge, so nothing needs inventing
yy, xx = np.mgrid[0:H, 0:W]
rr = np.hypot(xx + 0.5 - CX, yy + 0.5 - CY)

def aa(edge):                  # 1 inside the radius, 0 outside, one pixel of anti-aliasing
    return np.clip(edge - rr + 0.5, 0, 1)

# 1. The ring's own colours, read from the unobstructed lower half and laid out left to right.
ring_px = (A > 250) & (sat > 0.25) & (mx > 200) & (yy > CY + 40) & (rr > 570) & (rr < 596)
u = (xx[ring_px] + 0.5 - (CX - 606)) / (2 * 606)
bins = np.clip((u * 96).astype(int), 0, 95)
lut = np.full((96, 3), np.nan)
for b in range(96):
    sel = bins == b
    if sel.sum() >= 12: lut[b] = np.median(rgb[ring_px][sel], axis=0)
idx = np.arange(96); good = ~np.isnan(lut[:, 0])
lut = np.stack([np.interp(idx, idx[good], lut[good, c]) for c in range(3)], 1)
k = np.exp(-0.5 * (np.arange(-6, 7) / 2.5) ** 2); k /= k.sum()   # smooth out sampling noise
lut = np.stack([np.convolve(np.pad(lut[:, c], 6, mode='edge'), k, mode='valid') for c in range(3)], 1)
un = np.clip((xx + 0.5 - (CX - R_OUT)) / (2 * R_OUT), 0, 1) * 95
ring_rgb = np.stack([np.interp(un, idx, lut[:, c]) for c in range(3)], -1)

# 2. Base: white disc, the original artwork inside it, then the new ring on top.
out_rgb = np.full((H, W, 3), 255.0)
inside = aa(R_IN + 1.0)
src_a = (A / 255.0) * inside
out_rgb = rgb * src_a[..., None] + out_rgb * (1 - src_a[..., None])
ring_a = aa(R_OUT) * (1 - aa(R_IN))
out_rgb = ring_rgb * ring_a[..., None] + out_rgb * (1 - ring_a[..., None])
out_a = aa(R_OUT)

# 3. The ear tips and tufts sit in front of the ring and beyond it. Lift them off
#    the source with a matte: every edge pixel is a blend of the character (F) and
#    whatever was behind it (B: old ring, white disc or nothing), both known nearby.
def box3(v):                    # 3x3 box sum
    p = np.pad(v, ((1, 1), (1, 1)) + ((0, 0),) * (v.ndim - 2))
    return sum(p[1 + dy:p.shape[0] - 1 + dy, 1 + dx:p.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1))

def erode(m, n=1):
    for _ in range(n): m = box3(m.astype(np.float64)) > 8.5
    return m

def bleed(values, known, steps):  # push known values outward into unknown pixels
    v = values * known[..., None]; w = known.astype(np.float64)
    for _ in range(steps):
        f, w2 = box3(v), box3(w)
        grow = (w == 0) & (w2 > 0)
        v[grow] = f[grow] / w2[grow][:, None]; w[grow] = 1
    return v, w > 0

zone = (rr > R_IN - 6) & (yy < CY - 120)
ring_like = (sat > 0.55) & (mx > 150)          # the old ring, and its blends with the character's edge
white_like = (mx > 212) & (sat < 0.22)         # the disc
char = (A > 110) & ~ring_like & ~white_like & (mx < 205) & zone   # the ring's pale mid-gradient is bright, never the character
mask = Image.fromarray((char * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))

def soften(m):                  # re-draw a hard mask with an anti-aliased outline (worked at 4x)
    big = m.resize((W * 4, H * 4), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3.0))
    big = big.point(lambda v: 255 if v > 127 else 0).filter(ImageFilter.GaussianBlur(1.3))
    return np.asarray(big.resize((W, H), Image.LANCZOS)).astype(np.float64) / 255.0

# Where the character was drawn over nothing, the source's own alpha is already a
# true edge: keep it. Where it was drawn over the old ring or disc, use the mask.
over_nothing = np.asarray(Image.fromarray(((A < 6) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 127
char_a = np.where(over_nothing, np.minimum(soften(mask.filter(ImageFilter.MaxFilter(5))), A / 255.0), soften(mask))
char_a *= np.clip((rr - (R_IN - 6)) / 4, 0, 1)                     # fade in where it meets the untouched interior

# Colour: the character's own, with edge pixels taking the colour just inside them (no light fringe).
core = char & (A > 200) & (box3((ring_like | white_like).astype(np.float64)) == 0)
fill, reached = bleed(rgb, core, 10)
char_rgb = np.where(core[..., None], rgb, np.where(reached[..., None], fill, rgb))

out_rgb = char_rgb * char_a[..., None] + out_rgb * (1 - char_a[..., None])
out_a = char_a + out_a * (1 - char_a)

out = np.dstack([np.clip(out_rgb, 0, 255), np.clip(out_a * 255, 0, 255)]).round().astype(np.uint8)
out[out[..., 3] == 0] = 0
Image.fromarray(out, 'RGBA').save(dst, optimize=True)
print('wrote', dst, out.shape)
