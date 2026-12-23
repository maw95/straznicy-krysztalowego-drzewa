"""One colour per faction, everywhere in the interface (23.12.2026): the guide colours of docs/frakcje/BARWY.md (GUIDE in crests_barwy.py) put into

 - the card frames (cards/frames/<id>_{hero,support}.png): made anew from the Covenant's frames, with the Covenant's own corner banner (same shape, size and
   place) in the faction's colour and only the emblem of the faction's crest on it; no second banner is pasted over it any more;
 - the ribbons (ui/wstazka_<id>.webp), the cloth of the primary buttons (ui/cloth_<id>.jpg) and the Free Company's corner gems.

The Covenant and the Horde keep their painted originals. No Scenario credits. Replaces the frame part of herds/clans/tides/free/faction_frames.py, ramki_barwy.py,
ribbon_tints.py and cloth_tints.py. Usage: uv run --no-project --with numpy --with opencv-python-headless --with pillow python scripts/assets/barwy_ui.py [frames] [ribbons] [cloth]   (default: all three; `onyx` first when the crest of Umarli is drawn anew)"""
import sys

import cv2
import numpy as np
from PIL import Image

from crests_barwy import GUIDE, from_hsv, to_hsv

CARDS, UI = 'public/assets/cards', 'public/assets/ui'
# The Wild Herd's crest is a redder ochre than its guide colour, which beside the Empire's gold is hard to tell apart: the cloth follows the crest.
COLOUR = {**GUIDE, 'herds': '#C46F24'}
FACTIONS = [f for f in GUIDE if f not in ('dawn', 'horde')]
# How bright the fields of a card frame are against the guide colour: the names on them are cream, so the pale colours are darkened more.
FIELD = {'herds': 0.8, 'undead': 0.9, 'clans': 0.72, 'free': 1.0, 'frost': 0.58, 'sands': 0.78, 'swarm': 0.85, 'tides': 0.8}
# The ribbons and buttons: the middle of the cloth against the guide colour. Pearl keeps dark letters (styles.css), so it stays pale.
CLOTH = {'herds': 0.85, 'undead': 0.7, 'clans': 0.8, 'free': 0.95, 'frost': 0.98, 'sands': 0.86, 'swarm': 0.88, 'tides': 0.88}


