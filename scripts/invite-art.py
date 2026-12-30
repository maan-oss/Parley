#!/usr/bin/env python3
"""Parley's animated invites' paintings (lib/invite-scenes.ts), from the large ones into the sizes each place draws: the website's
public/plan-covers (52 and on) and public/invites, and the app's assets. Prints each one's tint and ground (plan-parts.tsx).
Run: python3 scripts/invite-art.py <folder of enlarged paintings> <folder of the paintings as made>"""
import os, sys, colorsys
from PIL import Image
big, raw = sys.argv[1:3]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
C, I, A = (os.path.join(here, p) for p in ('public/plan-covers', 'public/invites', 'native/android/app/src/main/assets'))
os.makedirs(f'{A}/invites', exist_ok=True)
tints, grounds = [], []
def save(im, path, q): im.save(path, quality=q, method=6)
for k, n in enumerate(('palace', 'haldi', 'diwali', 'garba', 'eid', 'party', 'birthday')):
    i = 52 + k; im = Image.open(f'{big}/{n}-back.png').convert('RGB'); w, h = im.size
    full = im.resize((1350, 2400), Image.LANCZOS)
    save(full, f'{C}/{i}.webp', 82); save(full, f'{A}/plan-covers/{i}.webp', 80)
    t = int(h * 0.16); cut = im.crop((0, t, w, t + int(w * 4 / 3)))
    save(cut.resize((1080, 1440), Image.LANCZOS), f'{C}/m{i}.webp', 82)
    for d in (C, f'{A}/plan-covers'): save(cut.resize((330, 440), Image.LANCZOS), f'{d}/t{i}.webp', 82)
    px = list(full.resize((8, 8), Image.BOX).crop((0, 3, 8, 8)).getdata()); r, g, b = (sum(p[c] for p in px) / len(px) / 255 for c in range(3))
    hh, s, v = colorsys.rgb_to_hsv(r, g, b); s = min(.82, s * 1.2 + .1) if s > .07 else s; v = min(.5, max(.3, v))
    tints.append('#%02x%02x%02x' % tuple(round(x * 255) for x in colorsys.hsv_to_rgb(hh, s, v)))
    grounds.append('#%02x%02x%02x' % tuple(round(x * .6) for x in full.resize((1, 1), Image.BOX).getpixel((0, 0))))
d = Image.open(f'{big}/doors.png').convert('RGB'); w, h = d.size
for side, x in (('l', 0), ('r', w // 2)):
    save(d.crop((x, 0, x + w // 2, h)).resize((720, 2560), Image.LANCZOS), f'{I}/door-{side}.webp', 80)
g = Image.open(f'{raw}/garland.webp').convert('RGBA') if os.path.exists(f'{raw}/garland.webp') else None
if g:
    for name, box in (('flower-o', (252, 304)), ('flower-y', (307, 358))):
        p = g.crop((0, box[0], g.width, box[1])); bb = p.getbbox(); s = max(bb[2] - bb[0], 60); cx = (bb[0] + bb[2]) // 2
        q = Image.new('RGBA', (s, s)); q.paste(p.crop((cx - s // 2, 0, cx - s // 2 + s, p.height)), (0, (s - p.height) // 2))
        # Its neighbours' edges, above and below, rounded off.
        import numpy as np
        a = np.array(q).astype(float); yy, xx = np.mgrid[:s, :s]; r = np.hypot(xx - s / 2 + .5, (yy - s / 2 + .5) * s / 54); a[..., 3] *= np.clip((s / 2 - r) / 2.5, 0, 1)
        Image.fromarray(a.astype('uint8'), 'RGBA').resize((128, 128), Image.LANCZOS).save(f'{I}/{name}.webp', quality=88, method=6)
    t = g.crop((0, 452, g.width, 560)); bb = t.getbbox(); t.crop(bb).resize(((bb[2] - bb[0]) * 2, (bb[3] - bb[1]) * 2), Image.LANCZOS).save(f'{I}/tassel.webp', quality=88, method=6); print('tassel', bb)
print('tints', tints); print('grounds', grounds)
