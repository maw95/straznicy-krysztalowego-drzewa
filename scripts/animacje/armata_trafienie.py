"""The hit of the Clans' Cannon: the barrel jerks up in its yoke and rattles back on its own, the wheels only shudder, the crew runs (130g).
Built from the clip in which the crew reacts and the machine stands still (commit d18acd28), so no generator is needed.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/armata_trafienie.py [--write]     (without --write: only .tmp/armata/nowe.jpg)"""
import io
import json
import math
import subprocess
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

DIR, FROM = 'public/assets/jednostki/armata_klanow', 'd18acd28'
old = lambda f: subprocess.run(['git', 'show', f'{FROM}:{DIR}/{f}'], capture_output=True, check=True).stdout
sheet, meta = Image.open(io.BytesIO(old('trafienie.webp'))).convert('RGBA'), json.loads(old('anim.json'))
W, H = meta['boxes']['trafienie']['frame']
AT = meta['boxes']['trafienie']['at'][0]
MS_OLD = meta['timing']['trafienie']['ms']
frames = [sheet.crop((i % 8 * W, i // 8 * H, i % 8 * W + W, i // 8 * H + H)) for i in range(meta['clips']['trafienie'])]
# The barrel's outline on the frame (its underside runs above the wheels), and the yoke it turns in.
BARREL = [(100, 150), (172, 138), (305, 112), (400, 105), (400, 192), (338, 192), (318, 186), (262, 188), (228, 188), (196, 184), (164, 190), (106, 193)]
PIVOT = (186, 186)
STEP, COUNT = 42, 27

big = Image.new('L', (W * 4, H * 4), 0)
ImageDraw.Draw(big).polygon([(x * 4, y * 4) for x, y in BARREL], fill=255)
MASK = big.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))


def layer(im, mask):
    out = im.copy()
    out.putalpha(ImageChops.multiply(im.getchannel('A'), mask))
    return out


def turned(im, deg, at, dx=0., dy=0., k=3):
    """Premultiplied and enlarged for the turn, so the edges stay clean and sharp."""
    a = np.asarray(im).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    p = Image.fromarray(a.round().astype('uint8'), 'RGBA').resize((W * k, H * k), Image.BICUBIC)
    p = p.rotate(deg, Image.BICUBIC, center=(at[0] * k, at[1] * k), translate=(round(dx * k), round(dy * k))).resize((W, H), Image.LANCZOS)
    b = np.asarray(p).astype(np.float32)
    b[..., :3] = np.where(b[..., 3:] > 0, np.minimum(255, b[..., :3] * 255 / np.maximum(b[..., 3:], 1)), 0)
    return Image.fromarray(b.round().astype('uint8'), 'RGBA')


def swing(ms, rise, period, fade, top):
    """Up to `top` in `rise` ms, then a rattle that dies away."""
    if ms <= rise:
        return top * math.sin(ms / rise * math.pi / 2)
    t = ms - rise
    return top * math.exp(-t / fade) * math.cos(2 * math.pi * t / period)


barrel = layer(frames[0], MASK)
base_mask = ImageChops.invert(MASK)
out, ends = [], np.cumsum(MS_OLD)
for i in range(COUNT):
    t = i * STEP
    old_i = 0 if i == 0 else min(len(frames) - 1, int(np.searchsorted(ends, t * ends[-1] / (COUNT * STEP), side='right')))
    calm = min(1, max(0, (COUNT - 1 - i) / 5))          # at the end everything lies exactly as in the standing picture
    lift = swing(t, 126, 300, 210, 15) * calm
    shake = swing(t, 84, 170, 150, 1) * calm
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    base = layer(frames[old_i], base_mask)
    # The crew on the left keeps its feet on the ground: only the machine shudders.
    machine = base.copy()
    ImageDraw.Draw(machine).rectangle((0, 0, 97, H), fill=(0, 0, 0, 0))
    crew = base.crop((0, 0, 98, H))
    back = -3.5 * shake
    im.alpha_composite(turned(machine, 1.1 * shake, (110, H - 12), back, -1.5 * abs(shake)))
    im.alpha_composite(crew, (0, 0))
    im.alpha_composite(turned(barrel, lift, PIVOT, back, -1.5 * abs(shake)))
    out.append(im)
cols = 8
new = Image.new('RGBA', (W * cols, H * math.ceil(COUNT / cols)))
for i, f in enumerate(out):
    new.paste(f, (i % cols * W, i // cols * H))
view = Image.new('RGB', (4 * W, 3 * (H - 60)), (70, 95, 80))
for k, i in enumerate((0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 26)):
    c = out[i].crop((0, 60, W, H))
    view.paste(c, (k % 4 * W, k // 4 * (H - 60)), c)
view.save('.tmp/armata/nowe.jpg', quality=90)
if '--write' in sys.argv:
    now = json.load(open(f'{DIR}/anim.json'))
    now['clips']['trafienie'] = COUNT
    now['timing']['trafienie'] = {'ms': [STEP] * COUNT, 'hit': 126}
    now['boxes']['trafienie'] = {'frame': [W, H], 'at': [AT, 0]}
    new.save(f'{DIR}/trafienie.webp', quality=88, method=6)
    json.dump(now, open(f'{DIR}/anim.json', 'w'), indent=1)
