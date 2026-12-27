"""One colour per faction, everywhere in the interface (23.12.2026): the guide colours of docs/frakcje/BARWY.md (GUIDE in crests_barwy.py) put into

 - the card frames (cards/frames/<id>_{hero,support}.png): made anew from the Covenant's frames, with the Covenant's own corner banner (same shape, size and
   place) in the faction's colour and only the emblem of the faction's crest on it; no second banner is pasted over it any more;
 - the ribbons (ui/wstazka_<id>.webp), the cloth of the primary buttons (ui/cloth_<id>.jpg) and the Free Company's corner gems.

The Covenant and the Horde keep their painted originals. No Scenario credits. Replaces the frame part of herds/clans/tides/free/faction_frames.py, ramki_barwy.py,
ribbon_tints.py and cloth_tints.py. Usage: uv run --no-project --with numpy --with opencv-python-headless --with pillow python scripts/assets/barwy_ui.py [frames] [ribbons] [cloth]"""
import io
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image

from crests_barwy import GUIDE, from_hsv, recolor_gem, to_hsv

CARDS, UI = 'public/assets/cards', 'public/assets/ui'
OUT = ''  # another folder in front of the paths of the results, to look at a proposal without touching the game
COLOUR = dict(GUIDE)
# The pictures before the new colours of 27.12.2026 (Stado brown, Cesarstwo bright gold, Klan a little darker): the emblems are cut out of these crests (gold is
# easier to tell from the old cloths) and the recolours start from them, so every step can be run again.
BEFORE = 'e6b1c6a3'
FACTIONS = [f for f in GUIDE if f not in ('dawn', 'horde')]
# How bright the fields of a card frame are against the guide colour: the names on them are cream, so most are darkened a little (Szron stays pale and has dark letters, UnitCard.tsx).
FIELD = {'herds': 0.9, 'undead': 0.95, 'clans': 0.95, 'free': 1.0, 'frost': 0.9, 'sands': 0.8, 'swarm': 0.85, 'tides': 0.8}
# The ribbons and buttons: the middle of the cloth against the guide colour. Pearl keeps dark letters (styles.css), so it stays pale.
CLOTH = {'herds': 0.95, 'undead': 0.95, 'clans': 0.8, 'free': 0.95, 'frost': 0.98, 'sands': 0.9, 'swarm': 0.88, 'tides': 0.88}


