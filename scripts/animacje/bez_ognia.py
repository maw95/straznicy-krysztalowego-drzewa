"""Takes the fire painted by the video model out of the dragons' attack clips (white and pink at the edges; the fire is drawn in code, src/ui/dragonFire.ts).
Usage: python3 scripts/animacje/bez_ognia.py   (repeating it changes nothing more)"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2] / 'public/assets/jednostki'
# folder: where the fire can be (left, top, as shares of the frame), and what is fire by its colour
FIRE = {
    'zloty_smok': (.76, .38, lambda r, g, b: (b > 125) | (b > g + 12) | (g > r + 4)),
    'czarny_smok': (.80, .33, lambda r, g, b: (r > 110) & ((b > r * .55) & (b > g * 1.25) | (g > 95) & (r > 190) & (b < g * .8))),
}
for name, (left, top, fire) in FIRE.items():
    d = ROOT / name
    m = json.loads((d / 'anim.json').read_text())
    (w, h), c = m['frame'], m['cols']
    im = np.asarray(Image.open(d / 'atak.webp').convert('RGBA')).copy()
    for i in range(m['clips']['atak']):
        f = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w]
        r, g, b, a = (f[..., k].astype(int) for k in range(4))
        hot = fire(r, g, b) & (a > 8)
        hot[:round(top * h)] = False
        hot[:, :round(left * w)] = False
        lab, n = ndimage.label(ndimage.binary_dilation(hot, iterations=2))
        size = ndimage.sum(hot, lab, range(1, n + 1)) if n else []
        big = np.isin(lab, 1 + np.flatnonzero(np.array(size) > 60))
        f[..., 3] = np.where(big, 0, a)
        # What the fire leaves behind: loose bits beside the dragon.
        lab, n = ndimage.label(f[..., 3] > 20)
        if n:
            size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
            f[..., 3] = np.where(ndimage.binary_dilation(lab == 1 + int(np.argmax(size)), iterations=2), f[..., 3], 0)
    Image.fromarray(im, 'RGBA').save(d / 'atak.webp', quality=84, method=6)
    print(name, (d / 'atak.webp').stat().st_size // 1024, 'KB')
