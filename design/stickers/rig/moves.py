# How each sticker moves: a declarative spec (specs.py) read by play(). Every motion is a function of the loop's phase p
# (0..1) that is still at p = 0, so the loop starts on the drawn pose and comes back to it; effects run on as loops of
# their own across the wrap, so there is never a jump between the last frame and the first.
import math, random, numpy as np
from anim import *

def fwd(pose, x, y):
    """Where a point of the drawing lands in a frame: local warps first, then the whole-body move."""
    for kind, p, w in pose.warps:
        k = float(w[int(min(W - 1, max(0, y))), int(min(W - 1, max(0, x)))]) if isinstance(w, np.ndarray) else float(w)
        if kind == "rot":
            px, py, ang = p
            a = ang * k; c, s = math.cos(a), math.sin(a)
            dx, dy = x - px, y - py
            x, y = px + dx * c - dy * s, py + dx * s + dy * c
        elif kind == "scale":
            cx, cy, sx, sy = p
            x, y = cx + (x - cx) * (1 + (sx - 1) * k), cy + (y - cy) * (1 + (sy - 1) * k)
        else:
            x, y = x + p[0] * k, y + p[1] * k
    fx_, fy_ = pose.foot
    x, y = (x - fx_) * pose.sx, (y - fy_) * pose.sy
    a = math.radians(pose.rot); c, s = math.cos(a), math.sin(a)
    x, y = x * c - y * s, x * s + y * c
    return x + fx_ + pose.dx, y + fy_ + pose.dy

def particles(births, life, p, draw):
    """Each birth (a phase in the loop) lives `life` of a loop; drawn at its age 0..1, across the loop's wrap too."""
    for n, b in enumerate(births):
        for off in (0.0, -1.0, 1.0):
            age = (p - (b + off)) / life
            if 0 <= age <= 1:
                draw(n, b, age)

def q_of(p, beats): return (p * beats) % 1.0
def hop_curve(q): return math.sin(math.pi * q) ** 1.6
def squash_curve(q): return bump(q, 0.08, 0.13) + bump(q, 0.93, 0.13)
def osc(p, cycles=1, phase=0.0): return math.sin(TAU * (p * cycles + phase))
def wob(p, cycles=1, phase=0.0): return 0.5 - 0.5 * math.cos(TAU * (p * cycles + phase))  # 0 at p=0, up to 1

# ---------------- the body ----------------
def body_pose(spec, p):
    pose = Pose(spec.get("foot", (512, 900)))
    for kind, a in spec.get("body", []):
        if kind == "bounce":
            q = q_of(p, a.get("beats", 2))
            pose.dy -= a.get("amp", 24) * hop_curve(q)
            sq = squash_curve(q) * a.get("squash", 0.06)
            st = hop_curve(q) * a.get("stretch", 0.03)
            pose.sy *= 1 - sq + st; pose.sx *= 1 + sq * 0.9 - st * 0.5
        elif kind == "sway":
            pose.rot += a.get("deg", 3) * osc(p, a.get("cycles", 1), a.get("phase", 0))
        elif kind == "slide":
            pose.dx += a.get("px", 10) * osc(p, a.get("cycles", 1), a.get("phase", 0))
        elif kind == "breathe":
            s = wob(p, a.get("cycles", 1))
            pose.sy *= 1 + a.get("amount", 0.03) * s; pose.sx *= 1 - a.get("amount", 0.03) * 0.45 * s
        elif kind == "float":
            pose.dy -= a.get("amp", 16) * osc(p, a.get("cycles", 1))
        elif kind == "shake":
            e = a.get("env", None)
            k = 1.0 if e is None else env(p, *e)
            pose.dx += a.get("px", 6) * osc(p, a.get("freq", 8)) * k
            pose.rot += a.get("deg", 0) * osc(p, a.get("freq", 8), 0.25) * k
        elif kind == "pulse":
            q = q_of(p, a.get("beats", 2))
            s = bump(q, 0.16, 0.16) + 0.65 * bump(q, 0.38, 0.16)
            k = 1 + a.get("amount", 0.05) * s
            pose.sx *= k; pose.sy *= k
        elif kind == "jolt":
            s = bump(p, a.get("at", 0.12), a.get("width", 0.2))
            pose.dy -= a.get("amp", 30) * s
            pose.sy *= 1 + 0.05 * s; pose.sx *= 1 - 0.03 * s
        elif kind == "bow":
            s = env(p, a.get("a", 0.1), a.get("b", 0.35), a.get("c", 0.6), a.get("d", 0.85))
            pose.rot += a.get("deg", 8) * s
            pose.dy += a.get("drop", 6) * s
        elif kind == "lean":
            pose.rot += a.get("deg", 4) * wob(p, a.get("cycles", 1))
    return pose

