"""The lines of the building tree (Rada Osady): a gilded moulding with oak leaves and a vine, and an emerald boss, made by the local style model on a blue background.
Cuts the blue out and makes the branch a strip that repeats without a seam.   listwa.py <branch picture> <boss picture>"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[2] / 'public/assets/ui/rada'


def cut(path):
    c = np.asarray(Image.open(path).convert('RGB')).astype(float)
    bg = np.median(np.concatenate([c[:20].reshape(-1, 3), c[-20:].reshape(-1, 3)]), 0)
    over = c[..., 2] - np.maximum(c[..., 0], c[..., 1])  # how blue: the gold and the leaves never are
    a = 1 - np.clip((over / (bg[2] - max(bg[0], bg[1])) - .08) / .72, 0, 1)
    f = np.clip((c - bg * (1 - a[..., None])) / np.maximum(a, .05)[..., None], 0, 255)
    f[..., 2] = np.minimum(f[..., 2], np.maximum(f[..., 0], f[..., 1]))
    return np.dstack([f, a * 255])


branch = cut(sys.argv[1])
rows = np.where((branch[..., 3] > 60).sum(1) > 3)[0]
wood = np.average(np.arange(branch.shape[0]), weights=((branch[..., 0] > branch[..., 1] * 1.12) * branch[..., 3]).sum(1))
half = int(max(wood - rows[0], rows[-1] - wood)) + 2
s = branch[int(wood) - half:int(wood) + half]
p = s / 255 * np.dstack([s[..., 3:] / 255] * 3 + [np.ones_like(s[..., 3:])])  # premultiplied
M = 26  # the two ends melt together over this many pixels: take the pair of places that look most alike
best = min((float(((p[:, a:a + M] - p[:, b:b + M]) ** 2).mean()), a, b) for a in range(130, 420, 2) for b in range(850, p.shape[1] - 130 - M, 2))
_, a, b = best
t = p[:, a:b].copy()
k = np.linspace(0, 1, M)[None, :, None]
t[:, :M] = p[:, b:b + M] * (1 - k) + p[:, a:a + M] * k
al = t[..., 3:]
t = np.dstack([t[..., :3] / np.maximum(al, .003), al])
im = Image.fromarray((np.clip(t, 0, 1) * 255).round().astype('uint8'), 'RGBA')
H = 72
im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
im.save(OUT / 'galaz.webp', quality=88, method=6)
g = Image.fromarray(cut(sys.argv[2]).round().astype('uint8'), 'RGBA')
g = g.crop(g.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
n = max(g.size)
sq = Image.new('RGBA', (n, n), (0, 0, 0, 0))
sq.paste(g, ((n - g.width) // 2, (n - g.height) // 2))
sq.resize((112, 112), Image.LANCZOS).save(OUT / 'wezel.webp', quality=88, method=6)
print('branch', im.size, 'seam', best)
