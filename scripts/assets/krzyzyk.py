"""The ornate close cross (sheet asset in assets.json, "ui/krzyzyk"): cuts one of six (3 x 2) and writes it in bone and, recoloured, in onyx.
Usage: python3 scripts/assets/krzyzyk.py <sheet.png> <1-6>"""
import colorsys
import sys
from PIL import Image

SIZE = 128
sheet, k = Image.open(sys.argv[1]).convert('RGBA'), int(sys.argv[2]) - 1
w, h = sheet.width // 3, sheet.height // 2
cell = sheet.crop((k % 3 * w, k // 3 * h, k % 3 * w + w, k // 3 * h + h))
cell = cell.crop(cell.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
side = max(cell.size)
bone = Image.new('RGBA', (side, side))
bone.paste(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
bone = bone.resize((SIZE, SIZE), Image.LANCZOS)
bone.save('public/assets/ui/krzyzyk_kosc.webp', quality=92, method=6)
onyx = bone.copy()
px = onyx.load()
for y in range(SIZE):
    for x in range(SIZE):
        r, g, b, a = px[x, y]
        if not a:
            continue
        _, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        t = max(0, min(1, (0.62 - s) / 0.18))  # 1: bone, 0: gold (stays)
        light = max(0, v - 0.55)
        dark = (38 + 70 * light, 30 + 58 * light, 24 + 48 * light)
        px[x, y] = tuple(int(c * (1 - t) + d * (0.55 + 0.6 * v) * t) for c, d in zip((r, g, b), dark)) + (a,)
onyx.save('public/assets/ui/krzyzyk_onyks.webp', quality=92, method=6)
