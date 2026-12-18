# Cuts each painted pose of Parley AI's bird into layers that move (crest, head, scarf tail, the wing that holds or taps, the
# letter's sparkle) over a body whose hidden parts are painted in, and writes where each pivots and where its eyes are.
#
# Usage: python3 scripts/assistant-rig.py <folder>   (the folder holds idle.png, thinking.png and happy.png: each pose cut out of
# its white background, about 480 pixels tall). Writes L-<pose>-<layer>.webp and rig.json there; the layers go to
# public/assistant/<pose>-<layer>.webp and the app's drawable-nodpi/assistant_<pose>_<layer>.webp, and rig.json's numbers into
# lib/assistant-motion.ts and AssistantMotion.kt.
import json, os, sys, numpy as np, cv2
from PIL import Image, ImageDraw

def poly_mask(shape, pts):
    m = Image.new("L", (shape[1], shape[0]), 0)
    ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    return np.array(m) > 0

P = {
  "idle": dict(
    crest=[(160,0),(320,0),(320,44),(285,44),(250,50),(205,56),(170,56),(160,40)],
    head=[(124,0),(444,0),(444,212),(405,222),(390,228),(330,242),(260,248),(190,244),(130,232),(121,205),(121,170),(125,150)],
    tail=[(0,170),(126,170),(142,200),(142,236),(110,300),(80,352),(0,352)],
    pivots=dict(head=(262,244),crest=(240,50),tail=(136,212)),
    eyes=[(216,142.5,12.5,15),(336.5,133,11.5,13.5)],
    plate=(118,-8,410,284),
  ),
  "thinking": dict(
    crest=[(150,0),(300,0),(300,45),(260,48),(215,52),(165,58),(150,45)],
    head=[(124,0),(432,0),(432,200),(400,230),(330,248),(260,252),(190,248),(135,236),(122,215),(122,160)],
    tail=[(0,190),(128,190),(145,215),(140,245),(105,300),(70,352),(0,352)],
    arm=[(300,165),(352,166),(384,206),(424,236),(426,284),(408,314),(368,304),(342,262),(322,236),(314,200)],
    arm_blue=True,
    pivots=dict(head=(255,248),crest=(225,50),tail=(138,228),arm=(396,302)),
    eyes=[(229,143,19,21),(332,107,15,17)],
    plate=(110,0,412,302),
  ),
  "happy": dict(
    crest=[(150,0),(290,0),(290,46),(255,48),(205,52),(160,56),(150,45)],
    head=[(116,0),(480,0),(480,200),(345,228),(300,248),(240,252),(170,246),(125,232),(116,200),(116,150)],
    tail=[(0,180),(124,180),(140,212),(132,245),(100,300),(70,340),(0,340)],
    envelope=[(371,93),(473,124),(445,202),(347,169)],
    arm=[(338,168),(420,170),(418,236),(382,290),(348,262),(336,210)],
    arm_blue=3,
    sparkle=[(392,30),(480,30),(480,104),(392,104)],
    pivots=dict(head=(240,248),crest=(210,50),tail=(130,222),arm=(384,276),sparkle=(398,104)),
    eyes=[],
    plate=(100,-4,404,300),
  ),
}
os.chdir(sys.argv[1] if len(sys.argv) > 1 else ".")
ORDER = ["base", "tail", "head", "crest", "arm", "sparkle"]
REACH = {"head": 10, "crest": 8, "tail": 12, "arm": 12, "sparkle": 0}
rig = {}
for name, d in P.items():
    im = np.array(Image.open(f"{name}.png").convert("RGBA"))
    h, w = im.shape[:2]
    rgb = im[..., :3].astype(int)
    a = im[..., 3] > 8
    blue = (rgb[..., 2] > rgb[..., 0] + 12) & a
    deep = (rgb[..., 2] > rgb[..., 0] + 30) & (rgb.max(2) < 200) & a
    yellow = (rgb[..., 0] > 190) & (rgb[..., 1] > 140) & (rgb[..., 2] < 120) & a
    masks = {}
    masks["crest"] = poly_mask(im.shape, d["crest"]) & a
    if "sparkle" in d:
        masks["sparkle"] = poly_mask(im.shape, d["sparkle"]) & yellow
        masks["sparkle"] = cv2.dilate(masks["sparkle"].astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & a & poly_mask(im.shape, d["sparkle"])
        # The white the strokes were painted on, left round their edges, faded out by how little yellow is in it.
        sp = masks["sparkle"]
        fade = np.clip((rgb[..., 0] - rgb[..., 2] - 40) / 90, 0, 1)
        im[..., 3] = np.where(sp, (im[..., 3] * fade).astype(np.uint8), im[..., 3])
    if "arm" in d:
        arm = poly_mask(im.shape, d["arm"]) & a
        if d.get("arm_blue"):
            grow = 7 if d["arm_blue"] is True else d["arm_blue"]
            solid_blue = cv2.morphologyEx(blue.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
            arm &= cv2.dilate(solid_blue, np.ones((grow, grow), np.uint8)).astype(bool)
        if "envelope" in d: arm |= poly_mask(im.shape, d["envelope"]) & a
        masks["arm"] = arm
    taken = np.zeros_like(a)
    for k in ("crest", "arm", "sparkle"):
        if k in masks: taken |= masks[k]
    masks["tail"] = poly_mask(im.shape, d["tail"]) & a & ~deep & ~taken
    masks["head"] = poly_mask(im.shape, d["head"]) & a & ~taken & ~masks["tail"]
    taken |= masks["tail"] | masks["head"]
    masks["base"] = a & ~taken
    # Each layer painted in where a layer above it can move off it: inside its own outline, as far as that layer moves.
    layers = {}
    above = np.zeros_like(a)
    names = [n for n in ORDER if n in masks]
    for i, n in enumerate(names):
        m = masks[n]
        out = im.copy()
        out[..., 3] = np.where(m, im[..., 3], 0)
        ups = np.zeros_like(a)
        reach = 0
        for u in names[i + 1:]:
            if u == "head" or not REACH[u]: continue
            ups |= masks[u]
            reach = max(reach, REACH[u])
        if "head" in names[i + 1:] and n in ("base", "tail"):
            near = cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))).astype(bool)
            keep = masks["head"] & near & ~ups
            out[..., 3] = np.where(keep, im[..., 3], out[..., 3])
        if reach and m.any():
            hull = np.zeros((h, w), np.uint8)
            pts = cv2.findNonZero(m.astype(np.uint8))
            cv2.fillConvexPoly(hull, cv2.convexHull(pts), 1)
            near = cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * reach + 1, 2 * reach + 1))).astype(bool)
            # The rim of this layer right against the one above is painted over too: it carries that layer's dark outline.
            rim = cv2.dilate(ups.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & m
            fill = (ups | rim) & near & hull.astype(bool) & a
            m = m & ~rim
            if fill.any():
                src = cv2.cvtColor(np.ascontiguousarray(im[..., :3]), cv2.COLOR_RGB2BGR)
                hole = (fill | ~(m | fill)).astype(np.uint8) * 255
                # Paint from this layer's own pixels only.
                solid = m & (im[..., 3] > 200)
                hole = (fill | ~(solid | fill)).astype(np.uint8) * 255
                painted = cv2.inpaint(np.where(solid[..., None], src, 0).astype(np.uint8), hole, 6, cv2.INPAINT_TELEA)
                painted = cv2.cvtColor(painted, cv2.COLOR_BGR2RGB)
                out[..., :3] = np.where(fill[..., None], painted, out[..., :3])
                # As solid as the painting was there: what lay over open background stays see-through.
                out[..., 3] = np.where(fill, im[..., 3], out[..., 3])
        layers[n] = out
        Image.fromarray(out, "RGBA").save(f"L-{name}-{n}.webp", "WEBP", quality=88, method=6)
    # Eyelid colour: the face just around each eye.
    eyes = []
    for (cx, cy, rx, ry) in d["eyes"]:
        yy, xx = np.mgrid[0:h, 0:w]
        e = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2
        ring = (e > 1.6) & (e < 3.2) & masks["head"] & (rgb.max(2) > 170)
        c = np.median(rgb[ring], axis=0).astype(int)
        eyes.append(dict(cx=cx, cy=cy, rx=rx, ry=ry, lid="#%02x%02x%02x" % tuple(c)))
    rig[name] = dict(w=w, h=h, layers=names, pivots={k: list(v) for k, v in d["pivots"].items()}, eyes=eyes, plate=list(d["plate"]))
    print(name, w, h, names, [e["lid"] for e in eyes])
json.dump(rig, open("rig.json", "w"), indent=1)
