# python3 run.py <id> ... -> out/<id>.webp (16 x 384 strip), out/big/<id>.webp (16 x 512), out/still/<id>.webp, preview/<id>-sheet.png
import sys, os
from multiprocessing import Pool
from PIL import Image
from anim import *
import moves
from specs import SPECS

def one(sid):
    frame = moves.play(SPECS[sid])
    base = load(f"base/{sid}.png")
    frames = [frame(base, i, i / N) for i in range(N)]
    for sz, path in ((384, f"out/{sid}.webp"), (512, f"out/big/{sid}.webp")):
        strip = Image.new("RGBA", (sz * N, sz), (0, 0, 0, 0))
        for i, f in enumerate(frames): strip.paste(to_image(f, sz), (i * sz, 0))
        strip.save(path, "WEBP", quality=88, alpha_quality=100, method=6)
    to_image(frames[0], 256).save(f"out/still/{sid}.webp", "WEBP", quality=90, alpha_quality=100, method=6)
    gif = []
    for f in frames:
        im = to_image(f, 384); bg = Image.new("RGBA", im.size, (214, 218, 226, 255)); bg.alpha_composite(im); gif.append(bg.convert("RGB"))
    gif[0].save(f"preview/{sid}.gif", save_all=True, append_images=gif[1:], duration=83, loop=0)
    sheet = Image.new("RGB", (8 * 160, 2 * 160), (214, 218, 226))
    for i, g in enumerate(gif): sheet.paste(g.resize((160, 160)), ((i % 8) * 160, (i // 8) * 160))
    sheet.save(f"preview/{sid}-sheet.png")
    return sid

if __name__ == "__main__":
    os.makedirs("out/big", exist_ok=True); os.makedirs("out/still", exist_ok=True); os.makedirs("preview", exist_ok=True)
    ids = sys.argv[1:]
    with Pool(2) as pool:
        for sid in pool.imap_unordered(one, ids): print(sid, "ok", flush=True)