def rgb(hexa):
    return np.array([int(hexa[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def tint(im, weight, target, mid, gamma=1.0):
    """Pixels (by weight) take the target colour; their light and shade against `mid` (the brightness of the plain cloth) stays, and the lightest folds go paler."""
    v = to_hsv(im[..., :3])[2]
    k = (v / mid) ** gamma
    out = target[None, None] * np.minimum(k, 1.35)[..., None]
    out += (1 - np.clip(out, 0, 1)) * np.clip(k - 1.35, 0, 1)[..., None] * 0.5
    w = weight[..., None]
    res = im.copy()
    res[..., :3] = np.clip((np.clip(out, 0, 1) * w + im[..., :3].astype(np.float32) / 255 * (1 - w)) * 255 + 0.5, 0, 255).astype(np.uint8)
    return res


# Where the emblem lies on the crest (425x420): x0, y0, x1, y1.
EMBLEM = {'herds': (113, 114, 311, 326), 'undead': (124, 130, 304, 330), 'clans': (106, 118, 320, 344), 'free': (112, 122, 317, 332),
          'frost': (110, 133, 317, 342), 'sands': (119, 128, 309, 332), 'swarm': (114, 120, 306, 347), 'tides': (118, 118, 313, 344)}


def emblem(faction):
    """The golden emblem of the crest cut out of its cloth (RGBA, tight box)."""
    im = np.array(Image.open(f'{CARDS}/crests/{faction}.png').convert('RGBA'))
    h, s, v = to_hsv(im[..., :3])
    k = np.ones((3, 3), np.uint8)
    if faction == 'sands':  # gold on gold: the cloth is flooded up to the dark outline of the emblem
        flood = np.zeros((im.shape[0] + 2, im.shape[1] + 2), np.uint8)
        walls = cv2.dilate(((v < 0.62)).astype(np.uint8), k)
        img = np.where(walls, 0, 255).astype(np.uint8)
        for x, y in ((135, 200), (290, 200), (130, 260), (295, 260), (150, 130), (275, 130), (212, 345), (140, 300), (285, 300), (176, 160), (250, 160)):
            if img[y, x] == 255:
                cv2.floodFill(img, flood, (x, y), 128)
        gold = img != 128
        gold = cv2.erode(gold.astype(np.uint8), k) > 0
    elif faction == 'herds':
        gold = (h > 0.092) & (h < 0.17) & (s > 0.35) & (v > 0.42)
    else:
        gold = (h > 0.055) & (h < 0.165) & (s > 0.4) & (v > 0.42)
        if faction == 'swarm':  # the mushroom is not golden: its cap and stalk by hand
            cap = np.zeros(gold.shape, np.uint8)
            cv2.ellipse(cap, (212, 222), (47, 50), 0, 180, 360, 1, -1)
            cv2.rectangle(cap, (165, 222), (259, 238), 1, -1)
            gold |= cap > 0
    x0, y0, x1, y1 = EMBLEM[faction]
    m = np.zeros(gold.shape, np.uint8)
    m[y0:y1, x0:x1] = gold[y0:y1, x0:x1]
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    # The hooks of the banner's posts reach into the box: pieces that go on outside it are not the emblem.
    n, lab, stat, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    for i in range(1, n):
        bx, by, bw, bh, area = stat[i]
        side = bx <= x0 or bx + bw >= x1
        if area < 150 or ((side or by <= y0 + 2) and area < 1500):
            m[lab == i] = 0
    ys, xs = np.nonzero(m)
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8)
    # The flat pale gold of the Covenant's tree and the Horde's helmet: the light and shade stays, stronger, so it reads at 40 pixels.
    lum = np.clip((v - 0.35) / 0.6, 0, 1)[..., None]
    lo, hi = np.array([0.42, 0.24, 0.03]), np.array([1.0, 0.86, 0.45])
    col = lo + (hi - lo) * lum ** 0.8
    out = np.dstack([np.clip(col * 255, 0, 255), a * 255]).astype(np.uint8)
    return Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1])


# The cloth of the two corner banners, measured on the Covenant's frames: x0, y0, x1, y1 (y1 is the point).
BANNERS = {'hero': ((76, 25, 124, 101), (427, 25, 475, 101)), 'support': ((57, 28, 106, 107), (441, 28, 490, 107))}


def banners(kind, shape):
    out = []
    for x0, y0, x1, y1 in BANNERS[kind]:
        hull = np.zeros(shape, np.uint8)
        cx, dy = (x0 + x1) // 2, (x1 - x0) // 2 - 2
        cv2.fillConvexPoly(hull, np.array([(x0 + 2, y0), (x1 - 3, y0), (x1 - 3, y1 - dy), (cx, y1 - 3), (x0 + 2, y1 - dy)], np.int32), 1)
        out.append(((x0, y0, x1, y1), hull))
    return out


def frames():
    for kind in ('hero', 'support'):
        src = np.array(Image.open(f'{CARDS}/frames/dawn_{kind}.png').convert('RGBA'))
        h, s, v = to_hsv(src[..., :3])
        green = smooth(h, 0.155, 0.215) * (1 - smooth(h, 0.55, 0.62)) * smooth(s, 0.22, 0.42)
        plain, spots = src.copy(), banners(kind, green.shape)
        for (x0, y0, x1, y1), hull in spots:  # the tree off the cloth
            tree = np.zeros(hull.shape, np.uint8)
            cx = (x0 + x1) // 2
            tree[y0 + 6:y1 - 13, cx - 19:cx + 20] = 1
            room = cv2.erode(hull, np.ones((3, 5), np.uint8))
            tree = tree & ((green < 0.95) | (v > 0.47)).astype(np.uint8) & room
            tree = cv2.dilate(tree, np.ones((5, 3), np.uint8)) & room
            fixed = cv2.inpaint(plain[..., :3].copy(), tree, 5, cv2.INPAINT_TELEA)
            soft = cv2.GaussianBlur(fixed, (0, 0), 2.2)
            t = cv2.GaussianBlur(tree.astype(np.float32), (0, 0), 1)[..., None]
            plain[..., :3] = (soft * t + plain[..., :3] * (1 - t)).astype(np.uint8)
            green = np.where(tree > 0, 1, green)
        plain_v = to_hsv(plain[..., :3])[2]
        mid = float(np.median(plain_v[(green > 0.9) & (plain_v > 0.2)]))
        for f in FACTIONS:
            fr = Image.fromarray(tint(plain, green, rgb(COLOUR[f]) * FIELD[f], mid, 0.9))
            e = emblem(f)
            for (x0, y0, x1, y1), _ in spots:
                k = min((x1 - x0) * 0.92 / e.width, (y1 - y0) * 0.66 / e.height)
                small = e.resize((max(1, round(e.width * k)), max(1, round(e.height * k))), Image.LANCZOS)
                at = ((x0 + x1) // 2 - small.width // 2, y0 + round((y1 - y0) * 0.47) - small.height // 2)
                shade = np.zeros((fr.height, fr.width), np.float32)
                shade[at[1]:at[1] + small.height, at[0]:at[0] + small.width] = np.array(small)[..., 3] / 255
                shade = np.clip(cv2.GaussianBlur(cv2.dilate(shade, np.ones((3, 3), np.uint8)), (0, 0), 1.0) * 0.85, 0, 1)
                dark = np.zeros((fr.height, fr.width, 4), np.uint8)
                dark[..., :3] = (rgb(COLOUR[f]) * 40).astype(np.uint8)
                dark[..., 3] = (shade * 255).astype(np.uint8)
                fr.alpha_composite(Image.fromarray(dark))
                fr.alpha_composite(small, at)
            fr.save(f'{CARDS}/frames/{f}_{kind}.png', optimize=True)


def ribbons():
    src = np.array(Image.open(f'{UI}/wstazka_r.webp').convert('RGBA'))
    h, s, v = to_hsv(src[..., :3])
    red = np.maximum(1 - smooth(h, 0.03, 0.06), smooth(h, 0.86, 0.92)) * smooth(s, 0.35, 0.6)
    mid = float(np.median(v[(red > 0.9) & (src[..., 3] > 230)]))
    for f in FACTIONS:
        out = tint(src, red, rgb(COLOUR[f]) * CLOTH[f], mid * 1.25, 0.75)
        Image.fromarray(out).save(f'{UI}/wstazka_{f}.webp', quality=88, method=6)


def cloth():
    src = np.array(Image.open(f'{UI}/cloth_r.jpg').convert('RGBA'))
    v = to_hsv(src[..., :3])[2]
    for f in FACTIONS:
        out = tint(src, np.ones(v.shape, np.float32), rgb(COLOUR[f]) * CLOTH[f], float(np.median(v)) * 1.05)
        Image.fromarray(out).convert('RGB').save(f'{UI}/cloth_{f}.jpg', quality=90)


def onyx():
    """Umarli in graphite, the author's choice of 23.12 (as the banners on their walls): the ash-green cloth and gem of the crest and the green corner gems lose
    their colour. Safe to run again: what is grey already is left alone."""
    for path, gain in [(f'{CARDS}/crests/undead.png', 0.62)] + [(f'{UI}/corner_undead_{c}.webp', 0.62) for c in ('tl', 'tr', 'bl', 'br')]:
        im = np.array(Image.open(path).convert('RGBA'))
        h, s, v = to_hsv(im[..., :3])
        w = smooth(h, 0.17, 0.23) * (1 - smooth(h, 0.56, 0.6)) * smooth(s, 0.03, 0.08)
        out = from_hsv(np.full_like(h, 0.61), np.full_like(s, 0.12), v * gain)
        im[..., :3] = (out * w[..., None] + im[..., :3] * (1 - w[..., None]) + 0.5).astype(np.uint8)
        Image.fromarray(im).save(path, **({'optimize': True} if path.endswith('png') else {'quality': 90, 'method': 6}))


if __name__ == '__main__':
    todo = sys.argv[1:] or ['frames', 'ribbons', 'cloth']
    for step in todo:
        {'frames': frames, 'ribbons': ribbons, 'cloth': cloth, 'onyx': onyx}[step]()
        print(step)
