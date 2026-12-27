# The empty boots slot came out with a half-transparent socket (the panel shone through it, so it looked lighter than the other four):
# lays the socket on the dark velvet of the armour slot and lifts the ghost of the boots to the level of the other pictures.
# Works on the first version of the file: git show 33e85277:public/assets/ikony/sloty/boots.webp > <in.webp>
# Usage: python3 scripts/assets/slot_buty.py <in.webp>
import sys
from math import hypot
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGBA')
S = im.width
VELVET, LIFT = (6, 18, 16), 1.9
clamp = lambda v, lo=0.0, hi=1.0: max(lo, min(hi, v))
for y in range(S):
    for x in range(S):
        socket = clamp((0.78 - hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2)) / 0.05)
        if not socket:
            continue
        *rgb, a = im.getpixel((x, y))
        # The velvet is teal and the boots are gold: red over blue tells them apart.
        gold = clamp((rgb[0] - rgb[2] + 2) / 14) * clamp((a - 90) / 120)
        new = [VELVET[i] * (1 - gold) + min(255, rgb[i] * LIFT) * gold for i in range(3)]
        im.putpixel((x, y), (*(round(rgb[i] * (1 - socket) + new[i] * socket) for i in range(3)), round(a + (253 - a) * socket)))
im.save('public/assets/ikony/sloty/boots.webp', quality=90, method=6)
