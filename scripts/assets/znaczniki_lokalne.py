"""Cuts the battle markers painted locally (scripts/animacje/grafiki.py, FLUX.2 klein + gleamroot_ikony) out of their flat blue ground:
  ~/lokalne-wideo/venv/bin/python scripts/assets/znaczniki_lokalne.py <folder> <marker>=<seed> ...   -> public/assets/markers/<marker>.png (128 px)"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

OUT = Path(__file__).resolve().parents[2] / 'public/assets/markers'

for name, seed in (a.split('=') for a in sys.argv[2:]):
    im = Image.open(Path(sys.argv[1]) / f'{name}_{seed}.png').convert('RGB')
    a = np.asarray(im).astype(int)
    # The ground is blue and the ring is gold: whatever is bluer than it is red and joined to the edge of the picture goes.
    blue = a[..., 2] - a[..., 0] > 25
    parts, _ = ndimage.label(blue)
    edge = set(parts[0]) | set(parts[-1]) | set(parts[:, 0]) | set(parts[:, -1])
    solid = ndimage.binary_erosion(ndimage.binary_opening(~np.isin(parts, list(edge - {0})), iterations=2), iterations=2)
    im.putalpha(Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8)))
    im = im.crop(im.getchannel('A').getbbox())
    im.thumbnail((128, 128), Image.LANCZOS)
    im.save(OUT / f'{name}.png', optimize=True)
