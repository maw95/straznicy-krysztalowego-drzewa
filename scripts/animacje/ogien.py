"""The breath of the dragons: three takes made by the local video model on black become one sheet (public/assets/efekty/ogien_smoka.webp).
The black is taken out as light (the brightest channel is the opacity), the blue root of the jet is warmed up and the flames wear away towards the edges of the picture.
  ogien.py <ignition folder> <steady jet folder>       frames f_*.png from ComfyUI; needs numpy, Pillow"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

W, H, COLS = 400, 325, 6
fire, jet = (sorted(Path(p).glob('*.png')) for p in sys.argv[1:3])
seq = [*(fire[i] for i in (1, 3, 5, 7, 9, 11, 13, 15)), *(jet[i] for i in range(1, 33, 2)), *(fire[i] for i in (29, 31, 33, 35, 37, 39))]
y, x = np.mgrid[0:520, 0:640].astype(float)
wear = np.maximum(np.clip((x - 340) / 300, 0, 1), np.clip((80 - np.minimum(y, 519 - y)) / 80, 0, 1))
rng = np.random.default_rng(7)  # tongues: noise stretched along the stream, which moves with it; the flames break up on it towards the edges instead of ending in a line
wide = sum(np.asarray(Image.fromarray(rng.random((520 // v, 2600 // (v * 2))).astype('float32')).resize((2600, 520), Image.BICUBIC)) * k for v, k in ((60, .5), (28, .3), (13, .2)))
out = Image.new('RGBA', (COLS * W, -(-len(seq) // COLS) * H), (0, 0, 0, 0))
for i, p in enumerate(seq):
    c = np.asarray(Image.open(p).convert('RGB')).astype(float)[60:580] / 255
    a = np.clip(c.max(-1) - .05, 0, 1) / .95
    n = wide[:, 1900 - i * 45:1900 - i * 45 + 640]
    a = a * np.clip((n * 1.15 + .35 * a + .25 - wear * 1.62) * 3.2, 0, 1)
    f = c / np.maximum(c.max(-1), .02)[..., None]
    cold = np.clip((f[..., 2] - f[..., 0] * .72) * 3, 0, 1)[..., None]
    f = f * (1 - cold) + np.array([1, .93, .7]) * cold
    im = Image.fromarray((np.dstack([np.clip(f, 0, 1), a]) * 255).round().astype('uint8'), 'RGBA').resize((W, H), Image.LANCZOS)
    out.paste(im, (i % COLS * W, i // COLS * H))
q = Path(__file__).resolve().parents[2] / 'public/assets/efekty/ogien_smoka.webp'
out.save(q, quality=80, method=6)
print(len(seq), 'frames', out.size, q.stat().st_size // 1024, 'KB')