def add_parts(spec, pose, p, cache):
    for n, (kind, a) in enumerate(spec.get("parts", [])):
        key = ("w", n)
        if kind in ("limb", "prop"):
            px, py = a["pivot"]
            if key not in cache:
                cx, cy, rx, ry = a["region"]
                cache[key] = ellipse(cx, cy, rx, ry, a.get("feather", 46), a.get("rot", 0.0)) * far_from(px, py, a.get("r0", 26), a.get("r1", 120))
            if "beats" in a:
                q = q_of(p, a["beats"]); amt = math.sin(math.pi * q) ** a.get("sharp", 1.0)
            else:
                amt = osc(p, a.get("cycles", 2), a.get("phase", 0.0))
            pose.turn(px, py, a.get("deg", 12) * amt, cache[key])
        elif kind == "head":
            nx, ny = a["neck"]
            if key not in cache: cache[key] = above(ny, a.get("feather", 90))
            if "beats" in a:
                q = q_of(p, a["beats"]); amt = math.sin(math.pi * q) ** a.get("sharp", 1.0)
            else:
                amt = osc(p, a.get("cycles", 1), a.get("phase", 0.0))
            pose.turn(nx, ny, a.get("deg", 4) * amt, cache[key])
        elif kind == "mouth":
            mx, my, mrx, mry = a["at"]
            if key not in cache: cache[key] = ellipse(mx, my, mrx * 1.15, mry * 1.2, 44)
            o = wob(p, a.get("cycles", 4))
            pose.grow(mx, my, 1 + a.get("wide", 0.04) * o, 1 + a.get("amount", 0.15) * o, cache[key])
        elif kind == "pop":        # a part that swells on the beat (heart eyes, star eyes, a held heart)
            cx, cy, rx, ry = a["at"]
            if key not in cache: cache[key] = ellipse(cx, cy, rx, ry, a.get("feather", 30))
            if "beats" in a:
                q = q_of(p, a["beats"]); s = bump(q, 0.16, 0.16) + 0.65 * bump(q, 0.38, 0.16)
            else:
                s = wob(p, a.get("cycles", 2))
            k = 1 + a.get("amount", 0.14) * s
            pose.grow(cx, cy, k, k, cache[key])
        elif kind == "stretch":    # a part pulled along x (a party horn unrolling)
            cx, cy, rx, ry = a["at"]
            if key not in cache: cache[key] = ellipse(cx, cy, rx, ry, a.get("feather", 30))
            q = q_of(p, a.get("beats", 2)); s = math.sin(math.pi * q) ** 2
            ax, ay = a.get("anchor", (cx, cy))
            pose.grow(ax, ay, 1 + a.get("amount", 0.3) * s, 1 + a.get("amount_y", 0.0) * s, cache[key])
        elif kind == "squeeze":    # both arms in towards the middle (a hug)
            if key not in cache:
                cache[key] = [ellipse(*arm["region"], a.get("feather", 50)) * far_from(*arm["pivot"], 24, 110) for arm in a["arms"]]
            q = q_of(p, a.get("beats", 2)); s = math.sin(math.pi * q) ** 2
            for arm, w in zip(a["arms"], cache[key]):
                pose.turn(*arm["pivot"], arm["deg"] * s, w)

# ---------------- effects ----------------
def at(pose, xy, attached=True):
    return fwd(pose, *xy) if attached else xy

def fx_tears_spray(fx, pose, p, a, spec):
    beats = a.get("beats", 2); rnd = random.Random(a.get("seed", 7))
    births = []
    for k in range(beats):
        for j in range(a.get("per", 3)):
            for side in range(len(a["eyes"])):
                births.append((k / beats + a.get("delay", 0.1) + j * 0.05, side, rnd.uniform(0.85, 1.15), rnd.uniform(0.9, 1.2)))
    life = a.get("life", 0.42)
    for b, side, sp, sz in births:
        ex0, ey0 = a["eyes"][side]
        dirx = a.get("dirs", [-1, 1])[side]
        def draw(n, bb, age, ex0=ex0, ey0=ey0, dirx=dirx, sp=sp, sz=sz):
            t = age * life
            vx, vy, g = dirx * 520 * sp, -400 * sp, 2700
            bp = body_pose(spec, bb % 1.0); add_parts(spec, bp, bb % 1.0, {})
            ox, oy = fwd(bp, ex0, ey0)
            x, y = ox + vx * t, oy + vy * t + 0.5 * g * t * t
            r = (a.get("size", 22) - 7 * age) * sz
            tear(fx, x, y, r, math.atan2(-vx, vy + g * t), alpha=1 - smoothstep(0.72, 1.0, age))
        particles([b], life, p, draw)

def fx_tears_well(fx, pose, p, a, spec):
    for i, e in enumerate(a["eyes"]):
        x, y = fwd(pose, *e)
        s = a.get("size", 15) * (1 + 0.25 * wob(p, a.get("cycles", 4)))
        tear(fx, x + a.get("dx", [-6, 6])[i], y + 8, s, 0.0)

