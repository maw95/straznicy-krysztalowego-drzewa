"""Pictures and clips of the projectiles and spell effects (backlog 126) -> public/assets/efekty/*.webp, one row of frames per sheet.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/efekty_pakuj.py [name ...]"""
import glob
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
WORK, OUT = ROOT / '.tmp/efekty', ROOT / 'public/assets/efekty'


def sample(run, index):
    return next(p for p in glob.glob(str(WORK / run / 'samples/*.jpg')) if re.search(rf'_{index}\.jpg$', p))


def off_blue(path):
    """An object on the plain blue background: how blue a pixel is says how much of the background shows; the blue tint goes too."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(float)
    blue = c[..., 2] - np.maximum(c[..., 0], c[..., 1])
    a = 1 - np.clip(blue / np.median(blue[:20]) * 1.15 - .1, 0, 1)
    c[..., 2] = np.minimum(c[..., 2], np.maximum(c[..., 0], c[..., 1]))
    im = Image.fromarray(np.dstack([c, a * 255]).round().astype('uint8'), 'RGBA')
    return im.crop(Image.fromarray(((a > .3) * 255).astype('uint8')).getbbox())


def off_black(path, solid, no_blue=False):
    """Light on black: the brightest channel is the opacity. `solid`: a thing with dark parts (bark, earth), opaque where it is not quite black."""
    c = np.asarray(Image.open(path).convert('RGB')).astype(float) / 255
    if no_blue:
        c[..., 2] = np.minimum(c[..., 2], np.maximum(c[..., 0], c[..., 1]))
    m = c.max(-1)
    if solid:
        glow = np.clip((c[..., 1] / np.maximum(c[..., 0], .01) - 1.15) * 4, 0, 1) * (m > .02)  # the green light stays see-through
        a = np.clip((m - .07) * 7, 0, 1) * (1 - glow) + np.clip(m - .04, 0, 1) * glow
    else:
        a = np.clip(m - .04, 0, 1) / .96
    c = c / np.maximum(m, .02)[..., None] if not solid else np.where((a < 1)[..., None], c / np.maximum(np.maximum(a, m), .02)[..., None], c)
    if solid:  # the arena is dark: the bark a little deeper and warmer than the model paints it
        c = np.where((a > .9)[..., None], np.clip(c, 0, 1) ** 1.4, c)
    return Image.fromarray((np.dstack([np.clip(c, 0, 1), a]) * 255).round().astype('uint8'), 'RGBA')


def sheet(name, clip, picks, box, size, solid=False, fade=0, no_blue=False):
    files = sorted((WORK / clip).glob('*.png'))
    out = Image.new('RGBA', (size[0] * len(picks), size[1]))
    for n, i in enumerate(picks):
        im = off_black(files[i], solid, no_blue).crop(box).resize(size, Image.LANCZOS)
        left = len(picks) - n
        if left <= fade:
            im.putalpha(im.getchannel('A').point(lambda v, k=(left - 1) / fade: round(v * k)))
        out.paste(im, (n * size[0], 0))
    save(out, name)


def save(im, name):
    im.save(OUT / f'{name}.webp', quality=82, method=6)
    print(name, im.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


def arrow():
    im = off_blue(sample('proba', 0))
    save(im.resize((200, round(200 * im.height / im.width)), Image.LANCZOS), 'pocisk_strzala')


JOBS = {
    'pocisk_strzala': arrow,
    # The ball's middle is at 535 of 640, at the height of 319.
    'pocisk_magia_przymierze': lambda: sheet('pocisk_magia_przymierze', 'magia_przymierze/s2', range(0, 32, 2), (0, 209, 640, 429), (256, 88)),
    'rozblysk_przymierze': lambda: sheet('rozblysk_przymierze', 'rozblysk_przymierze/s1', [*range(1, 9), *range(10, 25, 2)], (0, 0, 640, 640), (192, 192), fade=3, no_blue=True),
    'czar_korzenie': lambda: sheet('czar_korzenie', 'korzenie/s1', [*range(2, 24, 2), 24, 26, 28, 30, 31, 32, 32, 32, 32, 32, 32, 32, 32], (55, 60, 595, 600), (216, 216), solid=True, fade=5),
}

for n in sys.argv[1:] or JOBS:
    JOBS[n]()
