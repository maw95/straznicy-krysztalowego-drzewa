"""The lines of the building tree (Rada Osady): for every faction a thin rod of its own material and a boss with its gem, made by the local style model on a
plain blue or green background. Cuts the background out and makes the rod a strip that repeats without a seam.
  listwa.py <list.json>    list: {"dawn": ["blue", "rod.jpg", "boss.jpg"], ...}"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'public/assets/ui/rada'
M = 20  # the two ends of the strip melt together over this many pixels


def cut(path, colour):
    c = np.asarray(Image.open(path).convert('RGB')).astype(float)
    k = 'red green blue'.split().index(colour)
    rest = [i for i in range(3) if i != k]
    bg = np.median(np.concatenate([c[:20].reshape(-1, 3), c[-20:].reshape(-1, 3)]), 0)
    over = c[..., k] - c[..., rest].max(-1)
    a = 1 - np.clip((over / (bg[k] - bg[rest].max()) - .1) / .6, 0, 1)
    f = np.clip((c - bg * (1 - a[..., None])) / np.maximum(a, .05)[..., None], 0, 255)
    rim = a < .98
    f[rim, k] = np.minimum(f[rim, k], f[rim][:, rest].max(-1))
    return np.dstack([f, a * 255])


def strip(path, colour):
    b = cut(path, colour)
    solid = b[..., 3] > 128
    cols = np.where(solid.any(0))[0]
    x0, x1 = cols[0] + 90, cols[-1] - 90  # without the ends of the rod
    rows = np.where(solid[:, x0:x1].mean(1) > .5)[0]
    b = b[rows[0]:rows[-1] + 1]
    p = b / 255
    best = min((float(((p[:, i:i + M, :3] - p[:, j:j + M, :3]) ** 2).mean()), i, j) for i in range(x0, x0 + 260, 2) for j in range(max(i + 420, x1 - 420), x1 - M, 2))
    _, i, j = best
    t = p[:, i:j].copy()
    k = np.linspace(0, 1, M)[None, :, None]
    t[:, :M] = p[:, j:j + M] * (1 - k) + p[:, i:i + M] * k
    t[..., 3] = 1
    im = Image.fromarray((np.clip(t, 0, 1) * 255).round().astype('uint8'), 'RGBA').convert('RGB')
    return im.resize((round(im.width * 40 / im.height), 40), Image.LANCZOS), best[0]


def boss(path, colour):
    g = Image.fromarray(cut(path, colour).round().astype('uint8'), 'RGBA')
    g = g.crop(g.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
    n = max(g.size)
    sq = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    sq.paste(g, ((n - g.width) // 2, (n - g.height) // 2))
    return sq.resize((84, 84), Image.LANCZOS)


if __name__ == '__main__':
    for f, (colour, rod, knob) in json.load(open(sys.argv[1])).items():
        im, seam = strip(rod, colour)
        im.save(OUT / f'listwa_{f}.webp', quality=88, method=6)
        boss(knob, colour).save(OUT / f'wezel_{f}.webp', quality=88, method=6)
        print(f, im.size, round(seam, 4))
