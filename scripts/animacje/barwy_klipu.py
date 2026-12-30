"""Takes out colours a unit does not have (yellow and violet patches left in old clips by the keyed-out background): every pixel of a clip whose hue and
saturation are not found in the standing picture (stoi.webp) gets the nearest colour that is; its lightness stays.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/barwy_klipu.py <unit folder> <clip,clip,...> [--share 0.0004] [--write]      without --write: only a strip before/after in .tmp/barwy/"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BINS = 64


def chroma(im):
    y = np.asarray(im.convert('RGB').convert('YCbCr')).astype(float)
    return y, y[..., 1:]


def palette(stills, share):
    """Which cells of the chroma plane the standing picture uses, and for every other cell the nearest used one."""
    h = np.zeros((BINS, BINS))
    for im in stills:
        a = np.asarray(im.getchannel('A')) > 200
        c = (chroma(im)[1][a] * BINS / 256).astype(int)
        np.add.at(h, (c[:, 0], c[:, 1]), 1)
    used = ndimage.gaussian_filter(h, .7) > h.sum() * share
    dist, near = ndimage.distance_transform_edt(~used, return_indices=True)
    return dist, near


def fix(im, dist, near):
    y, c = chroma(im)
    f = c * BINS / 256
    i = np.clip(f.astype(int), 0, BINS - 1)
    d = dist[i[..., 0], i[..., 1]]
    to = np.stack([near[k][i[..., 0], i[..., 1]] for k in (0, 1)], -1) * 256 / BINS + 128 / BINS
    w = np.clip(d - .5, 0, 1)[..., None]
    y[..., 1:] = c * (1 - w) + to * w
    # Smooth only the changed chroma, so no blotches show at the borders of the palette.
    for k in (1, 2):
        s = ndimage.gaussian_filter(y[..., k], 1.2)
        y[..., k] = y[..., k] * (1 - w[..., 0]) + s * w[..., 0]
    o = Image.fromarray(np.clip(y, 0, 255).astype('uint8'), 'YCbCr').convert('RGB').convert('RGBA')
    o.putalpha(im.getchannel('A'))
    return o


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('folder'); p.add_argument('clips'); p.add_argument('--share', type=float, default=.0004); p.add_argument('--write', action='store_true')
    o = p.parse_args()
    d = Path(o.folder)
    dist, near = palette([Image.open(d / 'stoi.webp').convert('RGBA')], o.share)
    out = Path('.tmp/barwy'); out.mkdir(parents=True, exist_ok=True)
    for c in o.clips.split(','):
        im = Image.open(d / f'{c}.webp').convert('RGBA')
        new = fix(im, dist, near)
        look = Image.new('RGB', (im.width, im.height * 2), (70, 90, 60))
        look.paste(im, (0, 0), im); look.paste(new, (0, im.height), new)
        look.thumbnail((1500, 1500)); look.save(out / f'{d.name}_{c}.jpg')
        if o.write:
            new.save(d / f'{c}.webp', quality=80, method=6)
        print(d.name, c, (d / f'{c}.webp').stat().st_size // 1024, 'KB')
