#!/usr/bin/env python3
"""The stationery of cards and gifts (lib/letter-art.ts), cut from photographs into the few parts that move: public/letters.

python3 scripts/letter-art.py <folder of the source pictures>

A paper part is a map of light and nothing else: mid grey is the paper's own colour, lighter and darker are its grain, folds and edges
(letter-paint.ts lays a colour through it). Stamps come cut, with their holes and their shadow; the card with its gilt edge.
"""
import sys, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), "../public/letters")
W, H = 1400, 966
w, h = 1050, 724
os.makedirs(OUT, exist_ok=True)
def blur(x, r): return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
P = lambda x, y: ((x - 70) * W / 1397, (y - 108) * H / 786)
src = np.asarray(Image.open(f"{S}/env.png").convert("L").crop((70, 108, 1467, 894)).resize((W, H), Image.LANCZOS)).astype(np.float32)
def shape(poly, soft=0.8):
    m = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in poly], fill=255)
    return np.asarray(m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))).astype(np.float32) / 255
def strokes(lines, width, soft):
    m = Image.new("L", (W, H)); d = ImageDraw.Draw(m)
    for l in lines: d.line(l, fill=255, width=width, joint="curve")
    return np.asarray(m.filter(ImageFilter.GaussianBlur(soft))).astype(np.float32) / 255
tip = [P(x, y) for x, y in [(812, 690), (795, 703), (780, 708), (768, 709), (755, 708), (741, 703), (724, 690)]]
FLAP = [P(66, 104), P(1471, 104), P(1438, 190), P(1428, 200)] + tip + [P(108, 200), P(98, 190)]
SEAMS = [(P(70, 894), P(100, 797), P(400, 430)), (P(1466, 894), P(1440, 797), P(1135, 430))]
flap = shape(FLAP)
# Clean paper: the photograph's own fibre, with its folds taken out and healed from beside them.
hp = src - blur(src, 12)
fold = np.clip(strokes([FLAP + FLAP[:1]], 64, 9) * 1.8 + strokes(SEAMS, 30, 9) * 1.8, 0, 1)
fold[:26] = fold[-26:] = 1; fold[:, :26] = fold[:, -26:] = 1
def tiled(a, dy, dx):  # laid by mirrored turns, so no seam shows
    t = np.concatenate([a, a[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0)
    return np.tile(t, (H // t.shape[0] + 2, W // t.shape[1] + 2))[dy:dy + H, dx:dx + W]
fibre = hp * (1 - fold) + tiled(hp[40:330, 420:980], 71, 233) * fold
yy, xx = np.mgrid[0:H, 0:W]
fall = 5.5 - 9 * xx / W - 9 * yy / H
rim = np.minimum.reduce([xx, yy, W - 1 - xx, H - 1 - yy]).astype(np.float32)
base = 128 + fibre * 1.55 + fall - 15 * np.exp(-rim / 2.2)
base[:3] += 20
def save(light, alpha, name, q=80, size=(w, h)):
    l = Image.fromarray(np.clip(light, 0, 255).astype(np.uint8)).resize(size, Image.LANCZOS)
    if alpha is None: l.convert("RGB").save(f"{OUT}/{name}.webp", quality=q, method=6)
    else: Image.merge("RGBA", [l, l, l, Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)).resize(size, Image.LANCZOS)]).save(f"{OUT}/{name}.webp", quality=q, alpha_quality=90, method=6)
save(base, None, "front", 74)
throat = [(0, 0), (W / 2 - 60, H * .635), (W / 2 - 30, H * .655), (W / 2, H * .66), (W / 2 + 30, H * .655), (W / 2 + 60, H * .635), (W, 0), (W, H), (0, H)]
t = shape(throat)
pocket = base + strokes(SEAMS, 3, 1) * 26 - np.roll(strokes(SEAMS, 3, 5), 4, 0) * 34 + np.clip(t - np.roll(t, 3, 0), 0, 1) * 34
save(pocket, t, "pocket", 74)
f = src - np.median(src[flap > .9]); f = 128 + 5 + np.where(f > 0, f * 1.25, f * 1.45)
save(f, flap, "flap", 74)
save((base + 4)[::-1], flap[::-1], "back", 70)
# What the flap throws on the paper under it, and the envelope on the desk.
sh = np.clip(np.roll(blur(flap * 255, 9), 9, 0) / 255 * .62 + np.roll(blur(flap * 255, 3), 3, 0) / 255 * .3, 0, 1) * (1 - flap * .0)
Image.merge("LA", [Image.new("L", (350, 241), 0), Image.fromarray((np.clip(sh, 0, 1) * 255).astype(np.uint8)).resize((350, 241))]).convert("RGBA").save(f"{OUT}/shade.webp", quality=70)
m = Image.new("L", (460, 380)); d = ImageDraw.Draw(m); d.rectangle((60, 40, 400, 275), fill=255)
a = sum(np.roll(np.roll(np.asarray(m.filter(ImageFilter.GaussianBlur(r))).astype(np.float32), dy, 0), dx, 1) * k for r, dx, dy, k in [(2, 1, 2, .3), (7, 4, 9, .26), (22, 9, 24, .3)])
Image.merge("RGBA", [Image.new("L", (460, 380), v) for v in (40, 28, 16)] + [Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))]).save(f"{OUT}/shadow.webp", quality=70)
# Liners: one square, wide as an envelope and mirrored where it is short.
for n in ["marble", "nonpareil", "peonies", "heavens", "block", "gold"]:
    Image.open(f"{S}/{n}.png").convert("RGB").resize((620, 620), Image.LANCZOS).save(f"{OUT}/in-{n}.webp", quality=52, method=6)
