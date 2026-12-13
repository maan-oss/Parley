# Cut a 3x2 sticker sheet into six stickers, each placed on a 1024 px working canvas at one shared scale, sitting on one line.
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

W = 1024          # working canvas (2x the 512 big frame)
FOOT = 0.90       # where the bottom of each sticker sits, as a share of the canvas
HEIGHT = 0.74     # the sheet's median sticker height, as a share of the canvas

COUNT = 6
def cut(path):
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    alpha = a[:, :, 3] > 24
    want = int(sys.argv[-1]) if False else 6
    # stickers whose borders touch are split by eroding first, then every pixel goes to the nearest sticker
    for it in (0, 4, 8, 12, 16):
        core = ndimage.binary_erosion(alpha, iterations=it) if it else ndimage.binary_closing(alpha, iterations=3)
        lab, n = ndimage.label(core)
        sizes = ndimage.sum(core, lab, range(1, n + 1))
        big = [k + 1 for k in np.argsort(sizes)[::-1] if sizes[k] > 20000]
        if len(big) >= COUNT: break
    keep = big[:COUNT]
    seeds = np.where(np.isin(lab, keep), lab, 0)
    _, (iy, ix) = ndimage.distance_transform_edt(seeds == 0, return_indices=True)
    owner = np.where(alpha, seeds[iy, ix], 0)
    cells = []
    for k in keep:
        ys, xs = np.where(owner == k)
        sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        mask = owner[sl] == k
        crop = a[sl].copy()
        crop[:, :, 3] = np.where(mask, crop[:, :, 3], 0)
        cells.append((int(cy // (a.shape[0] / 2)), int(cx // (a.shape[1] / 3)), crop))
    cells.sort(key=lambda c: (c[0], c[1]))
    crops = [c[2] for c in cells]
    med = float(np.median([c.shape[0] for c in crops]))
    s = HEIGHT * W / med
    out = []
    for c in crops:
        h, w = c.shape[:2]
        im = Image.fromarray(c).resize((round(w * s), round(h * s)), Image.LANCZOS)
        can = Image.new("RGBA", (W, W), (0, 0, 0, 0))
        can.alpha_composite(im, (round((W - im.width) / 2), round(FOOT * W - im.height)))
        out.append(can)
    return out

if __name__ == "__main__":
    src, name = sys.argv[1], sys.argv[2]
    ids = sys.argv[3:]
    COUNT = len(ids)
    for i, can in enumerate(cut(src)):
        can.save(f"base/{name}-{ids[i]}.png")
        # a view with a 64 px grid for reading anchor points
        v = Image.new("RGBA", can.size, (70, 74, 84, 255)); v.alpha_composite(can)
        d = ImageDraw.Draw(v)
        for g in range(0, W, 64):
            col = (255, 255, 0, 120) if g % 256 == 0 else (255, 255, 255, 50)
            d.line([(g, 0), (g, W)], fill=col, width=1); d.line([(0, g), (W, g)], fill=col, width=1)
            d.text((g + 2, 2), str(g), fill=(255, 255, 0, 255)); d.text((2, g + 2), str(g), fill=(255, 255, 0, 255))
        v.convert("RGB").resize((512, 512)).save(f"view/{name}-{ids[i]}.png")
