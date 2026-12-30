"""The way back of the Storm King's hit, made from his own standing picture (0 CU, no model): every generated way back grew a leg under the cloud.
The blow (the first frames of the packed clip) is kept; then his torn cloud thins out in wisps while the whole standing figure, leaning back, swings to rest.
Run after `lokalne.py pack stormKing_t7 1 - 3 --clip trafienie`:  ~/lokalne-wideo/venv/bin/python scripts/animacje/burza_powrot.py"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

DIR = Path(__file__).resolve().parents[2] / 'public/assets/jednostki/krol_burzy'
KEEP = 4  # frames of the blow taken from the clip
FADE = 5  # frames in which the torn cloud gives way to the figure

meta = json.loads((DIR / 'anim.json').read_text())
box = meta['boxes']['trafienie']
(w, h), (dx, dy) = box['frame'], box['at']
cols, count = meta['cols'], meta['clips']['trafienie']
sheet = Image.open(DIR / 'trafienie.webp').convert('RGBA')
cell = lambda im, i, cw, ch: im.crop((i % cols * cw, i // cols * ch, i % cols * cw + cw, i // cols * ch + ch))
frames = [cell(sheet, i, w, h) for i in range(count)]
sw, sh = meta['frame']
stand = Image.new('RGBA', (w, h))
stand.paste(cell(Image.open(DIR / 'zyje.webp').convert('RGBA'), 0, sw, sh), (dx, dy))


def premultiplied(im):
    a = np.asarray(im).astype(np.float32) / 255
    a[..., :3] *= a[..., 3:]
    return a


def picture(a):
    a = a.copy()
    a[..., :3] /= np.maximum(a[..., 3:], 1e-4)
    return Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8))


still, torn = premultiplied(stand), premultiplied(frames[KEEP - 1])
ys, xs = np.nonzero(still[..., 3] > 0.5)
cx, foot, tall = xs.mean(), ys.max(), np.ptp(ys)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
noise = ndimage.gaussian_filter(np.random.default_rng(3).random((h, w)), 5)
noise = (noise.argsort(axis=None).argsort().reshape(h, w) / noise.size).astype(np.float32)  # evenly spread 0-1, in puffs


def swing(k):
    """The standing figure as a whole: bigger, thrown back to the left and up by k (1 = the blow); the cloud below trails behind the chest."""
    size, turn = 1 + 0.13 * k, math.radians(-9 * k)
    up = (foot - yy) / tall
    x = xx - cx + 12 * k * (1 - up) ** 2 + 5 * k
    y = yy - (foot - tall / 2) + 7 * k
    sx = (math.cos(turn) * x + math.sin(turn) * y) / size + cx
    sy = (-math.sin(turn) * x + math.cos(turn) * y) / size + foot - tall / 2
    return np.stack([ndimage.map_coordinates(still[..., c], [sy, sx], order=1) for c in range(4)], -1)


rest = count - KEEP
for i in range(rest):
    t = (i + 1) / rest
    k = 0 if i == rest - 1 else (1 - t) ** 1.6 * math.cos(1.25 * math.pi * t)  # a small sway past the stance, then rest
    out = swing(k)
    f = (i + 1) / (FADE + 1)
    if f < 1:
        # The figure comes through puff by puff; what is left of the torn cloud drifts to the left, away from the blow.
        old = ndimage.shift(torn, (-2 * i, -7 * i, 0), order=1)
        # Only cloud may hang in the air: the old arms and the crown go at once.
        arms = np.clip((xx - cx - 5) / 25, 0, 1) + np.clip((foot - 0.72 * tall - yy) / 25, 0, 1)
        old = old * np.clip(1 - 0.5 * i * arms, 0, 1)[..., None]
        show = np.clip((f * 1.4 - noise) / 0.4 + 0.0, 0, 1)[..., None]
        inside = still[..., 3:] * 0 + (out[..., 3:] > 0.5)
        out = out * np.maximum(show, inside * min(1, 1.6 * f)) + old * (1 - np.maximum(show, inside * min(1, 1.6 * f)))
    frames[KEEP + i] = picture(out)

new = Image.new('RGBA', sheet.size)
for i, frame in enumerate(frames):
    new.paste(frame, (i % cols * w, i // cols * h))
new.save(DIR / 'trafienie.webp', quality=82, method=6)
print('written', count, 'frames,', (DIR / 'trafienie.webp').stat().st_size // 1024, 'KB')
