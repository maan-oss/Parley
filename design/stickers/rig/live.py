# python3 rig/live.py <out.json> : every sticker's spec as the apps read it to draw it live (lib/sticker-rig.ts, StickerRig.kt): the
# same numbers as specs.py, with what the rig drew by chance (which way each tear flies) settled here, so every app draws the same.
import json, random, sys, math
from specs import SPECS
from moves import PARTY
TAU = math.pi * 2
def r3(v): return round(v, 4) if isinstance(v, float) else [r3(x) for x in v] if isinstance(v, (list, tuple)) else {k: r3(x) for k, x in v.items()} if isinstance(v, dict) else v
def chance(kind, a):
    u = lambda rnd, lo, hi: rnd.uniform(lo, hi)
    if kind == "tears_spray":
        rnd = random.Random(a.get("seed", 7)); b = a.get("beats", 2)
        return [[k / b + a.get("delay", 0.1) + j * 0.05, s, u(rnd, .85, 1.15), u(rnd, .9, 1.2)] for k in range(b) for j in range(a.get("per", 3)) for s in range(len(a["eyes"]))]
    if kind == "hearts_rise":
        rnd = random.Random(a.get("seed", 3)); n = a.get("n", 5); x0, _, x1, _ = a["box"]
        return [[i / n + u(rnd, -.03, .03), u(rnd, x0, x1), u(rnd, .8, 1.25), u(rnd, -.4, .4), list(rnd.choice([(1.0, 0.27, 0.42), (1.0, 0.45, 0.6), (0.98, 0.2, 0.35)]))] for i in range(n)]
    if kind == "heart_pop":
        rnd = random.Random(a.get("seed", 5)); b = a.get("beats", 2)
        return [[k / b + a.get("delay", 0.18) + j * 0.04, u(rnd, -1, 1), u(rnd, .8, 1.2)] for k in range(b) for j in range(a.get("per", 3))]
    if kind == "confetti":
        rnd = random.Random(a.get("seed", 11)); n = a.get("n", 14); x0, _, x1, _ = a["box"]
        return [[i / n + u(rnd, 0, .05), u(rnd, x0, x1), list(rnd.choice(PARTY)), u(rnd, 0, TAU), u(rnd, -1, 1), rnd.random() < .3] for i in range(n)]
    if kind == "burst":
        rnd = random.Random(a.get("seed", 13)); b = a.get("beats", 2)
        return [[k / b + a.get("delay", .25), u(rnd, -1, 1), u(rnd, .6, 1.0), list(rnd.choice(PARTY)), u(rnd, 0, TAU)] for k in range(b) for _ in range(a.get("per", 7))]
    if kind == "bubbles":
        rnd = random.Random(4); n = a.get("n", 6)
        return [[k / n, u(rnd, -18, 18), u(rnd, 6, 12)] for k in range(n)]
    if kind in ("rain", "snow", "embers"):
        rnd = random.Random(a.get("seed", 21)); n = a.get("n", 9); x0, _, x1, _ = a["box"]
        return [[i / n + u(rnd, 0, .04), x0 + (x1 - x0) * ((i * 0.618 + u(rnd, 0, .08)) % 1.0), u(rnd, .8, 1.2)] for i in range(n)]
    if kind == "popcorn":
        rnd = random.Random(8); n = a.get("n", 7)
        return [[i / n, u(rnd, -150, 150), u(rnd, 110, 210), u(rnd, 15, 21)] for i in range(n)]
def app_id(sid):
    ch, name = sid.split("-", 1)
    return f"plus-{name}" if ch == "ziggy" else f"plus-{ch}-{name}" if ch in ("bao", "kiko") else sid
out = {}
for sid, s in SPECS.items():
    def part(l):
        o = []
        for kind, a in l:
            c = chance(kind, a); o.append([kind, {**a, **({"c": c} if c else {})}])
        return o
    out[app_id(sid)] = r3({"foot": s.get("foot", (512, 900)), "body": part(s.get("body", [])), "parts": part(s.get("parts", [])), "fx": part(s.get("fx", [])), "back": part(s.get("back", [])), **({"glint": s["glint"]} if s.get("glint") else {})})
json.dump(out, open(sys.argv[1], "w"), separators=(",", ":")); print(len(out), "stickers")
