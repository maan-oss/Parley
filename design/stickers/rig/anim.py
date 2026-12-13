# Parley's sticker animator: one drawn picture of a sticker (base/<id>.png, a 1024 px working canvas from cut.py) moved
# into a 16-frame loop that starts and ends on the drawn pose. The body is moved as a whole (bounce, sway, squash and
# stretch about its feet) and in parts (a waving arm, a nodding head, a mouth opening) by soft local warps, so every frame
# is the same drawing and nothing jumps; what flies around it (tears, hearts, sparks, Z's, confetti) is drawn here with
# cairo in the stickers' own style: a dark outline and a white sticker border.
import math, numpy as np, cairo
from PIL import Image
from scipy import ndimage

W = 1024
N = 16
TAU = math.pi * 2
INK = (0.17, 0.10, 0.17)          # the dark outline the stickers are drawn with
LINE = 6.0                        # its width at 1024 px
BORDER = 10.0                     # the white sticker border round an effect, beyond its outline
FXS = 1.75                        # effects are drawn this much larger than their specs say: stickers are seen small

# ---------- easing ----------
def clamp01(x): return max(0.0, min(1.0, x))
def smoothstep(a, b, x):
    t = clamp01((x - a) / (b - a)) if b != a else float(x >= b)
    return t * t * (3 - 2 * t)
def ease_out(t): t = clamp01(t); return 1 - (1 - t) ** 3
def ease_in_out(t): t = clamp01(t); return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2
def ease_out_back(t, s=1.7): t = clamp01(t) - 1; return 1 + (s + 1) * t ** 3 + s * t ** 2
def wave(p, cycles=1, phase=0.0): return math.sin(TAU * (p * cycles + phase))
def env(t, a, b, c, d):
    """0 before a, up to 1 by b, held to c, down to 0 by d."""
    if t <= a or t >= d: return 0.0
    if t < b: return ease_out((t - a) / (b - a))
    if t <= c: return 1.0
    return 1 - ease_in_out((t - c) / (d - c))
def bump(p, at, width):
    """A smooth hump centred on `at` (loop phase, wrapping), `width` wide."""
    d = (p - at + 0.5) % 1.0 - 0.5
    return math.exp(-(d / (width / 2.5)) ** 2)

# ---------- images ----------
def load(path):
    a = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255.0
    a[..., :3] *= a[..., 3:4]
    return a

def to_image(a, size=None):
    a = np.clip(a, 0, 1)
    rgb = np.where(a[..., 3:4] > 1e-4, a[..., :3] / np.maximum(a[..., 3:4], 1e-4), 0)
    out = np.concatenate([rgb, a[..., 3:4]], -1)
    im = Image.fromarray((out * 255 + 0.5).astype(np.uint8), "RGBA")
    if size and size != im.width:
        im = im.convert("RGBa").resize((size, size), Image.LANCZOS).convert("RGBA")
    return im

def over(top, bottom):
    return top + bottom * (1 - top[..., 3:4])

# ---------- soft regions ----------
YY, XX = np.mgrid[0:W, 0:W].astype(np.float32)

def ellipse(cx, cy, rx, ry, feather=40.0, rot=0.0):
    c, s = math.cos(rot), math.sin(rot)
    dx, dy = XX - cx, YY - cy
    u, v = (dx * c + dy * s) / rx, (-dx * s + dy * c) / ry
    r = np.sqrt(u * u + v * v)
    k = feather / max(rx, ry)
    return np.clip((1 + k - r) / (2 * k), 0, 1) ** 1.5

def below(y, feather=60.0):   # 1 under y, 0 over it
    return np.clip((YY - y) / feather + 0.5, 0, 1)
def above(y, feather=60.0):
    return 1 - below(y, feather)
def far_from(px, py, r0, r1):  # 0 near the point, 1 from r1 out: keeps a joint attached
    d = np.sqrt((XX - px) ** 2 + (YY - py) ** 2)
    return np.clip((d - r0) / (r1 - r0), 0, 1)

# ---------- the rig ----------
class Pose:
    """One frame's movement: a whole-body transform about the feet and local warps, applied to the drawing."""
    def __init__(self, foot=(512, 900)):
        self.foot = foot
        self.dx = self.dy = 0.0
        self.rot = 0.0          # degrees, about the feet
        self.sx = self.sy = 1.0
        self.warps = []         # (kind, params, weight)
    def turn(self, px, py, deg, weight): self.warps.append(("rot", (px, py, math.radians(deg)), weight)); return self
    def grow(self, cx, cy, sx, sy, weight): self.warps.append(("scale", (cx, cy, sx, sy), weight)); return self
    def shift(self, dx, dy, weight): self.warps.append(("move", (dx, dy), weight)); return self

