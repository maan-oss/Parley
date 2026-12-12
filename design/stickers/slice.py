#!/usr/bin/env python3
"""Cuts one drawn sticker sheet into Parley's sticker files.

A sheet is a grid of frames on a transparent ground (drawn with ChatGPT's image model, 1536 x 1024):
  rows  each row is one sticker and its columns are that sticker's frames (Plus: 2 stickers x 3 frames)
  cols  each column is one sticker and its rows are its frames (the free packs: 3 stickers x 2 frames)
  grid  the whole sheet is one sticker, its six frames in reading order (Plus: one sticker a sheet, 6 frames)

For every sticker it writes
  <out>/<id>.webp        the frames side by side, SIDE px each: the sprite the app steps through
  <out>/still/<id>.webp  the first frame, STILL px: the panel, previews, reduced motion

The frames of one sticker are lined up on the character, not on the grid: on the bottom of its body (the default,
what a sitting character wants), on the cell (":cell"), or on the middle of the character with each frame brought to
the first one's size (":fit", for one that floats and was drawn smaller in a frame). All of a sticker's frames share one
square, so nothing shifts as they swap.

usage: slice.py SHEET rows|cols|grid OUT id[:cell|:fit|:bob] ...   (an id of "-" skips that sticker; PREVIEW=dir writes PNGs too;
SIDE and STILL set the sizes, 384 and 256 unless given)
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

SIDE = int(os.environ.get("SIDE", 384))
STILL = int(os.environ.get("STILL", 256))
MARGIN = 0.03


def load(path):
    a = np.array(Image.open(path).convert("RGBA"))
    al = a[..., 3].astype(np.int32)
    # The model leaves its solid parts at about 253 and a faint haze of 1 to 4 over the ground: make the one solid and
    # the other clear.
    al = np.where(al >= 236, 255, al)
    al = np.where(al <= 8, 0, al)
    a[..., 3] = al.astype(np.uint8)
    return a


def cells(a, rows, cols):
    """The pixels of each grid cell's drawing: every separate shape goes to the cell its middle is in."""
    h, w = a.shape[:2]
    # The shapes are found on what is solid: some sheets come with a soft haze round each drawing (alpha well under the
    # drawing's own), which would join one frame to the next.
    solid = a[..., 3] > 200
    lab, n = ndimage.label(solid, structure=np.ones((3, 3)))
    out = {}
    if n == 0:
        return out
    # Two frames drawn so close that their white edges touch make one shape: it is cut apart along the grid, each part
    # going to the cell it lies in.
    ry = np.minimum((np.arange(h) / (h / rows)).astype(int), rows - 1)
    rx = np.minimum((np.arange(w) / (w / cols)).astype(int), cols - 1)
    cell_of = ry[:, None] * cols + rx[None, :]
    for i in range(1, n + 1):
        sel = lab == i
        total = int(sel.sum())
        if total < 2000:
            continue
        counts = np.bincount(cell_of[sel], minlength=rows * cols)
        big = [c for c in range(rows * cols) if counts[c] > total * 0.12]
        if len(big) < 2:
            continue
        for c in big[1:]:
            n += 1
            lab[sel & (cell_of == c)] = n
    idx = np.arange(1, n + 1)
    area = ndimage.sum(solid, lab, idx)
    cy, cx = np.array(ndimage.center_of_mass(solid, lab, idx)).T
    for i, ar, y, x in zip(idx, area, cy, cx):
        if ar < 80:
            continue
        key = (min(int(y / (h / rows)), rows - 1), min(int(x / (w / cols)), cols - 1))
        out.setdefault(key, []).append((int(ar), i))
    masks = {}
    for key, parts in out.items():
        parts.sort(reverse=True)
        m = np.isin(lab, [i for _, i in parts])
        # Take the soft edge too: two pixels round the solid shape, wherever there is any alpha.
        m = ndimage.binary_dilation(m, iterations=3) & (a[..., 3] > 0)
        main = lab == parts[0][1]
        masks[key] = (m, main)
    return masks


