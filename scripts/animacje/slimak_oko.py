"""The Lava Snail without the eye on its head (its eyes are the balls on the stalks), 130g. The eye's place in every frame was read off by hand; scales from the
neck beside it are carried over and fitted at the rim, so the whole clip stays as it was.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/slimak_oko.py [--write]     (works on the pictures of commit 4517f3b6; preview .tmp/slimak-po.png)"""
import io
import json
import math
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

DIR, FROM = 'public/assets/jednostki/lawowy_slimak', '4517f3b6'
old = lambda f: subprocess.run(['git', 'show', f'{FROM}:{DIR}/{f}'], capture_output=True, check=True).stdout
pic = lambda f: Image.open(io.BytesIO(old(f))).convert('RGBA')
meta = json.loads(old('anim.json'))
X0, Y0 = 225, 60            # the corner the places are counted from, in the unit's own frame
SKIN = (-25, -11)           # where the scales come from
WALK = {i: [(57, 73, 16.5)] for i in range(32)}
HIT = {i: [(x, y, 16.5)] for i, (x, y) in enumerate([(54, 61), (49, 52), (37, 29), (28, 18), (34, 25), (46, 45), (49, 54), (53, 67), (56, 69), (56, 72), (57, 73)])}
BLOW = {0: [(57, 73, 16.5)], 1: [(66, 72, 16.5)], 2: [(71, 71, 17)], 30: [(74, 84, 10)], 31: [(70, 82, 11)], 32: [(66, 81, 13)], 33: [(58, 73, 16.5)]}
FALL = {i: [(x, y, 16.5 if i < 4 else 16)] for i, (x, y) in enumerate([(57, 73), (58, 78), (61, 83), (64, 87), (66, 91), (66, 93), (68, 96), (69, 98), (69, 100), (69, 101), (68, 103), (69, 105), (69, 106), (70, 107), (70, 109), (68, 110),
                                                    (64, 108), (62, 109), (62, 110), (63, 111), (62, 111), (62, 112), (62, 113), (63, 113), (62, 113), (61, 113), (61, 113), (60, 113), (61, 112), (61, 111), (57, 110), (56, 110), (55, 110)])}
for i in range(9, 17):
    FALL[i].append((min(62, 52 + (i - 9) * 1.4), 86 + (i - 9) * 2.4, 9))


def heal(a, cx, cy, r, skin):
    """Scales of the neck in the round spot, their colour carried from the rim inwards (a membrane)."""
    h, w = a.shape[:2]
    R = int(r) + 3
    x0, y0 = int(round(cx)) - R, int(round(cy)) - R
    x1, y1 = min(w, x0 + 2 * R + 1), min(h, y0 + 2 * R + 1)
    x0, y0 = max(0, x0), max(0, y0)
    dx, dy = skin
    sx, sy = max(0, x0 + dx), max(0, y0 + dy)
    dst = a[y0:y1, x0:x1].astype(float)
    src = a[sy:sy + y1 - y0, sx:sx + x1 - x0].astype(float)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    solid = dst[..., 3] > 200
    body = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(solid, 6), iterations=3))[6:-6, 6:-6] | solid   # the eye was partly see-through
    spot = ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) & body
    src_ok = (src[..., 3] > 200) & ~((src[..., 0] > 120) & (src[..., 0] > src[..., 2] * 1.8))   # no glowing cracks in the graft
    fill = src[..., :3].copy()
    fill[~src_ok] = np.median(src[src_ok][:, :3], axis=0) if src_ok.any() else 30
    diff = np.where(spot[..., None], 0, dst[..., :3] - fill)
    known = solid & ~spot
    # a crack or a light on the rim must not colour the whole spot
    m = np.median(diff[known], axis=0)
    diff = np.clip(diff, m - 26, m + 26)
    diff[~known] = m
    for _ in range(260):
        s = (np.roll(diff, 1, 0) + np.roll(diff, -1, 0) + np.roll(diff, 1, 1) + np.roll(diff, -1, 1)) / 4
        diff = np.where(spot[..., None], s, diff)
    new = np.clip(fill + diff, 0, 255)
    soft = np.clip((r - np.hypot(xx - cx, yy - cy)) / 2.5, 0, 1)[..., None] * spot[..., None]
    dst[..., :3] = dst[..., :3] * (1 - soft) + new * soft
    dst[..., 3:] = dst[..., 3:] * (1 - soft) + 255 * soft
    a[y0:y1, x0:x1] = dst.round().astype('uint8')


def dull(a, cx, cy):
    """The far eye, a bright dot on the outline of the head, turns into dark skin."""
    x0, y0 = max(0, int(cx) - 8), max(0, int(cy) - 9)
    p = a[y0:int(cy) + 10, x0:int(cx) + 9]
    hot = (p[..., 0].astype(int) > 95) & (p[..., 3] > 20)
    p[hot, :3] = (p[hot, :3] * .12 + np.array([30, 28, 30]) * .88).astype('uint8')


def frame(im, spots, at, far, skin=SKIN):
    a = np.array(im)
    for cx, cy, r in spots:
        heal(a, cx + X0 + at[0], cy + Y0 + at[1], r, skin)
    if far:
        dull(a, spots[0][0] + 27 + X0 + at[0], spots[0][1] + Y0 + at[1])
    return Image.fromarray(a, 'RGBA')


view = []
for clip, places in (('atak', BLOW), ('trafienie', HIT), ('chod', WALK), ('smierc', FALL)):
    sheet = pic(f'{clip}.webp')
    box = meta['boxes'][clip]
    (w, h), at, cols = box['frame'], box['at'], sheet.width // box['frame'][0]
    for i in range(meta['clips'][clip]):
        o = (i % cols * w, i // cols * h)
        f = sheet.crop((*o, o[0] + w, o[1] + h))
        if i in places:
            f = frame(f, places[i], at, clip in ('chod', 'trafienie') or i in (0, 1, 2, 33), (-20, 14) if clip == 'trafienie' and 1 < i < 6 else SKIN)
            sheet.paste(f, o)
        c = f.crop((at[0] + X0, at[1] + Y0, at[0] + X0 + 130, at[1] + Y0 + 150))
        view.append((clip, i, c))
    if '--write' in sys.argv:
        sheet.save(f'{DIR}/{clip}.webp', quality=88, method=6)
for name, spots, far in (('stoi', WALK[0], True), ('martwy', FALL[32], False)):
    f = frame(pic(f'{name}.webp'), spots, (0, 0), far)
    view.append((name, 0, f.crop((X0, Y0, X0 + 130, Y0 + 150))))
    if '--write' in sys.argv:
        f.save(f'{DIR}/{name}.webp', quality=92, method=6)
view = [v for v in view if v[0] != 'chod' or v[1] % 4 == 0]
view = [v for v in view if v[0] != 'atak' or v[1] in BLOW]
s = Image.new('RGB', (12 * 130, math.ceil(len(view) / 12) * 150), (70, 95, 80))
for k, (_, _, c) in enumerate(view):
    s.paste(c, (k % 12 * 130, k // 12 * 150), c)
s.save('.tmp/slimak-po.png')
