"""The rings around the buildings in the tree (Rada Osady), one per faction, made by the local style model on a plain blue or green background.
Cuts the background out and fits the picture so that the rings are of one size around the picture of the building; horns, crowns and rays may stand out.
  obrecze.py <list.json>    list: {"horde": ["green", "ring.jpg"], ...}"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / 'public/assets/ui/rada'
SIZE = 384  # the picture is 1.5 times the medallion (256 px = 112 px on the screen)
ACROSS = 232  # the band of every ring is about this wide across ...
HOLE = (150, 184)  # ... as long as the hole stays within these limits (the picture of the building is a circle of 194)


def cut(path, colour):
    c = np.asarray(Image.open(path).convert('RGB')).astype(float)
    k = 'red green blue'.split().index(colour)
    rest = [i for i in range(3) if i != k]
    bg = np.median(np.concatenate([c[:20].reshape(-1, 3), c[-20:].reshape(-1, 3)]), 0)
    share = (c[..., k] - c[..., rest].max(-1)) / np.maximum(c[..., k], 40)  # how much of the pixel is background, also where a shadow falls on it
    full = (bg[k] - bg[rest].max()) / bg[k]
    a = 1 - np.clip((share / full - .22) / .5, 0, 1)
    f = c.copy()
    f[..., k] = np.minimum(f[..., k], f[..., rest].max(-1) * (1.04 if colour == 'green' else 1))  # no green or blue light on the metal
    return Image.fromarray(np.dstack([f, a * 255]).round().astype('uint8'), 'RGBA'), a


def ring(path, colour):
    im, a = cut(path, colour)
    m = Image.fromarray(((a < .5) * 255).astype('uint8')).copy()
    h = im.height // 2
    ImageDraw.floodfill(m, (im.width // 2, h), 128)
    ys, xs = np.where(np.asarray(m) == 128)
    x0, x1, y0, y1 = (*np.percentile(xs, (.2, 99.8)), *np.percentile(ys, (.2, 99.8)))
    hole = (x1 - x0 + y1 - y0) / 2
    row = np.where(a[int((y0 + y1) / 2) + 40] > .5)[0]  # the band itself, below the ornaments of the sides
    k = np.clip(ACROSS * hole / (row[-1] - row[0]), *HOLE) / hole
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    s = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    s.paste(im, (round(SIZE / 2 - (x0 + x1) / 2 * k), round(SIZE / 2 - (y0 + y1) / 2 * k)))
    return s, hole * k


if __name__ == '__main__':
    for f, (colour, path) in json.load(open(sys.argv[1])).items():
        im, hole = ring(path, colour)
        im.save(OUT / f'ring_{f}.webp', quality=88, method=6)
        print(f, 'hole', round(hole), 'box', im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