def rgb(hexa):
    return np.array([int(hexa[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def before(path):
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{BEFORE}:{path}'], check=True, capture_output=True).stdout)).convert('RGBA')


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


def emblem_mask(faction):
    """Which pixels of the old crest are its golden emblem (0 or 1), and how bright they are."""
    im = np.array(before(f'{CARDS}/crests/{faction}.png'))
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
    return m, v


def emblem(faction):
    """The golden emblem of the crest cut out of its cloth (RGBA, tight box)."""
    if faction == 'swarm':  # the mushroom in the mandibles of a stag beetle
        return Image.open('scripts/assets/godlo_roju.webp').convert('RGBA')
    m, v = emblem_mask(faction)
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
            fr.save(f'{OUT}{CARDS}/frames/{f}_{kind}.png', optimize=True)


def ribbons():
    src = np.array(Image.open(f'{UI}/wstazka_r.webp').convert('RGBA'))
    h, s, v = to_hsv(src[..., :3])
    red = np.maximum(1 - smooth(h, 0.03, 0.06), smooth(h, 0.86, 0.92)) * smooth(s, 0.35, 0.6)
    mid = float(np.median(v[(red > 0.9) & (src[..., 3] > 230)]))
    for f in FACTIONS:
        out = tint(src, red, rgb(COLOUR[f]) * CLOTH[f], mid * 1.25, 0.75)
        Image.fromarray(out).save(f'{OUT}{UI}/wstazka_{f}.webp', quality=88, method=6)


def cloth():
    src = np.array(Image.open(f'{UI}/cloth_r.jpg').convert('RGBA'))
    v = to_hsv(src[..., :3])[2]
    for f in FACTIONS:
        out = tint(src, np.ones(v.shape, np.float32), rgb(COLOUR[f]) * CLOTH[f], float(np.median(v)) * 1.05)
        Image.fromarray(out).convert('RGB').save(f'{OUT}{UI}/cloth_{f}.jpg', quality=90)


# The recoloured crests: the brightness of the plain cloth on the old crest and how bright it is on the new one, against the guide colour.
CREST = {'herds': (0.62, 1.0), 'sands': (0.9, 0.98), 'clans': (0.33, 0.68), 'undead': (0.2, 0.95)}


def crest_cloth(f, im):
    """How much of each pixel of the old crest is cloth (0..1): the inside of the banner without its golden border and the emblem."""
    h, s, v = to_hsv(im[..., :3])
    inside = np.zeros(h.shape, np.uint8)
    cv2.fillConvexPoly(inside, np.array([(104, 98), (322, 98), (322, 318), (213, 386), (104, 318)], np.int32), 1)
    if f == 'sands':  # gold on gold: the cloth is the pale sandy part, the emblem is what `emblem_mask` finds
        w = smooth(h, 0.055, 0.075) * (1 - smooth(s, 0.9, 0.98)) * smooth(v, 0.3, 0.45)
        w = w * (1 - cv2.dilate(emblem_mask(f)[0], np.ones((3, 3), np.uint8)))
    elif f == 'herds':
        w = 1 - smooth(h, 0.082, 0.094) * smooth(v, 0.3, 0.42)
    else:
        w = 1 - smooth(s, 0.3, 0.45)
    return w * inside


def swarm_crest():
    """The crest of Roj: the old banner without the beetles, new olive cloth, a golden mushroom in the mandibles of a beetle."""
    im = np.array(before(f'{CARDS}/crests/swarm.png'))
    h, s, v = to_hsv(im[..., :3])
    inside = np.zeros(h.shape, np.uint8)
    cv2.fillConvexPoly(inside, np.array([(104, 112), (321, 112), (321, 322), (213, 388), (104, 322)], np.int32), 1)
    olive = (h > 0.15) & (h < 0.36) & (s > 0.3) & (v > 0.1)
    zone = np.zeros(h.shape, np.uint8)
    cv2.ellipse(zone, (212, 226), (106, 124), 0, 0, 360, 1, -1)
    hole = cv2.dilate((~olive).astype(np.uint8) & zone, np.ones((5, 5), np.uint8)) & zone & inside
    # The whole cloth is laid anew (a patch where the old emblem was would show): soft folds hanging from the two upper corners, darker along the golden border.
    whole = inside.copy()
    whole[78:112, 100:325] = 1  # under the rod, between the golden leaves; not the gem
    ry, rx = np.mgrid[0:112, 0:h.shape[1]]
    whole[:112][np.abs(rx - 212.5) < (112 - ry) * 1.35 + 4] = 0
    w = np.maximum(olive & (v > 0.06), hole > 0).astype(np.uint8) * whole
    w = cv2.morphologyEx(w, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) & (np.maximum(olive, v < 0.3) | (hole > 0)).astype(np.uint8)
    w[330:360, 200:216] = 1
    w[135:275, 111:315] = 1
    for part in (0, 1):  # crumbs of the old wreath on the cloth, green glints on the gold
        n, lab, stat, _ = cv2.connectedComponentsWithStats((w == part).astype(np.uint8), connectivity=4)
        for i in range(1, n):
            x, y, bw, bh, area = stat[i]
            if area < 160 and (part or (y > 130 and x > 116 and x + bw < 312 and y + bh < 318)):
                w[lab == i] = 1 - part
    yy, xx = np.mgrid[0:h.shape[0], 0:h.shape[1]].astype(np.float32)
    dx = np.abs(xx - 212.5)
    spread = np.arctan2(108 - dx, yy - 70)  # the angle around the corner of the banner
    folds = np.sin(spread * 15) * 0.6 + np.sin(spread * 27 + 1.3) * 0.4
    folds *= smooth(dx, 20, 75) * (1 - smooth(yy, 250, 370) * 0.6)
    edge = smooth(cv2.GaussianBlur(cv2.distanceTransform(w, cv2.DIST_L2, 5), (0, 0), 3), 0, 26)
    weave = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, h.shape).astype(np.float32), (0, 0), 0.8)
    light = (0.5 + 0.5 * edge) * (1 + 0.24 * folds + 0.04 * weave)
    cloth_rgb = np.clip(rgb(COLOUR['swarm'])[None, None] * 0.95 * light[..., None], 0, 1)
    t = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 0.7)[..., None]
    plain = im.copy()
    plain[..., :3] = (cloth_rgb * 255 * t + im[..., :3] * (1 - t) + 0.5).astype(np.uint8)
    out = Image.fromarray(plain)
    e = emblem('swarm')
    k = min(186 / e.width, 200 / e.height)
    e = e.resize((round(e.width * k), round(e.height * k)), Image.LANCZOS)
    out.alpha_composite(e, (212 - e.width // 2, 228 - e.height // 2))  # the point of the banner is at x = 212
    out.save(f'{OUT}{CARDS}/crests/swarm.png', optimize=True)


# The gem of the crest: hue, saturation, brightness, the darkest facet.
GEM = {'herds': (0.07, 0.72, 0.72, 0.3), 'sands': (0.13, 0.85, 1.08, 0.5), 'clans': (0.59, 0.13, 0.78, 0.25), 'undead': (0.735, 0.62, 0.5, 0.25)}


def crests(names=('herds', 'sands', 'clans', 'undead')):
    """The cloth of the crest and the gem on top of it in the new guide colour."""
    for f in names:
        im = np.array(before(f'{CARDS}/crests/{f}.png'))
        mid, k = CREST[f]
        # Bright gold turns green in its shades, so the Empire's cloth is a little warmer than the guide colour.
        out = tint(im, crest_cloth(f, im), rgb('#F7BC34' if f == 'sands' else COLOUR[f]) * k, mid, 0.9)
        out = recolor_gem(out, GEM[f])
        Image.fromarray(out).save(f'{OUT}{CARDS}/crests/{f}.png', optimize=True)


# The gems in the corners of the windows: hue (None: as it was), saturation against the old one, brightness.
CORNER = {'herds': (None, 0.9, 0.62), 'sands': (None, 1.1, 1.12), 'clans': (0.59, 0.3, 0.78), 'undead': (0.735, 6, 0.55)}


def corners():
    for f, (hue, sat, gain) in CORNER.items():
        for c in ('tl', 'tr', 'bl', 'br'):
            im = np.array(before(f'{UI}/corner_{f}_{c}.webp'))
            h, s, v = to_hsv(im[..., :3])
            yy, xx = np.mgrid[0:112, 0:112]
            cx, cy = (40 if c[1] == 'l' else 72), (41 if c[0] == 't' else 70)
            w = 1 - smooth(np.hypot(xx - cx, yy - cy), 13, 15.5)
            out = from_hsv(h if hue is None else np.full_like(h, hue), s * sat, v * gain)
            im[..., :3] = (out * w[..., None] + im[..., :3] * (1 - w[..., None]) + 0.5).astype(np.uint8)
            Image.fromarray(im).save(f'{OUT}{UI}/corner_{f}_{c}.webp', quality=90, method=6)


# The stone behind the windows: the middle colour. Letters on it are cream, so Szron and Cesarstwo are as pale as they can be (with a shadow, styles.css).
SLATE = {'sands': '#94771C', 'frost': '#7A858F', 'undead': '#241A38'}


def slate():
    im = np.array(before(f'{UI}/slate_herds.jpg'))
    h, s, v = to_hsv(im[..., :3])
    if not OUT:  # brown instead of straw
        Image.fromarray(from_hsv(np.full_like(h, 0.068), np.clip(s * 0.95, 0, 0.62), v * 0.92)).save(f'{UI}/slate_herds.jpg', quality=88)
    for f, colour in SLATE.items():
        k = (v / float(np.mean(v))) ** 0.75
        Image.fromarray((np.clip(rgb(colour)[None, None] * k[..., None], 0, 1) * 255).astype(np.uint8)).save(f'{OUT}{UI}/slate_{f}.jpg', quality=86)


if __name__ == '__main__':
    todo = sys.argv[1:] or ['frames', 'ribbons', 'cloth']
    for step in todo:
        {'crests': crests, 'swarm': swarm_crest, 'corners': corners, 'slate': slate, 'frames': frames, 'ribbons': ribbons, 'cloth': cloth}[step]()
        print(step)
