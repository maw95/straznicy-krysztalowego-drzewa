"""(The card frames, and the brown Stado and bright gold Cesarstwo of 27.12, come from barwy_ui.py: do not run this script any more, its GUIDE is what the others read.)
Faction colours of the crests (17.12.2026): every crest has ONE guide colour, and its cloth and the gem at the top are in it.
The guide colours are the table GUIDE below (the same as docs/frakcje/BARWY.md and the review page .tmp/proporce).

Recolours (no Scenario credits, only Pillow + numpy + OpenCV):
 - the gem at the top of the crests of Umarli, Klan, Kompania, Piaski, Roj and Przyplyw (Przymierze, Horda, Stada and Szron already match);
 - the cloth of Umarli (black/grey -> ash green) and Roj (green -> moss olive, the red mushroom cap -> umber olive), so that they are not many-coloured.
The originals are kept in .tmp/zrodla/crests_orig/ on the first run, so the script can be run again.
Needs numpy and opencv-python-headless. Usage: python3 scripts/assets/crests_barwy.py [--frames] [--sheet]  (--frames also patches the corners of the card frames)"""
import os
import shutil
import sys

import cv2
import numpy as np
from PIL import Image, ImageChops

CRESTS = 'public/assets/cards/crests'
ORIG = '.tmp/zrodla/crests_orig'
BOX = (425, 420)

# Guide colour of each faction (hex) and the gem/cloth recolour: (hue 0..1, saturation, value gain) of the gem.
GUIDE = {
    'dawn': '#2F8F4E', 'horde': '#B22234', 'herds': '#7A4A28', 'undead': '#3A3A3E', 'clans': '#6A7686',
    'free': '#6B1A33', 'frost': '#C9D6E2', 'sands': '#F0C22E', 'swarm': '#8A8330', 'tides': '#20927C',
}
# gem: hue (0..1), saturation, value gain, darkest facet (0..1)
GEMS = {
    'free': (0.96, 0.9, 0.78, 0.20),
    'sands': (0.115, 0.92, 1.05, 0.58),
    'swarm': (0.16, 0.85, 0.95, 0.30),
    'tides': (0.455, 0.78, 0.92, 0.30),
}
# cloth: hue, saturation, value offset, value gain (applied to the non-gold pixels of the field)
CLOTH = {
    'swarm': (0.17, 0.72, 0.0, 1.0),
}  # (the graphite of Umarli: barwy_ui.py onyx)


def to_hsv(rgb):  # rgb uint8 HxWx3 -> float32 h 0..1, s, v
    hsv = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2HSV)
    return hsv[..., 0] / 360, hsv[..., 1], hsv[..., 2]


def from_hsv(h, s, v):
    hsv = np.stack([(h % 1.0) * 360, np.clip(s, 0, 1), np.clip(v, 0, 1)], -1).astype(np.float32)
    return np.clip(cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB) * 255 + 0.5, 0, 255).astype(np.uint8)


def gem_mask(im):
    """The diamond of the gem: found with the dark outline that separates it from the golden bezel."""
    v = im[..., :3].max(-1) / 255
    best = None
    for y in range(50, 85):
        for x0 in range(198, 230):
            lft = x0
            while lft > 150 and v[y, lft] > 0.22:
                lft -= 1
            rgt = x0
            while rgt < 280 and v[y, rgt] > 0.22:
                rgt += 1
            if best is None or rgt - lft > best[0]:
                best = (rgt - lft, y, lft, rgt)
    _, y, lft, rgt = best
    cx = (lft + rgt) / 2
    t, b = y, y
    while t > 0 and v[t, int(cx)] > 0.22:
        t -= 1
    while b < 140 and v[b, int(cx)] > 0.22:
        b += 1
    cy, hw, hh = (t + b) / 2, (rgt - lft) / 2, (b - t) / 2
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]
    d = np.abs(xx - cx) / hw + np.abs(yy - cy) / hh
    return (d <= 0.99) & (v > 0.1)


def recolor_gem(im, spec):
    hue, smin, vgain, floor = spec
    m = gem_mask(im)
    h, s, v = to_hsv(im[..., :3])
    lo, hi = np.percentile(v[m], 5), np.percentile(v[m], 97)
    vn = np.clip((v - lo) / max(hi - lo, 0.01), 0, 1)  # the facets' shading, whatever the old colour was
    vn = cv2.GaussianBlur(vn, (0, 0), 0.8)
    v2 = (floor + (1 - floor) * vn) * vgain
    s2 = smin * (1 - 0.65 * vn ** 5)  # the brightest facets turn pale, like a sparkle
    rgb = from_hsv(np.full_like(h, hue), s2, v2)
    out = im.copy()
    soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.7)[..., None]
    out[..., :3] = (rgb * soft + im[..., :3] * (1 - soft)).astype(np.uint8)
    return out


