# zgrid.py out.png x0 y0 x1 y1 id... : the same crop of several canvases side by side, 32 px grid labelled
import sys
from PIL import Image, ImageDraw
out, x0, y0, x1, y1 = sys.argv[1], *map(int, sys.argv[2:6]); ids = sys.argv[6:]
W = 600; k = W / (x1 - x0); H = round((y1 - y0) * k)
sh = Image.new("RGB", (W * min(3, len(ids)), H * ((len(ids) + 2) // 3)))
for i, n in enumerate(ids):
    can = Image.open(f"base/{n}.png")
    v = Image.new("RGBA", can.size, (70, 74, 84, 255)); v.alpha_composite(can)
    v = v.crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(v)
    for g in range(0, 1025, 32):
        if x0 <= g <= x1:
            X = (g - x0) * k; d.line([(X, 0), (X, H)], fill=(255, 255, 0, 70) if g % 128 else (255, 80, 80, 200))
            if g % 64 == 0: d.text((X + 2, 2), str(g), fill=(255, 255, 0))
        if y0 <= g <= y1:
            Y = (g - y0) * k; d.line([(0, Y), (W, Y)], fill=(255, 255, 0, 70) if g % 128 else (255, 80, 80, 200))
            if g % 64 == 0: d.text((2, Y + 2), str(g), fill=(255, 255, 0))
    d.text((W - 120, H - 14), n, fill=(255, 255, 255))
    sh.paste(v.convert("RGB"), ((i % 3) * W, (i // 3) * H))
sh.save(out)
