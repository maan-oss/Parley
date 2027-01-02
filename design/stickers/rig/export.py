# python3 export.py <repo> : the rendered stickers into public/stickers under the app's ids, at the sizes the app uses.
import sys, os
from PIL import Image
from specs import SPECS
repo = sys.argv[1]
N = 16
def app_id(sid):
    ch, name = sid.split("-", 1)
    if ch == "ziggy": return f"plus-{name}", True
    if ch == "bao": return f"plus-bao-{name}", True
    if ch == "kiko": return f"plus-kiko-{name}", True
    return sid, False
def strip(src, size, out, q):
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    assert w == h * N, (src, im.size)
    if h != size: im = im.resize((size * N, size), Image.LANCZOS)
    im.save(out, "WEBP", quality=q, alpha_quality=90, method=6)
pub = os.path.join(repo, "public/stickers")
total = 0
# only the ones rendered here: a character at a time can be done again
for sid in sorted(k for k in SPECS if os.path.exists(f"out/{k}.webp")):
    aid, plus = app_id(sid)
    strip(f"out/{sid}.webp", 320, f"{pub}/{aid}.webp", 80)
    Image.open(f"out/still/{sid}.webp").save(f"{pub}/still/{aid}.webp", "WEBP", quality=88, alpha_quality=95, method=6)
    total += os.path.getsize(f"{pub}/{aid}.webp")
    if plus:
        strip(f"out/big/{sid}.webp", 448, f"{pub}/big/{aid}.webp", 82)
print("total KB", round(total / 1024))