def fx_tear_streams(fx, pose, p, a, spec):
    """Crying: from each eye a stream runs down the cheek and pours off, drops racing along it."""
    for i, (e, d) in enumerate(zip(a["eyes"], a.get("dirs", [-1, 1]))):
        ex, ey = fwd(pose, *e)
        L = a.get("length", 210)
        pts = [(ex + d * (10 + 60 * t + 40 * t * t), ey + 10 + L * t) for t in [k / 12 for k in range(13)]]
        # the wet stream: a tapered band
        c = fx.c
        def band(c, wid):
            c.move_to(*pts[0])
            for x, y in pts[1:]: c.line_to(x, y)
        c.push_group()
        for col, wd in (((1, 1, 1), 58), (INK, 44), ((0.55, 0.84, 1.0), 34)):
            band(c, wd); c.set_source_rgb(*col); c.set_line_width(wd); c.stroke()
        # a light ripple running down it
        for k in range(3):
            t = ((p * 3 + k / 3 + i * 0.17) % 1.0)
            x, y = pts[min(12, int(t * 12))]
            c.set_source_rgba(1, 1, 1, 0.9); c.arc(x - d * 4, y, 8, 0, TAU); c.fill()
        c.pop_group_to_source(); c.paint()
        # drops leaving the end of the stream
        end = pts[-1]
        births = [k / a.get("rate", 8) + i * 0.06 for k in range(a.get("rate", 8))]
        def draw(n, b, age, end=end, d=d):
            t = age * 0.3
            x = end[0] + d * 160 * t; y = end[1] + 600 * t + 0.5 * 3000 * t * t
            tear(fx, x, y, 17 - 5 * age, math.atan2(-d * 160, 600 + 3000 * t), alpha=1 - smoothstep(0.6, 1.0, age))
        particles(births, 0.3, p, draw)
        tear(fx, ex + d * 4, ey + 4, 18 + 3 * wob(p, 8), 0.0)

def fx_lines(fx, pose, p, a, spec):
    """Emphasis lines either side of the head, flashing on the beat."""
    q = q_of(p, a.get("beats", 2)); k = math.sin(math.pi * q) ** 2 if a.get("beats") else 0.6 + 0.4 * wob(p, a.get("cycles", 2))
    hx, hy, hr = a["head"]
    cx, cy = fwd(pose, hx, hy)
    segs = []
    for side in a.get("sides", (-1, 1)):
        for deg in a.get("degs", (38, 58, 78)):
            th = math.radians(deg); ux, uy = math.sin(th) * side, -math.cos(th)
            r0, r1 = hr + 22 + 6 * k, hr + 48 + 30 * k
            segs.append(((cx + ux * r0, cy + uy * r0), (cx + ux * r1, cy + uy * r1)))
    stroke_lines(fx, segs, colour=a.get("colour", (1.0, 0.74, 0.16)), width=10, border=7, alpha=smoothstep(0.05, 0.45, k))

def fx_hearts_rise(fx, pose, p, a, spec):
    x0, y0, x1, y1 = a["box"]; n = a.get("n", 5); rnd = random.Random(a.get("seed", 3))
    items = [(i / n + rnd.uniform(-0.03, 0.03), rnd.uniform(x0, x1), rnd.uniform(0.8, 1.25), rnd.uniform(-0.4, 0.4), rnd.choice(a.get("colours", [(1.0, 0.27, 0.42), (1.0, 0.45, 0.6), (0.98, 0.2, 0.35)]))) for i in range(n)]
    life = a.get("life", 0.8)
    for b, x, sz, rot, col in items:
        def draw(n_, bb, age, x=x, sz=sz, rot=rot, col=col):
            y = y1 - (y1 - y0) * ease_out(age) ** 0.9
            xx = x + 14 * math.sin(age * TAU * 1.2 + x)
            s = a.get("size", 34) * sz * (ease_out_back(min(1, age / 0.25)) if age < 0.25 else 1.0)
            heart(fx, xx, y, s, rot * (1 - age) + 0.15 * math.sin(age * TAU), alpha=1 - smoothstep(0.72, 1.0, age))
        particles([b], life, p, draw)

def fx_heart_pop(fx, pose, p, a, spec):
    """Hearts that burst out of a point on the beat and float off."""
    beats = a.get("beats", 2); rnd = random.Random(a.get("seed", 5))
    ox, oy = fwd(pose, *a["at"]) if a.get("attached", True) else a["at"]
    births = []
    for k in range(beats):
        for j in range(a.get("per", 3)):
            births.append((k / beats + a.get("delay", 0.18) + j * 0.04, rnd.uniform(-1, 1), rnd.uniform(0.8, 1.2)))
    for b, dirn, sz in births:
        def draw(n, bb, age, dirn=dirn, sz=sz):
            ang = -math.pi / 2 + dirn * a.get("spread", 1.0)
            dist = a.get("dist", 170) * ease_out(age)
            x, y = ox + math.cos(ang) * dist, oy + math.sin(ang) * dist - 40 * age
            s = a.get("size", 30) * sz * ease_out_back(min(1, age / 0.3))
            heart(fx, x, y, s, dirn * 0.3, alpha=1 - smoothstep(0.65, 1.0, age))
        particles([b], a.get("life", 0.45), p, draw)

def fx_kiss(fx, pose, p, a, spec):
    ox, oy = fwd(pose, *a["at"]); d = a.get("dir", 1)
    def draw(n, b, age):
        x = ox + d * 300 * ease_out(age); y = oy - 120 * ease_out(age) + 40 * math.sin(age * math.pi * 2)
        s = 18 + 26 * ease_out_back(min(1, age / 0.4))
        heart(fx, x, y, s, d * 0.2 * math.sin(age * 6), alpha=1 - smoothstep(0.75, 1.0, age))
        for k in (1, 2):
            ta = max(0, age - 0.12 * k)
            heart(fx, ox + d * 300 * ease_out(ta), oy - 120 * ease_out(ta), 10, 0, alpha=0.8 * (1 - smoothstep(0.4, 0.9, age)) * (ta > 0))
    particles([a.get("at_phase", 0.2)], a.get("life", 0.6), p, draw)