# Wax: its light as a map, with its shine.
g = np.asarray(Image.open(f"{S}/wax.png").convert("L")).astype(np.float32); on = g > 38
al = np.asarray(Image.fromarray(on.astype(np.uint8) * 255).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
ys, xs = np.where(al > .5); box = (xs.min() - 4, ys.min() - 4, xs.max() + 4, ys.max() + 4)
l = 128 + (g - 150) * .8; l = l + np.clip(g - 176, 0, 80) * 1.15
Image.merge("RGBA", [Image.fromarray(np.clip(l, 0, 255).astype(np.uint8))] * 3 + [Image.fromarray((np.clip(al * 1.5 - .5, 0, 1) * 255).astype(np.uint8))]).crop(box).resize((420, 420), Image.LANCZOS).save(f"{OUT}/wax.webp", quality=84, method=6)
# Stamps: found by their ink, on their own paper, with a perforated edge.
names = {"stamps": ["swallow", "peony", "ship", "moon"], "stamps2": ["rings", "toast", "cake", "cottage"], "stamps3": ["cat", "lantern", "lotus", "crane"], "stamps4": ["pram", "owl", "tree", "balloon"]}
N = 300; pad = 14; n = 11; step = (N - 2 * pad) / n
edge = Image.new("L", (N * 4, N * 4)); d = ImageDraw.Draw(edge); d.rectangle([pad * 4, pad * 4, (N - pad) * 4, (N - pad) * 4], fill=255)
for i in range(n + 1):
    for x, y in [(pad + i * step, pad), (pad + i * step, N - pad), (pad, pad + i * step), (N - pad, pad + i * step)]: r = step * .31; d.ellipse([(x - r) * 4, (y - r) * 4, (x + r) * 4, (y + r) * 4], fill=0)
edge = edge.resize((N, N), Image.LANCZOS)
for sheet, four in names.items():
    im = Image.open(f"{S}/{sheet}.png").convert("RGB"); a = np.asarray(im).astype(int); ink = a.sum(2) < 600
    for i, name in enumerate(four):
        ox, oy = i % 2 * 512, i // 2 * 512; q = ink[oy:oy + 512, ox:ox + 512]
        def run(v):  # the longest stretch of ink: a neighbour's edge isn't part of it
            on = np.where(v > .06)[0]; parts = np.split(on, np.where(np.diff(on) > 9)[0] + 1); return max(parts, key=len)
        ys = run(q.mean(1)); xs = run(q[ys[0]:ys[-1]].mean(0))
        pic = im.crop((ox + xs[0] - 3, oy + ys[0] - 3, ox + xs[-1] + 4, oy + ys[-1] + 4)); inner = N - 2 * pad - 30
        face = Image.new("RGB", (N, N), (246, 239, 223)); face.paste(pic.resize((inner, inner), Image.LANCZOS), (pad + 15, pad + 15))
        s = np.asarray(edge.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) * .5; s2 = np.asarray(edge.filter(ImageFilter.GaussianBlur(5))).astype(np.float32) * .3
        dark = np.clip(np.roll(s, 2, 0) + np.roll(np.roll(s2, 5, 0), 2, 1), 0, 255).astype(np.uint8)
        o = Image.merge("RGBA", [Image.new("L", (N, N), v) for v in (30, 20, 10)] + [Image.fromarray(dark)]); o.alpha_composite(Image.merge("RGBA", [*face.split(), edge]))
        o.save(f"{OUT}/st-{name}.webp", quality=80, method=6)
# The card: warm white cotton with a gilt edge.
C = (800, 1120); c = Image.fromarray(np.clip(fibre * 1.1 + 128, 0, 255).astype(np.uint8)).rotate(90, expand=True).resize((966, 1400)).crop((80, 120, 80 + C[0], 120 + C[1]))
c = (np.asarray(c).astype(np.float32) - 128) * .8; yy, xx = np.mgrid[0:C[1], 0:C[0]]
rgb = np.stack([np.clip(v + c - (xx / C[0] + yy / C[1]) * 4, 0, 255) for v in (253, 248, 238)], 2)
e = np.minimum.reduce([xx, yy, C[0] - 1 - xx, C[1] - 1 - yy]); k = (xx + yy) / (C[0] + C[1])
stops = [(0, (158, 116, 52)), (.2, (240, 219, 164)), (.42, (176, 132, 60)), (.62, (246, 230, 184)), (.8, (184, 140, 66)), (1, (150, 110, 48))]
gilt = np.stack([np.interp(k, [s[0] for s in stops], [s[1][j] for s in stops]) for j in range(3)], 2)
rgb[e < 7] = gilt[e < 7]; inn = (e >= 7) & (e < 10); rgb[inn] *= .93
Image.fromarray(rgb.astype(np.uint8)).save(f"{OUT}/card.webp", quality=74, method=6)
Image.open(f"{S}/desk.png").convert("RGB").resize((900, 1350), Image.LANCZOS).save(f"{OUT}/desk.webp", quality=66, method=6)
# Cash, for a gift written in by hand (gift-book.tsx): a bundle of notes of no country, cut from white, on its own small shadow.
im = Image.open(f"{S}/cash.png").convert("RGB"); a = np.asarray(im).astype(int); on = a.min(2) < 236
ys = np.where(on.mean(1) > .3)[0]; xs = np.where(on.mean(0) > .15)[0]; im = im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)); N = (330, round(330 * im.height / im.width)); im = im.resize(N, Image.LANCZOS)
q = 12; m = Image.new("L", (N[0] * 4, N[1] * 4)); ImageDraw.Draw(m).rounded_rectangle((3, 3, N[0] * 4 - 4, N[1] * 4 - 4), 14, fill=255); m = m.resize(N, Image.LANCZOS)
full = Image.new("L", (N[0] + 2 * q, N[1] + 2 * q)); full.paste(m, (q, q)); s = np.asarray(full.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) * .45
o = Image.merge("RGBA", [Image.new("L", full.size, v) for v in (20, 12, 6)] + [Image.fromarray(np.roll(np.roll(s, 4, 0), 1, 1).astype(np.uint8))]); top = Image.new("RGBA", full.size); top.paste(im, (q, q)); top.putalpha(full); o.alpha_composite(top); o.save(f"{OUT}/cash.webp", quality=80, method=6); print("cash", o.size)
