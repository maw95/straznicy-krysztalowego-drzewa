"""The symbol of armour beside the swords, the heart and the bolt (public/assets/cards/stats/): a flat dark shield with an inner line and a boss, only a shape (the game fills it).
Usage: ~/lokalne-wideo/venv/bin/python scripts/assets/ikona_pancerza.py -> public/assets/cards/stats/armor.png"""
import numpy as np
from PIL import Image, ImageDraw

K, W, H = 8, 142, 160


def shield(inset):
    """The outline: two small curves at the top meeting in a tip, straight sides, a pointed bottom."""
    top, side, mid = 14 + inset, 6 + inset, W / 2
    half = mid - side
    t = np.linspace(0, 1, 40)
    right = [(mid + half * u, top + 12 * np.sin(np.pi * u) * (1 - .25 * u) - 8 * (1 - u) ** 3 - 2 * u) for u in t]
    low = H - 4 - inset * 1.45
    right += [(mid + half * (1 - u ** 2.3), 62 + (low - 62) * u) for u in t]
    return [(x * K, y * K) for x, y in right + [(W - x, y) for x, y in reversed(right)]]


m = Image.new('L', (W * K, H * K), 0)
d = ImageDraw.Draw(m)
d.polygon(shield(0), fill=255)
d.polygon(shield(11), fill=0)
d.polygon(shield(19), fill=255)
cx, cy, a, b = W / 2 * K, 74 * K, 17 * K, 27 * K                     # a lozenge cut out in the middle, with a smaller one inside
d.polygon([(cx, cy - b), (cx + a, cy), (cx, cy + b), (cx - a, cy)], fill=0)
a, b = a * .5, b * .5
d.polygon([(cx, cy - b), (cx + a, cy), (cx, cy + b), (cx - a, cy)], fill=255)
m = m.resize((W, H), Image.LANCZOS)
out = Image.new('RGBA', (W, H), (43, 26, 12, 0)); out.putalpha(m)
out.save('public/assets/cards/stats/armor.png', optimize=True)
