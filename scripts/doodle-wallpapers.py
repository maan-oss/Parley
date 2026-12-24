# Draws the doodle wallpapers' tiles (public/wallpapers/doodles) from the drawn sheets in design/doodles: <set>.png, twenty doodles to
# a sheet, five across and four down, black line on white, made for Parley with Gemini on 24 December 2026. Each drawing is cut out, its
# line brought to one weight across the sheets, and set on a staggered grid, turned a little, no two alike side by side, with small
# sparks between. A tile is the page's own light (white by day, black at night) with the doodles let out of it, so the set's colours,
# which are CSS under it (lib/look.ts, DOODLE_WALLPAPERS), show through the lines in both themes. Each set gets a full tile and a small
# one, fewer and bolder, for the theme sheet. Then run scripts/app-doodles.mjs for the Android app's pictures.
# Run: python3 scripts/doodle-wallpapers.py   (pip: opencv-python, numpy, pillow)
import math, os, random
import cv2, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC, OUT = os.path.join(ROOT, "design", "doodles"), os.path.join(ROOT, "public", "wallpapers", "doodles")
SETS = ["travel", "food", "music", "space", "nature", "pets", "love", "games", "sport", "school", "tech", "weather", "party", "sea", "cosy", "city"]
DPR = 3
# How much of the page's light lies over the colours, and how much of it is left on the lines.
DAY, NIGHT = (255, 0.74, 0.3), (0, 0.9, 0.16)

def cut(path):
    """The sheet's drawings, each a square mask 400 across, with the weight of its line."""
    g = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
    ink = (g < 150).astype(np.uint8)
    n, lab, st, cen = cv2.connectedComponentsWithStats(ink, connectivity=8)
    def edges(sums, k):
        size = len(sums); es = [0]
        for i in range(1, k):
            mid = size * i // k; lo, hi = mid - size // (k * 3), mid + size // (k * 3)
            low = np.flatnonzero(sums[lo:hi] == sums[lo:hi].min()); es.append(lo + int(low[len(low) // 2]))
        return es + [size]
    xs, ys = edges(ink.sum(0).astype(int), 5), edges(ink.sum(1).astype(int), 4)
    found = []
    for r in range(4):
        for c in range(5):
            keep = [i for i in range(1, n) if st[i][4] >= 6 and xs[c] <= cen[i][0] < xs[c + 1] and ys[r] <= cen[i][1] < ys[r + 1]]
            if not keep: continue
            m = np.isin(lab, keep)
            near = cv2.dilate(m.astype(np.uint8), np.ones((5, 5))) > 0
            yy, xx = np.nonzero(m); x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1
            part = np.where(near, 255 - g, 0).astype(np.uint8)[max(0, y0 - 3):y1 + 3, max(0, x0 - 3):x1 + 3]
            h, w = part.shape; s = 380 / max(h, w)
            big = cv2.resize(part, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
            box = np.zeros((400, 400), np.uint8); H, W = big.shape; oy, ox = (400 - H) // 2, (400 - W) // 2
            box[oy:oy + H, ox:ox + W] = big
            solid = (cv2.GaussianBlur(box, (0, 0), 1.6) > 105).astype(np.uint8)
            d = cv2.distanceTransform(solid, cv2.DIST_L2, 5); spine = d[(d > 0.9) & (d >= cv2.dilate(d, np.ones((3, 3))) - 1e-3)]
            found.append((solid * 255, 2 * float(np.median(spine))))
    return found

def bolder(mask, weight, want):
    k = int(round((want - weight) / 2))
    return cv2.dilate(mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1))) if k > 0 else mask

def tile(shapes, seed, size, grid, glyph, line):
    """A square that repeats: `size` CSS pixels, `grid` doodles a side, each about `glyph` across, its line `line` pixels wide."""
    rnd = random.Random(seed); T = size * DPR; cell = T / grid
    sheet = np.zeros((T, T), np.float32)
    def put(mask, x, y, across, turn):
        small = cv2.resize(mask, None, fx=across * 2 / 400, fy=across * 2 / 400, interpolation=cv2.INTER_AREA)
        side = small.shape[0]; reach = int(across * 0.75) + 2; box = 2 * reach
        m = cv2.getRotationMatrix2D((side / 2, side / 2), turn, 0.5); m[0, 2] += reach - side / 2; m[1, 2] += reach - side / 2
        got = cv2.warpAffine(small, m, (box, box), flags=cv2.INTER_LINEAR).astype(np.float32) / 255
        ys, xs = (np.arange(box) + int(y) - reach) % T, (np.arange(box) + int(x) - reach) % T
        at = np.ix_(ys, xs); sheet[at] = np.maximum(sheet[at], got)
    faces = [bolder(m, w, line * 400 / glyph) for m, w in shapes]
    order, rows = [], []
    for row in range(grid):
        line_up = []
        for col in range(grid):
            if len(order) == 0: order = rnd.sample(range(len(faces)), len(faces))
            near = set(line_up[-2:]) | ({v for r in rows[-2:] for k, v in enumerate(r) if min(abs(k - col), grid - abs(k - col)) <= 1})
            if row >= grid - 2: near |= {v for r in rows[:2 - (grid - 1 - row)] for v in r}
            pick = next((v for v in order if v not in near), order[0]); order.remove(pick); line_up.append(pick)
        rows.append(line_up)
    for row in range(grid):
        for col in range(grid):
            x = (col + 0.5 + (0.5 if row % 2 else 0)) * cell + (rnd.random() - 0.5) * cell * 0.1
            y = (row + 0.5) * cell + (rnd.random() - 0.5) * cell * 0.1
            put(faces[rows[row][col]], x, y, glyph * DPR * (0.94 + rnd.random() * 0.12), (rnd.random() - 0.5) * 34)
            if rnd.random() < 0.85:
                kind, sx, sy = rnd.randrange(3), x + cell * 0.5, y + cell * 0.5 * rnd.choice((-1, 1)) * 0.98
                spark = np.zeros((400, 400), np.uint8); wide = int(line * 400 / 9)
                if kind == 0: cv2.circle(spark, (200, 200), 90, 255, wide // 2 + 20, cv2.LINE_AA)
                elif kind == 1: cv2.circle(spark, (200, 200), 95, 255, -1, cv2.LINE_AA)
                else: cv2.fillPoly(spark, [np.array([[200 + math.cos(a * math.pi / 4) * (190 if a % 2 == 0 else 62), 200 + math.sin(a * math.pi / 4) * (190 if a % 2 == 0 else 62)] for a in range(8)], np.int32)], 255, cv2.LINE_AA)
                put(spark, sx, sy, (8.5 if kind == 2 else 6) * DPR * glyph / 47, rnd.random() * 40)
    return np.clip(sheet, 0, 1)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
for i, name in enumerate(SETS):
    shapes = cut(os.path.join(SRC, f"{name}.png"))
    for mark, args in (("", (384, 6, 49, 1.55)), ("-small", (176, 4, 36, 1.7))):
        lines = tile(shapes, 11 + i * 977, *args)
        for night, (tone, cover, left) in (("", DAY), ("-night", NIGHT)):
            alpha = (cover * (1 - lines * (1 - left)) * 255).round().astype(np.uint8)
            alpha = (alpha // 12) * 12
            Image.fromarray(np.dstack([np.full_like(alpha, tone)] * 3 + [alpha])).save(os.path.join(OUT, f"{name}{mark}{night}.webp"), quality=10, alpha_quality=45, method=6)
    print(name, len(shapes), os.path.getsize(os.path.join(OUT, f"{name}.webp")) // 1024, "KB", flush=True)
