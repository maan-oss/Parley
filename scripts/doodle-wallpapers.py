# Draws the doodle wallpapers' tiles (public/wallpapers/doodles) from the drawn sheets in design/doodles: <set>.png, twenty doodles to
# a sheet, five across and four down, black line on white, made for Parley with Gemini on 24 December 2026. Each drawing is cut out, its
# line brought to one weight across the sheets, and thrown together at every size: a few large, more middling, many small, each fitted
# into the room the ones before it left, turned any way, no two alike side by side, with sparks in the last gaps. By day a tile is a thin
# light with dark lines, at night a deep shade with the doodles let out of it, so the set's colours, which are CSS under it
# (lib/look.ts, DOODLE_WALLPAPERS), come through strongly in both. Each set gets a full tile and a small
# one, fewer and bolder, for the theme sheet. Then run scripts/app-doodles.mjs for the Android app's pictures.
# Run: python3 scripts/doodle-wallpapers.py   (pip: opencv-python, numpy, pillow)
import math, os, random
import cv2, numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC, OUT = os.path.join(ROOT, "design", "doodles"), os.path.join(ROOT, "public", "wallpapers", "doodles")
SETS = ["travel", "food", "music", "space", "nature", "pets", "love", "games", "sport", "school", "tech", "weather", "party", "sea", "cosy", "city"]
DPR = 3
# What lies over the colours between the lines (its tone and how much of it), and what the lines are.
DAY, NIGHT = ((255, 0.26), (20, 0.30)), ((0, 0.73), (0, 0.06))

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

def tile(shapes, seed, size, tiers, line):
    """A square that repeats: `size` CSS pixels; `tiers` (how many, from how large, to how large), the largest first; lines about `line` wide."""
    rnd = random.Random(seed); T = size * DPR; Q = 3; S = T // Q
    sheet = np.zeros((T, T), np.float32)
    taken = np.zeros((S, S), np.uint8)
    placed = []
    def turned(mask, across, turn):
        small = cv2.resize(mask, None, fx=across * 2 / 400, fy=across * 2 / 400, interpolation=cv2.INTER_AREA)
        side = small.shape[0]; reach = int(across * 0.75) + 2; box = 2 * reach
        m = cv2.getRotationMatrix2D((side / 2, side / 2), turn, 0.5); m[0, 2] += reach - side / 2; m[1, 2] += reach - side / 2
        return cv2.warpAffine(small, m, (box, box), flags=cv2.INTER_LINEAR)
    def fits(got, gap, tries):
        """The middle of a free place for it, looked for at random; its own outline, filled in, keeps `gap` from every other."""
        low = cv2.resize(got, (got.shape[1] // Q, got.shape[0] // Q), interpolation=cv2.INTER_AREA)
        body = np.zeros_like(low); outer, _ = cv2.findContours((low > 40).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(body, outer, -1, 1, -1)
        wide = cv2.dilate(np.pad(body, gap), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * gap + 1, 2 * gap + 1)))
        h, w = wide.shape
        for _ in range(tries):
            x, y = rnd.randrange(S), rnd.randrange(S)
            at = np.ix_((np.arange(h) + y - h // 2) % S, (np.arange(w) + x - w // 2) % S)
            if not (taken[at] & wide).any(): return x * Q, y * Q, np.pad(body, gap)
        return None
    def put(got, x, y, body):
        box = got.shape[0]; h, w = body.shape
        at = np.ix_((np.arange(box) + y - box // 2) % T, (np.arange(box) + x - box // 2) % T)
        sheet[at] = np.maximum(sheet[at], got.astype(np.float32) / 255)
        low = np.ix_((np.arange(h) + y // Q - h // 2) % S, (np.arange(w) + x // Q - w // 2) % S)
        taken[low] |= body
    order = []
    for count, big, small in tiers:
        for _ in range(count):
            if not order: order = rnd.sample(range(len(shapes)), len(shapes))
            across = small + (big - small) * rnd.random()
            for v in order[:6]:
                mask, weight = shapes[v]
                # A large one is drawn with a slightly heavier line than a small one, never as much heavier as it is larger.
                want = line * (across / 48) ** 0.35
                got = turned(bolder(mask, weight, want * 400 / across), across * DPR, (rnd.random() - 0.5) * 70)
                place = fits(got, 3, 260)
                if not place: continue
                x, y, body = place
                # Not beside another of itself.
                if any(o == v and math.hypot(min(abs(x - a), T - abs(x - a)), min(abs(y - b), T - abs(y - b))) < T * 0.3 for a, b, o in placed): continue
                put(got, x, y, body); placed.append((x, y, v)); order.remove(v); break
    for _ in range(90):
        kind = rnd.randrange(3); spark = np.zeros((400, 400), np.uint8); wide = int(line * 400 / 9)
        if kind == 0: cv2.circle(spark, (200, 200), 90, 255, wide // 2 + 20, cv2.LINE_AA)
        elif kind == 1: cv2.circle(spark, (200, 200), 95, 255, -1, cv2.LINE_AA)
        else: cv2.fillPoly(spark, [np.array([[200 + math.cos(a * math.pi / 4) * (190 if a % 2 == 0 else 62), 200 + math.sin(a * math.pi / 4) * (190 if a % 2 == 0 else 62)] for a in range(8)], np.int32)], 255, cv2.LINE_AA)
        got = turned(spark, (rnd.uniform(6, 13) if kind == 2 else rnd.uniform(4, 8.5)) * DPR, rnd.random() * 40)
        place = fits(got, 4, 60)
        if place: put(got, *place)
    return np.clip(sheet, 0, 1)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
for i, name in enumerate(SETS):
    shapes = cut(os.path.join(SRC, f"{name}.png"))
    for mark, args in (("", (420, ((4, 118, 92), (8, 76, 58), (16, 52, 38), (34, 34, 22)), 1.6)), ("-small", (176, ((2, 66, 54), (4, 42, 34), (10, 28, 20)), 1.5))):
        lines = tile(shapes, 11 + i * 977, *args)
        for night, ((tone, cover), (ink, much)) in (("", DAY), ("-night", NIGHT)):
            alpha = ((cover + (much - cover) * lines) * 255).round().astype(np.uint8)
            alpha = (alpha // 6) * 6
            grey = (tone + (ink - tone) * np.clip(lines * 1.6, 0, 1)).round().astype(np.uint8)
            Image.fromarray(np.dstack([grey] * 3 + [alpha])).save(os.path.join(OUT, f"{name}{mark}{night}.webp"), quality=30, alpha_quality=60, method=6)
    print(name, len(shapes), os.path.getsize(os.path.join(OUT, f"{name}.webp")) // 1024, "KB", flush=True)
