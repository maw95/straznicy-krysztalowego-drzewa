"""The stone behind the windows, one smooth 1600x1600 texture per faction and one navy for the screens without a faction (29.12.2026, 0 CU):
ui/slate_<faction>.jpg, ui/slate_menu.jpg and ui/slate_menu_szklo.webp (85% opacity, for the glass frames).

The old ones were 700x700, compressed twice and stretched over whole windows, so the squares of the compression and the grid of the noise showed. Their light
and shade are kept: the grain is blurred away, the clouds are enlarged and bent a little (which breaks the grid) and get fresh fine detail at full size.
It starts from the pictures of the commit BEFORE, so it can be run again. Colours: docs/frakcje/BARWY.md.
Usage: uv run --no-project --with numpy --with opencv-python-headless python scripts/assets/tla_okien.py [output folder]"""
import subprocess
import sys

import cv2
import numpy as np

UI = 'public/assets/ui'
OUT = sys.argv[1] if len(sys.argv) > 1 else UI
BEFORE = 'aadbfc6d'
SIZE = 1600
FACTIONS = ['dawn', 'horde', 'herds', 'undead', 'clans', 'free', 'frost', 'sands', 'swarm', 'tides', 'menu']
# A new middle colour (the light and shade stay); the others keep the colours they had.
COLOUR = {'free': '#4B1324', 'sands': '#C9A33C'}
# How strong the light and shade are then. Cesarstwo is flat and pale: its letters are dark (kit.css), so no dark clouds under them.
DEPTH = {'free': 0.8, 'sands': 0.32}
rng = np.random.default_rng(7)


def noise(sigma):
    """Soft noise with mean 0 and deviation 1; the edges wrap."""
    small = max(1, int(sigma / 4))  # wide blurs are made small and enlarged
    n = rng.standard_normal((SIZE // small, SIZE // small)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma / small)
    n = cv2.resize(n, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC)
    return (n - n.mean()) / n.std()


def before(name):
    raw = subprocess.run(['git', 'show', f'{BEFORE}:{UI}/{name}'], check=True, capture_output=True).stdout
    return cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR).astype(np.float32)


yy, xx = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
bend_x, bend_y = xx + 9 * noise(28) + 4 * noise(11), yy + 9 * noise(28) + 4 * noise(11)
detail = 1 + 0.022 * noise(14) + 0.018 * noise(6) + 0.012 * noise(2.5) + 0.008 * noise(1)

for f in FACTIONS:
    im = cv2.GaussianBlur(before(f'slate_{f}.jpg'), (0, 0), 4)
    if f in COLOUR:
        grey = im.mean(axis=2)
        bgr = np.array([int(COLOUR[f][i:i + 2], 16) for i in (5, 3, 1)], np.float32)
        im = bgr * ((grey / grey.mean()) ** DEPTH[f])[..., None]
    im = cv2.resize(im, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC)
    im = cv2.remap(im, bend_x, bend_y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    im = im * detail[..., None] + rng.uniform(-0.5, 0.5, (SIZE, SIZE, 1))  # the last bit of noise keeps the soft passages from banding
    im = np.clip(im + 0.5, 0, 255).astype(np.uint8)
    cv2.imwrite(f'{OUT}/slate_{f}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_OPTIMIZE, 1, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    if f == 'menu':
        glass = np.dstack([im, np.full((SIZE, SIZE), round(255 * 0.85), np.uint8)])
        cv2.imwrite(f'{OUT}/slate_menu_szklo.webp', glass, [cv2.IMWRITE_WEBP_QUALITY, 86])