def anchor(main, mode, key, rows, cols, shape):
    h, w = shape
    if mode == "cell":
        r, c = key
        return ((c + 0.5) * w / cols, (r + 0.5) * h / rows)
    if mode == "bob":
        # Lined up across on the body, but kept as high or low in its cell as it was drawn: a sticker that bobs.
        r, c = key
        ys, xs = np.nonzero(main)
        return (float(np.median(xs)), (r + 0.5) * h / rows)
    ys, xs = np.nonzero(main)
    y0, y1 = ys.min(), ys.max()
    low = ys > y1 - (y1 - y0) * 0.3
    return (xs[low].mean(), float(y1))


def sticker(a, frames, mode, rows, cols):
    h, w = a.shape[:2]
    pts = []
    # "fit": a frame drawn smaller or bigger than the first is brought to its size (by the area of the main shape), and
    # the frames are lined up on the middle of that shape.
    k0 = None
    for key, (m, main) in frames:
        k = 1.0
        if mode == "fit":
            ar = float(main.sum())
            k0 = k0 or ar
            k = (k0 / ar) ** 0.5
            ys, xs = np.nonzero(main)
            ax, ay = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
        else:
            ax, ay = anchor(main, mode, key, rows, cols, (h, w))
        ys, xs = np.nonzero(m)
        pts.append((key, m, ax, ay, (xs.min() - ax) * k, (ys.min() - ay) * k, (xs.max() + 1 - ax) * k, (ys.max() + 1 - ay) * k, k))
    L = min(p[4] for p in pts)
    T = min(p[5] for p in pts)
    R = max(p[6] for p in pts)
    B = max(p[7] for p in pts)
    side = max(R - L, B - T) * (1 + 2 * MARGIN)
    cx, cy = (L + R) / 2, (B + T) / 2
    out = []
    for key, m, ax, ay, *_, k in pts:
        x0 = ax + (cx - side / 2) / k
        y0 = ay + (cy - side / 2) / k
        layer = a.copy()
        layer[..., 3] = np.where(m, layer[..., 3], 0)
        img = Image.fromarray(layer, "RGBA")
        # Crop with the room the square needs, even past the sheet's edge.
        big = Image.new("RGBA", (w * 3, h * 3), (0, 0, 0, 0))
        big.paste(img, (w, h))
        box = (x0 + w, y0 + h, x0 + w + side / k, y0 + h + side / k)
        out.append(big.resize((SIDE, SIDE), Image.Resampling.LANCZOS, box=box))
    return out


def main():
    sheet, layout, outdir, *ids = sys.argv[1:]
    a = load(sheet)
    rows, cols = 2, 3
    found = cells(a, rows, cols)
    os.makedirs(os.path.join(outdir, "still"), exist_ok=True)
    # PREVIEW=<dir> also writes each sprite as a PNG there, to look at.
    preview = os.environ.get("PREVIEW")
    if preview:
        os.makedirs(preview, exist_ok=True)
    n_stickers = 1 if layout == "grid" else rows if layout == "rows" else cols
    for s in range(n_stickers):
        if s >= len(ids) or ids[s] == "-":
            continue
        sid, _, mode = ids[s].partition(":")
        if layout == "grid":
            keys = [(r, c) for r in range(rows) for c in range(cols)]
        else:
            keys = [(s, f) for f in range(cols)] if layout == "rows" else [(f, s) for f in range(rows)]
        frames = [(k, found[k]) for k in keys if k in found]
        if len(frames) != len(keys):
            print(f"{sid}: only {len(frames)} of {len(keys)} frames found", file=sys.stderr)
        imgs = sticker(a, frames, mode or "base", rows, cols)
        strip = Image.new("RGBA", (SIDE * len(imgs), SIDE), (0, 0, 0, 0))
        for i, im in enumerate(imgs):
            strip.paste(im, (i * SIDE, 0))
        if preview:
            strip.save(os.path.join(preview, f"{sid}.png"))
        strip.save(os.path.join(outdir, f"{sid}.webp"), quality=84, alpha_quality=90, method=6)
        imgs[0].resize((STILL, STILL), Image.Resampling.LANCZOS).save(os.path.join(outdir, "still", f"{sid}.webp"), quality=84, alpha_quality=90, method=6)
        print(sid, len(imgs), os.path.getsize(os.path.join(outdir, f"{sid}.webp")) // 1024, "KB", os.path.getsize(os.path.join(outdir, "still", f"{sid}.webp")) // 1024, "KB")


if __name__ == "__main__":
    main()