def recolor_cloth(im, key):
    hue, sat, voff, vgain = CLOTH[key]
    rgb = im[..., :3]
    h, s, v = to_hsv(rgb)
    opaque = im[..., 3] > 200
    like = (h > 0.18) & (h < 0.34) & (s > 0.3) & (v < 0.7)
    ok = opaque & like & (v > 0.12)
    ok[:95] = False  # the crossbar and the gem
    ok[345:] = False
    ok[:, :100] = False
    ok[:, 325:] = False
    n, lab = cv2.connectedComponents(ok.astype(np.uint8), connectivity=8)
    seeds = [(125, 200), (300, 200), (125, 130), (300, 130), (212, 120), (200, 300)]
    cloth = np.zeros(ok.shape, bool)
    for x, y in seeds:
        if lab[y, x]:
            cloth |= lab == lab[y, x]
    if True:  # Roj: the olive cloth
        new = from_hsv(h + (hue - 0.25), s * 0.92, v * vgain + voff)
        # the red mushroom cap lies inside the ring of beetles, apart from the cloth: umber olive
        cap = (((h < 0.045) | (h > 0.93)) & (s > 0.45) & opaque)
        cap[:120] = False
        cap_rgb = from_hsv(np.full_like(h, 0.12), np.full_like(s, 0.6), v * 0.8)
        new = np.where(cap[..., None], cap_rgb, new)
        cloth = cloth | cap
    soft = cv2.GaussianBlur(cloth.astype(np.float32), (0, 0), 0.6)[..., None]
    out = im.copy()
    out[..., :3] = (new * soft + rgb * (1 - soft)).astype(np.uint8)
    return out


def fix(key, img):
    """The colour fix of one crest (a 425x420 RGBA PIL image): used by main() and by faction_frames.py."""
    im = np.array(img.convert('RGBA'))
    if key in CLOTH:
        im = recolor_cloth(im, key)
    if key in GEMS:
        im = recolor_gem(im, GEMS[key])
    return Image.fromarray(im)


# Crests drawn anew (Scenario, 17.12), cut to the opaque box and fitted into 425x420:
#  clans: the bare hammer on an anvil, big and centred, without the ring of runes;
#  undead: a golden barrow with a stone doorway and a lantern on ash-green cloth, the whole emblem gold (the old one was green, brown and gold).
NEW = {'clans': '.tmp/zrodla/clans_herb/v2.png', 'undead': '.tmp/zrodla/undead_herb/v2.png'}


def new_crest(key):
    im = Image.open(NEW[key]).convert('RGBA')
    im = im.crop(im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox())
    k = min(BOX[0] / im.width, BOX[1] / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', BOX, (0, 0, 0, 0))
    out.paste(im, ((BOX[0] - im.width) // 2, (BOX[1] - im.height) // 2), im)
    return out


def patch_frames(key, crest):
    """Puts the new crest over the old one in the two top corners of the card frames (the sources of the frames are gone, so the frames are patched)."""
    base = Image.open('public/assets/cards/frames/dawn_hero.png').convert('RGBA')
    h, s, v = base.convert('RGB').convert('HSV').split()
    green = ImageChops.multiply(h.point(lambda x: 255 if 38 <= x <= 135 else 0), s.point(lambda x: 255 if x > 60 else 0))
    w, hh = base.size
    for kind in ('hero', 'support'):
        path = f'public/assets/cards/frames/{key}_{kind}.png'
        fr = Image.open(path).convert('RGBA')
        for x0, x1 in ((0, w // 4), (3 * w // 4, w)):
            box = green.crop((x0, 0, x1, hh // 7)).getbbox()
            bx0, by0, bx1, by1 = box[0] + x0, box[1], box[2] + x0, box[3]
            k = min((bx1 - bx0) / BOX[0], (by1 - by0) / BOX[1])
            ci = crest.resize((max(1, round(BOX[0] * k)), max(1, round(BOX[1] * k))), Image.LANCZOS)
            pos = ((bx0 + bx1) // 2 - ci.width // 2, (by0 + by1) // 2 - ci.height // 2)
            fr.alpha_composite(ci, pos)
        fr.save(path, optimize=True)


def main():
    os.makedirs(ORIG, exist_ok=True)
    for k in GUIDE:
        src = f'{ORIG}/{k}.png'
        if not os.path.exists(src):
            shutil.copy(f'{CRESTS}/{k}.png', src)
    for k in sorted(set(NEW) | set(GEMS) | set(CLOTH)):
        c = new_crest(k) if k in NEW else fix(k, Image.open(f'{ORIG}/{k}.png'))
        c.save(f'{CRESTS}/{k}.png', optimize=True)
        if '--frames' in sys.argv:
            patch_frames(k, c)
        print('crest', k)
    if '--sheet' in sys.argv:
        sheet = Image.new('RGB', (260 * 5, 260 * 2), (40, 34, 28))
        for i, k in enumerate(GUIDE):
            c = Image.open(f'{CRESTS}/{k}.png').convert('RGBA')
            c.thumbnail((260, 260))
            sheet.paste(c, ((i % 5) * 260, (i // 5) * 260), c)
        sheet.save('.tmp/proporce/sheet_herby.png')


if __name__ == '__main__':
    main()