def render(base, pose):
    """Backward-map every output pixel to the drawing through the pose."""
    fx, fy = pose.foot
    # undo the whole-body move: translate, then rotate and scale about the feet
    x = XX - pose.dx - fx
    y = YY - pose.dy - fy
    a = math.radians(-pose.rot)
    c, s = math.cos(a), math.sin(a)
    x, y = x * c - y * s, x * s + y * c
    x = x / pose.sx + fx
    y = y / pose.sy + fy
    # undo the local warps, last first
    for kind, p, w in reversed(pose.warps):
        if kind == "rot":
            px, py, ang = p
            ang = -ang * w
            c, s = np.cos(ang), np.sin(ang)
            dx, dy = x - px, y - py
            x, y = px + dx * c - dy * s, py + dx * s + dy * c
        elif kind == "scale":
            cx, cy, sx, sy = p
            kx = 1 + (1 / sx - 1) * w
            ky = 1 + (1 / sy - 1) * w
            x, y = cx + (x - cx) * kx, cy + (y - cy) * ky
        else:
            dx, dy = p
            x, y = x - dx * w, y - dy * w
    out = np.empty_like(base)
    for ch in range(4):
        out[..., ch] = ndimage.map_coordinates(base[..., ch], [y, x], order=1, mode="constant", cval=0.0)
    return out

# ---------- effects (cairo) ----------
class Fx:
    def __init__(self):
        self.surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, W)
        self.c = cairo.Context(self.surf)
        self.c.set_line_join(cairo.LINE_JOIN_ROUND)
        self.c.set_line_cap(cairo.LINE_CAP_ROUND)
    def array(self):
        self.surf.flush()
        buf = np.ndarray((W, W, 4), np.uint8, self.surf.get_data()).astype(np.float32) / 255.0
        return buf[..., [2, 1, 0, 3]].copy()   # premultiplied BGRA -> RGBA

    # draw a closed path built by `shape(c)`: white border, fill, outline, then an optional highlight
    def sticker(self, shape, fill, line=LINE, border=BORDER, alpha=1.0, highlight=None, grad=None):
        c = self.c
        if alpha <= 0.01: return
        c.push_group()
        shape(c); c.set_source_rgb(1, 1, 1); c.set_line_width(line + 2 * border); c.stroke()
        shape(c)
        if grad: c.set_source(grad)
        else: c.set_source_rgb(*fill)
        c.fill_preserve()
        c.set_source_rgb(*INK); c.set_line_width(line); c.stroke()
        if highlight: highlight(c)
        c.pop_group_to_source(); c.paint_with_alpha(alpha)

def path_heart(x, y, r, rot=0.0):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r)
        c.move_to(0, 0.95)
        c.curve_to(-0.15, 0.80, -1.05, 0.25, -1.05, -0.30)
        c.curve_to(-1.05, -0.78, -0.62, -1.02, -0.32, -1.0)
        c.curve_to(-0.12, -0.98, 0.0, -0.80, 0.0, -0.62)
        c.curve_to(0.0, -0.80, 0.12, -0.98, 0.32, -1.0)
        c.curve_to(0.62, -1.02, 1.05, -0.78, 1.05, -0.30)
        c.curve_to(1.05, 0.25, 0.15, 0.80, 0.0, 0.95)
        c.close_path(); c.restore()
    return f

def path_drop(x, y, r, angle=0.0):
    """A teardrop, its point toward `angle` (radians; 0 points up)."""
    def f(c):
        c.save(); c.translate(x, y); c.rotate(angle); c.scale(r, r)
        c.move_to(0, -1.55)
        c.curve_to(0.45, -0.85, 1.0, -0.25, 1.0, 0.25)
        c.arc(0, 0.25, 1.0, 0, math.pi)
        c.curve_to(-1.0, -0.25, -0.45, -0.85, 0, -1.55)
        c.close_path(); c.restore()
    return f

def path_star(x, y, r, points=5, inner=0.5, rot=0.0, round_=0.0):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot)
        for i in range(points * 2):
            rr = r if i % 2 == 0 else r * inner
            a = -math.pi / 2 + i * math.pi / points
            px, py = rr * math.cos(a), rr * math.sin(a)
            (c.move_to if i == 0 else c.line_to)(px, py)
        c.close_path(); c.restore()
    return f

def path_sparkle(x, y, r, rot=0.0):
    """A four-point twinkle with concave sides."""
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot)
        k = 0.22
        c.move_to(0, -r)
        c.curve_to(r * k, -r * k, r * k, -r * k, r, 0)
        c.curve_to(r * k, r * k, r * k, r * k, 0, r)
        c.curve_to(-r * k, r * k, -r * k, r * k, -r, 0)
        c.curve_to(-r * k, -r * k, -r * k, -r * k, 0, -r)
        c.close_path(); c.restore()
    return f

def path_circle(x, y, r):
    def f(c): c.new_sub_path(); c.arc(x, y, r, 0, TAU)
    return f

def path_rrect(x, y, w, h, r, rot=0.0):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot)
        x0, y0 = -w / 2, -h / 2
        c.new_sub_path()
        c.arc(x0 + w - r, y0 + r, r, -math.pi / 2, 0); c.arc(x0 + w - r, y0 + h - r, r, 0, math.pi / 2)
        c.arc(x0 + r, y0 + h - r, r, math.pi / 2, math.pi); c.arc(x0 + r, y0 + r, r, math.pi, 1.5 * math.pi)
        c.close_path(); c.restore()
    return f

