"""Cuts a figure painted on a plain background (grafiki.py) out of it: the background is modelled as a smooth field, what is far from it is the figure.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/wytnij.py <in.png> <out.png> [--near 26] [--far 60] [--violet: the figure has blue or violet parts]      from the repo root
Unlike a colour key it also works for a violet or bluish figure, as long as the background is plain. A soft shadow (the background, only darker) goes too."""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage


def background(c, known):
    """The colour of the background at every pixel: a second-degree surface fitted to the pixels known to be background."""
    h, w = known.shape
    y, x = np.mgrid[0:h, 0:w]
    x, y = x / w - .5, y / h - .5
    base = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    pick = np.flatnonzero(known.ravel())[::17]
    k, *_ = np.linalg.lstsq(base.reshape(-1, 6)[pick], c.reshape(-1, 3)[pick], rcond=None)
    return base @ k


def cut(im, near=26., far=60., violet=False):
    c = np.asarray(im.convert('RGB')).astype(float)
    h, w, _ = c.shape
    known = np.zeros((h, w), bool)
    m = round(w * .035)
    known[:m] = known[:, :m] = known[:, -m:] = True
    for _ in range(4):
        b = background(c, known)
        d = np.linalg.norm(c - b, axis=-1)
        lab, _n = ndimage.label(d < near)
        rim = np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))
        known = np.isin(lab, rim[rim > 0])
    # A shadow: the colour of the background times a factor below one. Its hue is the background's, so the part across it is small.
    k = (c * b).sum(-1) / (b * b).sum(-1)
    across = np.linalg.norm(c - k[..., None] * b, axis=-1)
    shadow = (k > .45) & (k < 1.02) & (across < 13)
    lab, _n = ndimage.label(known | shadow)
    outside = lab == np.bincount(lab[known]).argmax()
    holes = ndimage.binary_opening((d < near) & ~outside, iterations=3)
    alpha = np.clip((d - near * .5) / (far - near * .5), 0, 1)
    solid = ndimage.binary_erosion(~(outside | holes), iterations=2)
    alpha[solid] = 1
    alpha[ndimage.binary_erosion(outside | holes, iterations=1)] = 0
    lab, _n = ndimage.label(alpha > .3)
    size = np.bincount(lab.ravel())
    size[0] = 0
    keep = ndimage.binary_dilation(np.isin(lab, np.flatnonzero(size > size.max() * .02)), iterations=2)
    alpha *= keep
    a = np.maximum(alpha, .02)[..., None]
    rgb = np.clip((c - (1 - a) * b) / a, 0, 255)
    # The rim keeps no blue of the background: its colour comes from the nearest solid pixel.
    deep = ndimage.binary_erosion(alpha > .98, iterations=2)
    iy, ix = ndimage.distance_transform_edt(~deep, return_distances=False, return_indices=True)
    rim = (alpha > 0) & ~deep
    rgb[rim] = .35 * rgb[rim] + .65 * c[iy, ix][rim]
    if not violet:  # no part of the figure is blue: what still is, is the background or its shadow showing through
        over = rgb[..., 2] - np.maximum(rgb[..., 0], rgb[..., 1])
        alpha *= 1 - np.clip((over - 14) / 26, 0, 1)
        rgb[..., 2] = np.minimum(rgb[..., 2], np.maximum(rgb[..., 0], rgb[..., 1]) + 6)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8'), 'RGBA')


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = {k: float(a[a.index(f'--{k}') + 1]) for k in ('near', 'far') if f'--{k}' in a}
    cut(Image.open(a[0]), violet='--violet' in a, **opt).save(a[1])
