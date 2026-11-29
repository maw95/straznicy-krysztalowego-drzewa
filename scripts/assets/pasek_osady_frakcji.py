"""Faction-coloured gems in the settlement's bottom bar (ui/pasek_osady.webp) -> ui/pasek_osady_<faction>.webp (0 CU).
The same hues as the corner ornaments (rogi_frakcji.py): only the blue gem pixels change, gold and wood stay. Run from the repo root."""
import colorsys
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from rogi_frakcji import GEMS  # noqa: E402

src = Image.open('public/assets/ui/pasek_osady.webp').convert('RGBA')
px = src.load()
# The gem pixels once (the bar is large), with their saturation and brightness.
gems = []
for y in range(src.height):
    for x in range(src.width):
        r, g, b, a = px[x, y]
        if not a:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        # The pale faces of the small crystals are only slightly blue: a lower saturation threshold than the corners, but not the dark band.
        if 0.5 < h < 0.75 and s > 0.1 and v > 0.3:
            gems.append((x, y, s, v, a))

for fid, (hue, sat, val) in GEMS.items():
    im = src.copy()
    out = im.load()
    for x, y, s, v, a in gems:
        # Pale pixels get a little more colour, so the small crystals read as the faction's colour too.
        r, g, b = colorsys.hsv_to_rgb(hue / 360, min(1, max(s, 0.25 if s < 0.3 else s) * sat), min(1, v * val))
        out[x, y] = (round(r * 255), round(g * 255), round(b * 255), a)
    im.save(f'public/assets/ui/pasek_osady_{fid}.webp', quality=82, method=6)
    print(fid, os.path.getsize(f'public/assets/ui/pasek_osady_{fid}.webp') // 1024, 'KB')
