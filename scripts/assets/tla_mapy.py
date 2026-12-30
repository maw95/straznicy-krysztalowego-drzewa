"""The background of the world map (130h, the author's choice of 30.12): the land of the faction, far away in the mist. Made from osady/land_<faction>.jpg (1280 px):
blurred at 2560 px, so that nothing of its pixels is left on a wide screen, with drifting mist in the land's own light and darker edges.
Usage: ~/lokalne-wideo/venv/bin/python scripts/assets/tla_mapy.py  -> public/assets/osady/mgla_<faction>.webp"""
import numpy as np
from PIL import Image, ImageFilter

W, H = 2560, 1440
FACTIONS = ['dawn', 'horde', 'herds', 'undead', 'clans', 'frost', 'free', 'sands', 'swarm', 'tides']


def noise(sx, sy, octaves, seed, fade=.5):
    rng, out, amp = np.random.default_rng(seed), np.zeros((H, W)), 1
    for i in range(octaves):
        grid = rng.random((sy * 2 ** i, sx * 2 ** i)).astype('f4')
        out += amp * np.asarray(Image.fromarray(grid).resize((W, H), Image.BICUBIC))
        amp *= fade
    return (out - out.min()) / (out.max() - out.min())


y, x = np.mgrid[0:H, 0:W]
edge = np.clip(1.12 - .45 * (((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2), .35, 1)[..., None]
for n, name in enumerate(FACTIONS):
    land = Image.open(f'public/assets/osady/land_{name}.jpg').convert('RGB')
    k = max(W / land.width, H / land.height)
    land = land.resize((round(land.width * k), round(land.height * k)), Image.LANCZOS)
    left, top = (land.width - W) // 2, (land.height - H) // 2
    far = np.asarray(land.crop((left, top, left + W, top + H)).filter(ImageFilter.GaussianBlur(16)), float)
    mean = far.mean((0, 1))
    tone = .62 * min(1.25, max(.8, 88 / mean.mean()))  # a dark land a little lighter, snow and sand darker: the tiles stand out on each
    if name == 'frost':  # white snow would be plain grey here
        far = far * (.9, .98, 1.14)
    light = far.mean((0, 1)) / far.mean() * 92 * .75 + 92 * .25
    mist = noise(3, 4, 6, 3 + n)[..., None] * .45
    grain = np.random.default_rng(n).normal(0, 1.2, (H, W, 1))  # against bands in the soft gradients
    Image.fromarray(np.clip((far * tone * (1 - mist) + light * mist) * edge + grain, 0, 255).astype('uint8')).save(f'public/assets/osady/mgla_{name}.webp', quality=86)
