# Frames 0, 3, 6, 9, 12, 14 of each sticker in rows, for a look.
import sys
from PIL import Image
ids = sys.argv[2:]; out = sys.argv[1]
cols = [0, 2, 4, 6, 8, 10, 12, 14]; S = 150
sh = Image.new("RGB", (len(cols) * S, len(ids) * S), (214, 218, 226))
for r, sid in enumerate(ids):
    strip = Image.open(f"out/{sid}.webp").convert("RGBA")
    for c, f in enumerate(cols):
        fr = strip.crop((f * 384, 0, f * 384 + 384, 384)).resize((S, S), Image.LANCZOS)
        sh.paste(fr, (c * S, r * S), fr)
sh.save(out)