def path_z(x, y, s, rot=0.0):
    def f(c):
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
        c.move_to(-0.55, -0.6); c.line_to(0.6, -0.6); c.line_to(0.6, -0.38); c.line_to(-0.18, 0.38)
        c.line_to(0.62, 0.38); c.line_to(0.62, 0.6); c.line_to(-0.62, 0.6); c.line_to(-0.62, 0.38)
        c.line_to(0.16, -0.38); c.line_to(-0.55, -0.38); c.close_path(); c.restore()
    return f

# strokes (lines, not shapes): drawn with a white border too
def stroke_lines(fx, segs, colour=INK, width=7.0, border=8.0, alpha=1.0):
    width *= 1.45; border *= 1.2
    c = fx.c
    if alpha <= 0.01: return
    c.push_group()
    for col, wd in (((1, 1, 1), width + 2 * border), (colour, width)):
        c.set_source_rgb(*col); c.set_line_width(wd)
        for seg in segs:
            c.move_to(*seg[0])
            if len(seg) == 2: c.line_to(*seg[1])
            else: c.curve_to(*seg[1], *seg[2], *seg[3])
            c.stroke()
    c.pop_group_to_source(); c.paint_with_alpha(alpha)

def radial(x, y, r, inner, outer):
    g = cairo.RadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.1)
    g.add_color_stop_rgb(0, *inner); g.add_color_stop_rgb(1, *outer)
    return g

def shine(x, y, r):
    def f(c):
        c.save(); c.set_source_rgba(1, 1, 1, 0.9)
        c.translate(x, y); c.rotate(-0.6); c.scale(r * 0.28, r * 0.16)
        c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore()
    return f

# ready-made effect pieces
def heart(fx, x, y, r, rot=0.0, alpha=1.0, colour=(1.0, 0.27, 0.42)):
    r *= FXS
    light = tuple(min(1, v + 0.25) for v in colour)
    fx.sticker(path_heart(x, y, r, rot), colour, alpha=alpha, grad=radial(x, y, r, light, colour),
               highlight=shine(x - r * 0.45, y - r * 0.45, r), line=max(4.0, r * 0.11), border=max(6.0, r * 0.2))

def tear(fx, x, y, r, angle=0.0, alpha=1.0):
    r *= FXS * 0.85
    fx.sticker(path_drop(x, y, r, angle), (0.45, 0.78, 0.98), alpha=alpha,
               grad=radial(x, y, r * 1.2, (0.78, 0.95, 1.0), (0.32, 0.68, 0.96)),
               highlight=shine(x - r * 0.35 * math.cos(angle), y - r * 0.2, r), line=max(3.5, r * 0.16), border=max(5.0, r * 0.3))

def sparkle(fx, x, y, r, rot=0.0, alpha=1.0, colour=(1.0, 0.82, 0.2)):
    r *= FXS
    fx.sticker(path_sparkle(x, y, r, rot), colour, alpha=alpha, line=max(3.0, r * 0.1), border=max(5.0, r * 0.2))

def star(fx, x, y, r, rot=0.0, alpha=1.0, colour=(1.0, 0.8, 0.15)):
    r *= FXS
    light = (1.0, 0.95, 0.6)
    fx.sticker(path_star(x, y, r, 5, 0.5, rot), colour, alpha=alpha, grad=radial(x, y, r, light, colour), line=max(3.5, r * 0.1), border=max(5.0, r * 0.2))

def zee(fx, x, y, s, rot=0.0, alpha=1.0, colour=(0.38, 0.47, 0.95)):
    s *= FXS
    fx.sticker(path_z(x, y, s, rot), colour, alpha=alpha, line=max(3.5, s * 0.08), border=max(6.0, s * 0.14))

def confetti(fx, x, y, w, h, rot, colour, alpha=1.0):
    w *= FXS; h *= FXS
    fx.sticker(path_rrect(x, y, w, h, min(w, h) * 0.35, rot), colour, alpha=alpha, line=4.5, border=6.5)

# ---------- a sticker ----------
def build(base_path, frames_fn, out_prefix, sizes=(384, 512), still=256):
    """frames_fn(base, i, p) -> premultiplied RGBA frame (1024). Writes <prefix>.webp strips and a still."""
    base = load(base_path)
    frames = [frames_fn(base, i, i / N) for i in range(N)]
    ims = {}
    for sz in sizes:
        strip = Image.new("RGBA", (sz * N, sz), (0, 0, 0, 0))
        for i, f in enumerate(frames):
            strip.paste(to_image(f, sz), (i * sz, 0))
        ims[sz] = strip
    return frames, ims

def compose(*layers):
    """Layers front to back."""
    out = np.zeros((W, W, 4), np.float32)
    for l in reversed(layers):
        out = over(l, out) if l is not None else out
    return out