def fx_sparkles(fx, pose, p, a, spec):
    for k, (x, y, r) in enumerate(a["points"]):
        X, Y = fwd(pose, x, y) if a.get("attached", False) else (x, y)
        ph = a.get("phases", [k / max(1, len(a["points"])) for k in range(len(a["points"]))])[k]
        s = wob(p, a.get("cycles", 2), ph)
        sparkle(fx, X, Y, r * (0.35 + 0.65 * s), rot=0.4 * s, alpha=0.25 + 0.75 * s, colour=a.get("colour", (1.0, 0.82, 0.2)))

def fx_zees(fx, pose, p, a, spec):
    ox, oy = fwd(pose, *a["at"]); n = a.get("n", 3)
    def draw(k, b, age):
        x = ox + a.get("dx", 160) * age + 18 * math.sin(age * TAU)
        y = oy - a.get("rise", 260) * age
        s = a.get("size", 30) + 34 * age
        zee(fx, x, y, s, rot=-0.15 + 0.1 * math.sin(age * TAU), alpha=min(1, age / 0.15) * (1 - smoothstep(0.7, 1.0, age)))
    particles([k / n for k in range(n)], 1.0 * a.get("life", 0.95), p, draw)

def fx_bubble(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"]); r0 = a.get("r", 30) * FXS
    s = wob(p, a.get("cycles", 1))
    r = r0 * (0.45 + 0.75 * s)
    c = fx.c
    ang = a.get("angle", 0.6); x, y = x + math.cos(ang) * r * 0.75, y + math.sin(ang) * r * 0.75
    c.push_group()
    c.arc(x, y, r, 0, TAU); c.set_source_rgb(1, 1, 1); c.set_line_width(4 + 14); c.stroke()
    c.arc(x, y, r, 0, TAU); c.set_source_rgba(0.72, 0.9, 1.0, 0.55); c.fill_preserve()
    c.set_source_rgb(*INK); c.set_line_width(4); c.stroke()
    c.set_source_rgba(1, 1, 1, 0.9); c.arc(x - r * 0.3, y - r * 0.35, r * 0.22, 0, TAU); c.fill()
    c.pop_group_to_source(); c.paint()

PARTY = [(1.0, 0.36, 0.45), (1.0, 0.78, 0.2), (0.35, 0.78, 0.98), (0.46, 0.85, 0.5), (0.72, 0.5, 1.0), (1.0, 0.55, 0.2)]
def fx_confetti(fx, pose, p, a, spec):
    x0, y0, x1, y1 = a["box"]; n = a.get("n", 14); rnd = random.Random(a.get("seed", 11))
    items = [(i / n + rnd.uniform(0, 0.05), rnd.uniform(x0, x1), rnd.choice(PARTY), rnd.uniform(0, TAU), rnd.uniform(-1, 1), rnd.random() < 0.3) for i in range(n)]
    for b, x, col, r0, spin, round_ in items:
        def draw(k, bb, age, x=x, col=col, r0=r0, spin=spin, round_=round_):
            y = y0 + (y1 - y0) * age
            xx = x + 26 * math.sin(age * TAU * 1.5 + r0)
            rot = r0 + spin * age * 9
            if round_:
                fx.sticker(path_circle(xx, y, 9 * FXS), col, line=4.5, border=6.5, alpha=1 - smoothstep(0.8, 1, age))
            else:
                confetti(fx, xx, y, 26, 12 * abs(math.cos(rot * 1.3)) + 5, rot, col, alpha=1 - smoothstep(0.8, 1, age))
        particles([b], a.get("life", 0.9), p, draw)

def fx_burst(fx, pose, p, a, spec):
    """Confetti bursting out of a point on the beat (a party horn, a popper)."""
    ox, oy = fwd(pose, *a["at"]); beats = a.get("beats", 2); rnd = random.Random(a.get("seed", 13))
    births = [(k / beats + a.get("delay", 0.25), rnd.uniform(-1, 1), rnd.uniform(0.6, 1.0), rnd.choice(PARTY), rnd.uniform(0, TAU)) for k in range(beats) for _ in range(a.get("per", 7))]
    for b, dirn, sp, col, r0 in births:
        def draw(n, bb, age, dirn=dirn, sp=sp, col=col, r0=r0):
            ang = a.get("angle", -0.6) + dirn * a.get("spread", 0.9)
            t = age * 0.5
            x = ox + math.cos(ang) * 700 * sp * t
            y = oy + math.sin(ang) * 700 * sp * t + 0.5 * 2600 * t * t
            confetti(fx, x, y, 22, 10 + 6 * abs(math.sin(r0 + age * 12)), r0 + age * 10, col, alpha=1 - smoothstep(0.7, 1, age))
        particles([b], 0.5, p, draw)

def fx_steam(fx, pose, p, a, spec):
    c = fx.c
    for k, (x, y) in enumerate(a["points"]):
        X, Y = fwd(pose, x, y) if a.get("attached", True) else (x, y)
        for j in range(a.get("wisps", 1)):
            ph = (p * a.get("speed", 1) + k * 0.37 + j * 0.5) % 1.0
            pts = []
            for i in range(14):
                t = i / 13
                yy = Y - a.get("height", 150) * t
                xx = X + 22 * math.sin(TAU * (t * 1.3 - ph) + k) * (0.4 + t)
                pts.append((xx, yy))
            alpha = a.get("alpha", 0.95)
            c.push_group()
            for col, wd in (((0.78, 0.8, 0.86), 22), ((1, 1, 1), 15)):
                c.move_to(*pts[0])
                for q in pts[1:]: c.line_to(*q)
                c.set_source_rgb(*col); c.set_line_width(wd); c.stroke()
            c.pop_group_to_source()
            # fade the wisp out towards its top
            g = cairo.LinearGradient(0, Y, 0, Y - a.get("height", 150))
            g.add_color_stop_rgba(0, 0, 0, 0, alpha); g.add_color_stop_rgba(0.7, 0, 0, 0, alpha * 0.6); g.add_color_stop_rgba(1, 0, 0, 0, 0)
            c.mask(g)

def fx_flames(fx, pose, p, a, spec):
    for k, (x, y) in enumerate(a["points"]):
        X, Y = fwd(pose, x, y)
        f = 1 + 0.18 * math.sin(TAU * (p * 6 + k * 0.3)) + 0.08 * math.sin(TAU * (p * 10 + k))
        lean = 0.18 * math.sin(TAU * (p * 3 + k * 0.5))
        r = a.get("size", 16)
        fx.sticker(path_drop(X, Y - r * f, r * 0.9, lean), (1.0, 0.6, 0.15), grad=radial(X, Y - r * f, r * 1.4, (1.0, 0.95, 0.55), (1.0, 0.5, 0.1)), line=3.5, border=6)

def fx_rings(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"])
    segs = []
    c = fx.c
    for side in a.get("sides", (-1, 1)):
        for k in range(3):
            ph = (p * a.get("speed", 3) + k / 3) % 1.0
            r = 30 + 70 * ph
            al = (1 - ph) * smoothstep(0, 0.15, ph)
            c.push_group()
            for col, wd in (((1, 1, 1), 22), (a.get("colour", (0.25, 0.72, 0.45)), 9)):
                c.new_sub_path(); c.arc(x, y, r, (0 if side > 0 else math.pi) - 0.6, (0 if side > 0 else math.pi) + 0.6)
                c.set_source_rgb(*col); c.set_line_width(wd); c.stroke()
            c.pop_group_to_source(); c.paint_with_alpha(al)

def path_note(x, y, s, rot=0.0, double=False):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
        c.save(); c.translate(-0.35, 0.55); c.rotate(-0.4); c.scale(0.42, 0.3); c.arc(0, 0, 1, 0, TAU); c.restore()
        c.rectangle(-0.02, -0.75, 0.14, 1.32)
        if double:
            c.save(); c.translate(0.85, 0.35); c.rotate(-0.4); c.scale(0.42, 0.3); c.arc(0, 0, 1, 0, TAU); c.restore()
            c.rectangle(1.06, -0.95, 0.14, 1.32)
            c.move_to(-0.02, -0.75); c.line_to(1.2, -0.95); c.line_to(1.2, -0.7); c.line_to(-0.02, -0.5); c.close_path()
        else:
            c.move_to(0.1, -0.75); c.curve_to(0.5, -0.5, 0.75, -0.3, 0.55, 0.15); c.curve_to(0.55, -0.2, 0.35, -0.35, 0.1, -0.4); c.close_path()
        c.restore()
    return f

def fx_notes(fx, pose, p, a, spec):
    ox, oy = fwd(pose, *a["at"]); n = a.get("n", 3)
    cols = [(0.42, 0.45, 1.0), (1.0, 0.36, 0.6), (0.2, 0.75, 0.85)]
    def draw(k, b, age):
        x = ox + a.get("dx", 120) * age * (1 if k % 2 == 0 else -0.6) + 20 * math.sin(age * TAU)
        y = oy - a.get("rise", 200) * age
        fx.sticker(path_note(x, y, (34 + 8 * age) * FXS, 0.2 * math.sin(age * TAU), double=(k % 2 == 1)), cols[k % 3], line=4, border=7, alpha=min(1, age / 0.15) * (1 - smoothstep(0.7, 1, age)))
    particles([k / n for k in range(n)], 0.9, p, draw)

def fx_sweat(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"])
    t = (p * a.get("cycles", 1)) % 1.0
    al = smoothstep(0.0, 0.12, t) * (1 - smoothstep(0.8, 1.0, t))
    tear(fx, x + 4 * t, y + a.get("slide", 60) * ease_in_out(t), a.get("size", 20), 0.0, alpha=al)

def fx_shock(fx, pose, p, a, spec):
    hx, hy, hr = a["head"]; cx, cy = fwd(pose, hx, hy)
    k = 0.55 + 0.45 * abs(osc(p, a.get("cycles", 4)))
    segs = []
    for side in (-1, 1):
        for deg in (30, 55, 80):
            th = math.radians(deg); ux, uy = math.sin(th) * side, -math.cos(th)
            r0, r1 = hr + 20, hr + 40 + 42 * k
            mx, my = cx + ux * (r0 + r1) / 2 + uy * 12 * side, cy + uy * (r0 + r1) / 2 - ux * 12 * side
            segs.append(((cx + ux * r0, cy + uy * r0), (mx, my)))
            segs.append(((mx, my), (cx + ux * r1, cy + uy * r1)))
    stroke_lines(fx, segs, colour=a.get("colour", (1.0, 0.76, 0.15)), width=10, border=7)

def fx_orbit(fx, pose, p, a, spec):
    hx, hy = a["center"]; cx, cy = fwd(pose, hx, hy); rx, ry = a.get("rx", 220), a.get("ry", 60); n = a.get("n", 4)
    items = []
    for k in range(n):
        ang = TAU * (p * a.get("cycles", 1) + k / n)
        z = math.sin(ang)
        items.append((z, cx + rx * math.cos(ang), cy + ry * z, 0.75 + 0.3 * z))
    return items   # drawn by the caller: behind when z < 0, in front when z >= 0

def fx_bubbles(fx, pose, p, a, spec):
    ox, oy = fwd(pose, *a["at"]); n = a.get("n", 6); rnd = random.Random(4)
    items = [(k / n, rnd.uniform(-18, 18), rnd.uniform(6, 12)) for k in range(n)]
    for b, dx, r in items:
        def draw(k, bb, age, dx=dx, r=r):
            x = ox + dx + 8 * math.sin(age * TAU * 2); y = oy - a.get("rise", 160) * age
            fx.sticker(path_circle(x, y, r * FXS * 0.8), (1.0, 0.92, 0.55), line=4, border=6, alpha=1 - smoothstep(0.7, 1, age))
        particles([b], 0.7, p, draw)

def fx_dust(fx, pose, p, a, spec):
    x0, y0 = a["at"]; d = a.get("dir", -1)
    for k in range(3):
        ph = (p * a.get("speed", 2) + k / 3) % 1.0
        x = x0 + d * 160 * ph; y = y0 - 30 * ph
        r = 16 + 30 * ease_out(ph)
        fx.sticker(path_circle(x, y, r), (0.93, 0.92, 0.9), line=4, border=6, alpha=(1 - ph) * smoothstep(0, 0.1, ph))

def fx_speed(fx, pose, p, a, spec):
    x0, y0, x1, y1 = a["box"]; segs = []
    for k in range(a.get("n", 4)):
        ph = (p * a.get("speed", 3) + k * 0.29) % 1.0
        y = y0 + (y1 - y0) * (k + 0.5) / a.get("n", 4)
        L = 70 + 40 * (k % 2)
        x = x1 - (x1 - x0) * ph
        segs.append(((x, y), (x + L, y)))
    stroke_lines(fx, segs, colour=(0.72, 0.75, 0.82), width=8, border=6, alpha=0.9)

def path_vein(x, y, s, rot=0.0):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
        for ang in (0, math.pi / 2, math.pi, 1.5 * math.pi):
            c.save(); c.rotate(ang)
            c.move_to(0.18, -0.95); c.curve_to(0.18, -0.4, 0.4, -0.18, 0.95, -0.18)
            c.line_to(0.95, 0.12); c.curve_to(0.3, 0.12, -0.12, -0.3, -0.12, -0.95); c.close_path()
            c.restore()
        c.restore()
    return f

def fx_anger(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"])
    q = q_of(p, a.get("beats", 3)); s = 1 + 0.25 * math.sin(math.pi * q) ** 2
    fx.sticker(path_vein(x, y, a.get("size", 34) * s * FXS, 0.2), (0.95, 0.15, 0.2), line=4, border=7)
    # steam puffs from the sides of the head
    if "puffs" in a:
        for k, (px, py, d) in enumerate(a["puffs"]):
            X, Y = fwd(pose, px, py)
            ph = (p * 2 + k * 0.5) % 1.0
            for j in range(3):
                t = max(0.0, ph - j * 0.12)
                r = (14 + 22 * t) * FXS
                fx.sticker(path_circle(X + d * 120 * t + d * j * 10, Y - 80 * t, r), (0.95, 0.95, 0.97), line=4, border=6, alpha=(1 - t) * smoothstep(0, 0.08, t))

def fx_blush(fx, pose, p, a, spec):
    c = fx.c
    for (x, y, rx, ry) in a["cheeks"]:
        X, Y = fwd(pose, x, y)
        al = a.get("alpha", 0.5) * (0.4 + 0.6 * wob(p, a.get("cycles", 2)))
        g = cairo.RadialGradient(X, Y, 0, X, Y, rx)
        g.add_color_stop_rgba(0, 1.0, 0.45, 0.6, al); g.add_color_stop_rgba(1, 1.0, 0.45, 0.6, 0)
        c.save(); c.translate(X, Y); c.scale(1, ry / rx); c.translate(-X, -Y)
        c.set_source(g); c.arc(X, Y, rx, 0, TAU); c.fill(); c.restore()

def fx_thought(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"]); d = a.get("dir", 1); S = a.get("scale", 1.6)
    t = p
    # two dots rising to a cloud, one after another, then the cloud with its three thinking dots
    for k, (dx, dy, r) in enumerate(((0, 0, 9), (d * 26, -34, 14))):
        on = smoothstep(k * 0.12, k * 0.12 + 0.08, t) * (1 - smoothstep(0.88, 0.98, t))
        if on > 0: fx.sticker(path_circle(x + dx * S, y + dy * S, r * S), (1, 1, 1), line=4, border=7, alpha=on)
    on = smoothstep(0.24, 0.34, t) * (1 - smoothstep(0.88, 0.98, t))
    if on > 0:
        pop = ease_out_back(min(1, (t - 0.24) / 0.14))
        cx, cy = x + d * 110 * S, y - 140 * S
        def cloud(c):
            for (ox, oy, r) in ((-60, 10, 34), (-25, -18, 42), (22, -20, 40), (60, 6, 34), (0, 22, 38)):
                c.new_sub_path(); c.arc(cx + ox * S * pop, cy + oy * S * pop, r * S * pop, 0, TAU)
        c = fx.c
        c.push_group()
        cloud(c); c.set_source_rgb(1, 1, 1); c.set_line_width(5 + 18); c.stroke()
        cloud(c); c.set_source_rgb(*INK); c.set_line_width(5 * 2 + 0.01); c.stroke()
        cloud(c); c.set_source_rgb(1, 1, 1); c.fill()
        for k in range(3):
            dt = smoothstep(0.38 + k * 0.1, 0.44 + k * 0.1, t)
            c.set_source_rgba(*INK, dt); c.arc(cx + (-34 + k * 34) * S, cy, (9 * (0.6 + 0.4 * dt) + 2 * math.sin(TAU * (p * 3 + k * 0.3)) * dt) * S, 0, TAU); c.fill()
        c.pop_group_to_source(); c.paint_with_alpha(on)

def fx_rays(fx, pose, p, a, spec):
    x, y = fwd(pose, *a["at"]) if a.get("attached", False) else a["at"]
    c = fx.c; n = a.get("n", 12); r0, r1 = a.get("r0", 200), a.get("r1", 420)
    c.save(); c.translate(x, y); c.rotate(TAU * p / n * a.get("turns", 1))
    for k in range(n):
        ang = TAU * k / n; w = a.get("width", 0.12)
        g = cairo.RadialGradient(0, 0, r0, 0, 0, r1)
        col = a.get("colour", (1.0, 0.85, 0.35))
        g.add_color_stop_rgba(0, *col, a.get("alpha", 0.55)); g.add_color_stop_rgba(1, *col, 0)
        c.move_to(math.cos(ang - w) * r0, math.sin(ang - w) * r0); c.line_to(math.cos(ang - w * 1.6) * r1, math.sin(ang - w * 1.6) * r1)
        c.line_to(math.cos(ang + w * 1.6) * r1, math.sin(ang + w * 1.6) * r1); c.line_to(math.cos(ang + w) * r0, math.sin(ang + w) * r0)
        c.close_path(); c.set_source(g); c.fill()
    c.restore()

def fx_sun(fx, pose, p, a, spec):
    x, y = a["at"]; r = a.get("r", 70)
    rise = a.get("rise", 0)
    y = y + rise * (1 - ease_out(min(1, p / 0.4))) if rise else y
    for k in range(8):
        ang = TAU * k / 8 + TAU * p / 8
        L = r + 36 + 8 * wob(p, 2, k / 8)
        fx.sticker(path_rrect(x + math.cos(ang) * L, y + math.sin(ang) * L, 40, 17, 8, ang), (1.0, 0.72, 0.15), line=4, border=7)
    fx.sticker(path_circle(x, y, r), (1.0, 0.8, 0.2), grad=radial(x, y, r, (1.0, 0.95, 0.55), (1.0, 0.7, 0.12)), line=5, border=9)

def path_moon(x, y, r):
    def f(c):
        c.new_sub_path(); c.arc(x, y, r, 0.9, 0.9 + 2 * math.pi - 1.25)
        c.arc_negative(x + r * 0.45, y - r * 0.25, r * 0.82, 0.9 + 2 * math.pi - 1.25 + 0.55, 0.9 - 0.7)
        c.close_path()
    return f

def fx_moon(fx, pose, p, a, spec):
    x, y = a["at"]; r = a.get("r", 66)
    y += 6 * osc(p, 1)
    fx.sticker(path_moon(x, y, r), (1.0, 0.86, 0.35), grad=radial(x, y, r, (1.0, 0.96, 0.7), (1.0, 0.8, 0.25)), line=5, border=9)

def fx_glint(layer, body, p, a):
    """A white shine sweeping across the dark of a part (sunglasses), drawn over the body."""
    x0, y0, x1, y1 = a["box"]
    t = (p * a.get("cycles", 1) - a.get("at", 0.3)) % 1.0
    if t > 0.35: return body
    k = t / 0.35
    lum = body[..., :3].mean(-1) / np.maximum(body[..., 3], 1e-3)
    mask = ((lum < 0.22) & (body[..., 3] > 0.9)).astype(np.float32)
    box = np.zeros_like(mask); box[y0:y1, x0:x1] = 1
    xs = x0 + (x1 - x0 + 200) * k - 100
    band = np.clip(1 - np.abs((XX - xs) + (YY - y0) * 0.6) / 26, 0, 1)
    m = (mask * box * band * 0.9)[..., None]
    white = np.ones_like(body); white[..., 3] = 1
    return body * (1 - m) + white * m * body[..., 3:4]

def fx_clap(fx, pose, p, a, spec):
    """Impact lines that flash out of the hands each time they meet (the start of every beat)."""
    x, y = fwd(pose, *a["at"])
    q = q_of(p, a.get("beats", 4))
    if q > 0.42: return
    k = q / 0.42
    segs = []
    for side in (-1, 1):
        for deg in (-35, 0, 35):
            th = math.radians(deg) + (0 if side > 0 else math.pi)
            ux, uy = math.cos(th), math.sin(th) - 0.2
            r0 = a.get("r", 70) + 40 * ease_out(k); r1 = r0 + 34 + 26 * (1 - k)
            segs.append(((x + ux * r0, y + uy * r0), (x + ux * r1, y + uy * r1)))
    stroke_lines(fx, segs, colour=a.get("colour", (1.0, 0.76, 0.16)), width=12, border=8, alpha=1 - smoothstep(0.55, 1.0, k))

def drift(fx, a, p, shape, rising=False):
    """Things that fall (or rise) through a box all the way round the loop: rain, snow, embers."""
    x0, y0, x1, y1 = a["box"]; n = a.get("n", 9); rnd = random.Random(a.get("seed", 21)); life = a.get("life", 0.5)
    items = [(i / n + rnd.uniform(0, 0.04), x0 + (x1 - x0) * ((i * 0.618 + rnd.uniform(0, 0.08)) % 1.0), rnd.uniform(0.8, 1.2)) for i in range(n)]
    for b, x, sz in items:
        def draw(k, bb, age, x=x, sz=sz):
            y = y1 + (y0 - y1) * age if rising else y0 + (y1 - y0) * age
            shape(x + a.get("wave", 0) * math.sin(age * TAU), y, sz, age, smoothstep(0, 0.12, age) * (1 - smoothstep(0.85, 1, age)))
        particles([b], life, p, draw)

def fx_rain(fx, pose, p, a, spec):
    drift(fx, a, p, lambda x, y, s, age, al: tear(fx, x, y, a.get("size", 20) * s, 0.0, alpha=al))

def fx_snow(fx, pose, p, a, spec):
    drift(fx, {"wave": 22, "life": 0.9, **a}, p, lambda x, y, s, age, al: fx.sticker(path_circle(x, y, 13 * s * FXS), (0.86, 0.94, 1.0), line=4, border=6, alpha=al))

def fx_embers(fx, pose, p, a, spec):
    drift(fx, {"wave": 16, "life": 0.6, **a}, p, lambda x, y, s, age, al: fx.sticker(path_circle(x, y, 13 * s * (1 - 0.5 * age) * FXS), (1.0, 0.62 - 0.25 * age, 0.1), line=4, border=6, alpha=al), rising=True)

def fx_popcorn(fx, pose, p, a, spec):
    """Kernels that jump out of the bucket and drop back."""
    ox, oy = a["at"]; rnd = random.Random(8); n = a.get("n", 7)
    for i in range(n):
        dx, h, r = rnd.uniform(-150, 150), rnd.uniform(110, 210), rnd.uniform(15, 21)
        def draw(k, b, age, dx=dx, h=h, r=r):
            x = ox + dx * age; y = oy - h * 4 * age * (1 - age) + 40 * age
            fx.sticker(lambda c: [(c.new_sub_path(), c.arc(x + r * 0.6 * math.cos(q + age * 5), y + r * 0.6 * math.sin(q + age * 5), r * 0.72, 0, TAU)) for q in (0, 2.1, 4.2)], (1.0, 0.95, 0.72), line=4, border=7, alpha=smoothstep(0, 0.1, age) * (1 - smoothstep(0.86, 1, age)))
        particles([i / n], 0.45, p, draw)

FX = {k[3:]: v for k, v in globals().items() if k.startswith("fx_") and k not in ("fx_glint", "fx_orbit")}

def play(spec):
    cache = {}
    def frame(base, i, p):
        pose = body_pose(spec, p)
        add_parts(spec, pose, p, cache)
        body = render(base, pose)
        for g in spec.get("glint", []): body = fx_glint(None, body, p, g)
        back, front = Fx(), Fx()
        orbit_front = []
        for kind, a in spec.get("back", []):
            FX[kind](back, pose, p, a, spec)
        for kind, a in spec.get("fx", []):
            if kind == "orbit":
                for z, x, y, s in sorted(fx_orbit(front, pose, p, a, spec)):
                    tgt = front if z >= 0 else back
                    star(tgt, x, y, a.get("size", 26) * s, rot=TAU * p, colour=a.get("colour", (1.0, 0.8, 0.15))) if a.get("kind", "star") == "star" else sparkle(tgt, x, y, a.get("size", 26) * s)
                continue
            FX[kind](front, pose, p, a, spec)
        return compose(front.array(), body, back.array())
    return frame

def laugh(spec):
    # kept for the first sticker's spec; same as a play() spec
    return play(spec)
