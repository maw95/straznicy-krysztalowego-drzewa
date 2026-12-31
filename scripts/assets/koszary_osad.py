"""The upgraded barracks of the painted settlements, whole again (31.12.2026).
Their layers were cut out of a repaint of the whole town: they took a piece of the forge behind them along and lost the top of their own right tower.
The same buildings exist as clean cut-outs (osady/<land>_barracks2.webp), so each is laid exactly over the old layer (scale and shift found by matching
the edges), toned to it and saved as the new layer.
Usage: python3 scripts/assets/koszary_osad.py [land ...]   (idempotent only from the layers in git: run it once)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

A = Path('public/assets/osady')
LANDS = sys.argv[1:] or ['clans', 'dawn', 'horde', 'herds', 'tides', 'free', 'undead', 'frost', 'sands', 'swarm']
PAD = 160

def edges(im):
    a = np.asarray(im.convert('RGBA')).astype(float); g = a[..., :3].mean(-1); m = a[..., 3] / 255
    gy, gx = np.gradient(g); return np.hypot(gx, gy) * (m > 0.9)

for f in LANDS:
    old = Image.open(A / 'town' / f / 'barracks2.webp').convert('RGBA'); new = Image.open(A / f'{f}_barracks2.webp').convert('RGBA')
    W, H = old.size
    big = Image.new('RGBA', (W + 2 * PAD, H + 2 * PAD)); big.paste(old, (PAD, PAD)); eo = edges(big); eo[: PAD + H // 4, PAD + int(W * .62):] = 0
    eo = np.minimum(eo, 60); eo -= eo.mean(); Fo = np.fft.rfft2(eo); best = (-1,)
    for s in np.arange(0.80, 1.121, 0.005):
        k = new.resize((round(new.width * s), round(new.height * s)), Image.LANCZOS)
        if k.width > big.width or k.height > big.height: continue
        e = np.zeros_like(eo); q = np.minimum(edges(k), 60); q -= q.mean(); e[:k.height, :k.width] = q
        c = np.fft.irfft2(Fo * np.conj(np.fft.rfft2(e)), eo.shape) / np.sqrt((q ** 2).sum() * (eo ** 2).sum()); i = np.unravel_index(c.argmax(), c.shape)
        if c.max() > best[0]: best = (c.max(), s, i[1] if i[1] < big.width // 2 else i[1] - big.width, i[0] if i[0] < big.height // 2 else i[0] - big.height, k)
    score, s, dx, dy, k = best; ox, oy = dx - PAD, dy - PAD
    # tone: the mean and spread of every channel over what both show
    can = Image.new('RGBA', (W, H)); can.paste(k, (ox, oy)); co, cn = np.asarray(old).astype(float), np.asarray(can).astype(float); m = (co[..., 3] > 250) & (cn[..., 3] > 250); m[: H // 3, int(W * .6):] = False
    ka = np.asarray(k).astype(float)
    for c in range(3): ka[..., c] = (ka[..., c] - cn[..., c][m].mean()) * (co[..., c][m].std() / cn[..., c][m].std()) + co[..., c][m].mean()
    k = Image.fromarray(np.clip(ka, 0, 255).astype(np.uint8), 'RGBA')
    # Every match so far lies inside the slot (scale 0.9), so the slot stays as it is.
    out = Image.new('RGBA', (W, H)); out.paste(k, (ox, oy)); out.save(A / 'town' / f / 'barracks2.webp', quality=88, method=6)
    print(f, 'score %.2f scale %.3f shift' % (score, s), ox, oy, 'cut off' if ox < 0 or oy < 0 or ox + k.width > W or oy + k.height > H else '')
