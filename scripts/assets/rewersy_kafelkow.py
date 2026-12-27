"""Reverses of the map tiles for the eight factions that had none or a medallion (17.12.2026), in the layout of the Horde's reverse:
the faction's emblem (cut out of its crest) lies straight on the patterned field, without a ring or a disc around it.
 - the base is tiles/back_horde.jpg with the helmet erased (inpainted + grain) and the red field recoloured to the faction's guide colour
   (the golden thorns of the frame stay gold);
 - the emblem is cut out of cards/crests/<id>.png (the gold of the emblem, its outline, and for Umarli and Roj the glass and the mushroom).
Przymierze (back_dawn.jpg) and Horda (back_horde.jpg) stay as they are. No Scenario credits.
Needs numpy and opencv-python-headless. Usage: python3 scripts/assets/rewersy_kafelkow.py [id ...] [--sheet]"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

from barwy_ui import before  # the crests before their new cloths of 27.12.2026: the emblems are easier to cut out of them

TILES = 'public/assets/tiles'
OUT = ''  # as in barwy_ui.py
CRESTS = 'public/assets/cards/crests'
CENTRE = (130, 148)  # the centre of the helmet on the Horde's back (the tile is 260x300)
EMBLEM_BOX = (158, 166)  # the largest emblem on the tile (the helmet was about 125 x 130)

# The field of each reverse: hue (0..1), saturation, brightness of the mid tone (the Horde's field is hue 0, 0.9, 0.42).
FIELD = {
    'herds': (0.062, 0.62, 0.42),
    'undead': (0.61, 0.13, 0.30),
    'clans': (0.60, 0.17, 0.62),
    'free': (0.945, 0.82, 0.36),
    'frost': (0.58, 0.06, 0.98),
    'sands': (0.116, 0.84, 0.98),
    'swarm': (0.155, 0.74, 0.52),
    'tides': (0.47, 0.82, 0.40),
}
# What belongs to the emblem: the gold (min saturation), whether to fill the glass/mushroom inside, the closing radius.
EMBLEM = {
    'herds': dict(smin=0.55, fill=True, hmin=0.09, outline=dict(zone=(124, 330, 112, 313), cuts=[(285, 340, 100, 156), (285, 340, 270, 320)], vmax=0.34, gold=True)),  # orange cloth, gold horns
    'undead': dict(smin=0.45, vmin=0.3, fill=True, minarea=200),
    'clans': dict(smin=0.40, vmin=0.26, fill=False),
    'free': dict(smin=0.45, vmin=0.36, fill=False),
    'frost': dict(smin=0.45, vmin=0.36, fill=False, minarea=700),  # bits of the frame's corners and the snow pattern
    'sands': dict(smin=0.55, fill=True, outline=dict(zone=(124, 352, 122, 304), cuts=[], vmax=0.5, polys=[[(212, 252), (141, 335), (284, 335)]])),  # gold on a gold cloth: the emblem is what its dark outline encloses
    'swarm': dict(smin=0.55, fill=True),
    'tides': dict(smin=0.45, vmin=0.36, fill=False),
}


def hsv(rgb):
    x = cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2HSV)
    return x[..., 0] / 360, x[..., 1], x[..., 2]


def rgb_from(h, s, v):
    x = np.stack([(h % 1.0) * 360, np.clip(s, 0, 1), np.clip(v, 0, 1)], -1).astype(np.float32)
    return np.clip(cv2.cvtColor(x, cv2.COLOR_HSV2RGB) * 255 + 0.5, 0, 255).astype(np.uint8)


def horde_parts():
    """The Horde's back cut into: the clean field (helmet erased), the mask of the red field and the mask of the outside of the hexagon."""
    im = cv2.cvtColor(cv2.imread(f'{TILES}/back_horde.jpg'), cv2.COLOR_BGR2RGB)
    h, s, v = hsv(im)
    field = ((h < 0.04) | (h > 0.93)) & (s > 0.5)
    outside = (h > 0.4) & (h < 0.6) & (v < 0.2)
    box = np.zeros(h.shape, bool)
    box[70:220, 56:206] = True
    cand = (box & ~field & ~outside).astype(np.uint8)
    cand = cv2.dilate(cand, np.ones((3, 3), np.uint8))
    n, lab, stats, cen = cv2.connectedComponentsWithStats(cand, connectivity=8)
    helmet = np.zeros(h.shape, np.uint8)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] > 120 and np.hypot(cen[i][0] - CENTRE[0], cen[i][1] - CENTRE[1]) < 72:
            helmet[lab == i] = 1
    helmet = cv2.dilate(helmet, np.ones((11, 11), np.uint8))
    clean = cv2.inpaint(im, helmet, 14, cv2.INPAINT_TELEA)
    # grain and a faint mottling in place of the smear
    rng = np.random.default_rng(7)
    grain = cv2.GaussianBlur(rng.normal(0, 1, h.shape).astype(np.float32), (0, 0), 0.9) * 9
    mott = cv2.GaussianBlur(rng.normal(0, 1, h.shape).astype(np.float32), (0, 0), 6) * 20
    soft = cv2.GaussianBlur(helmet.astype(np.float32), (0, 0), 3)[..., None]
    noise = (grain + mott)[..., None]
    clean = np.clip((clean.astype(np.float32) + noise * soft) * (1 - 0.14 * soft), 0, 255).astype(np.uint8)
    return clean, outside


def background(key, clean, outside):
    """The Horde's field in the faction's colour; gold trim, cream and the outside of the hexagon stay."""
    h, s, v = hsv(clean)
    trim = ((h > 0.07) & (h < 0.18) & (s > 0.3) & (v > 0.45)) | ((s < 0.3) & (v > 0.5))
    trim = cv2.dilate(trim.astype(np.uint8), np.ones((2, 2), np.uint8)).astype(bool)
    keep = trim | outside
    ht, st, vt = FIELD[key]
    vref = 0.42
    s2 = np.clip(st * np.clip(s / 0.9, 0.25, 1.15), 0, 1)
    v2 = v * (vt / vref)
    new = rgb_from(np.full_like(h, ht), s2, v2)
    w = cv2.GaussianBlur((~keep).astype(np.float32), (0, 0), 0.6)[..., None]
    return (new * w + clean * (1 - w)).astype(np.uint8)


def emblem(key):
    """The emblem cut out of the crest: RGBA, tight."""
    if key == 'swarm':  # the mushroom alone (28.12.2026)
        return Image.open('scripts/assets/godlo_roju.webp').convert('RGBA')
    im = np.array(before(f'{CRESTS}/{key}.png'))
    p = EMBLEM[key]
    h, s, v = hsv(im[..., :3])
    opaque = im[..., 3] > 200
    gold = (h > p.get('hmin', 0.075)) & (h < 0.165) & (s > p['smin']) & (v > p.get('vmin', 0.5)) & opaque
    # the frame, the bar, the spears: gold connected to the left bar of the frame
    gl = gold.copy()
    n, lab = cv2.connectedComponents(gl.astype(np.uint8), connectivity=8)
    frame = np.zeros_like(gold)
    for pt in [(92, 200), (330, 200), (212, 55), (100, 120)]:
        if lab[pt[1], pt[0]]:
            frame |= lab == lab[pt[1], pt[0]]
    frame = cv2.dilate(frame.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    zone = np.zeros_like(gold)
    zone[100:340, 112:313] = True
    em = gold & ~frame & zone
    if p.get('outline'):  # the emblem is what its dark outline encloses
        o = p['outline']
        z2 = np.zeros_like(gold)
        y0, y1, x0, x1 = o['zone']
        z2[y0:y1, x0:x1] = True
        for cy0, cy1, cx0, cx1 in o['cuts']:
            z2[cy0:cy1, cx0:cx1] = False
        red0 = ((h > 0.92) | (h < 0.04)) & (s > 0.45)
        line = ((v < o['vmax']) & ~red0 & z2 & ~frame).astype(np.uint8)
        line = cv2.morphologyEx(line, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        if 'low' in o:  # the lower part (the pyramid) has gaps in its outline
            ly, lk = o['low']
            low = cv2.morphologyEx(line[ly:], cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (lk, lk)))
            line[ly:] = low
        em = line > 0
        if o.get('gold'):  # plus the bright gold itself (the outline of the horns is open at the top)
            g2 = (h > p['hmin']) & (s > 0.55) & (v > 0.6) & z2 & ~frame
            em = em | cv2.morphologyEx(g2.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
        for poly in o.get('polys', []):  # a shape whose outline has gaps: filled by hand
            pm = np.zeros(em.shape, np.uint8)
            cv2.fillPoly(pm, [np.array(poly, np.int32)], 1)
            em = em | (pm > 0)
    if p['fill']:
        em = cv2.morphologyEx(em.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3) if p.get('outline') else (13, 13)))
        ff = em.copy()
        pad = np.pad(ff, 1)
        cv2.floodFill(pad, None, (0, 0), 2)
        em = ((pad[1:-1, 1:-1] != 2) | (ff > 0)).astype(np.uint8)
    em = em.astype(np.uint8)
    em = cv2.morphologyEx(em, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    # small holes in the shaded gold would show the field through the emblem: fill them (big gaps, like the cloth inside a crown, stay open)
    inv = (1 - em).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for i in range(1, n):
        x, y, w, hh, area = st[i]
        if area < 260 and x > 0 and y > 0 and x + w < em.shape[1] and y + hh < em.shape[0]:
            em[lab == i] = 1
    if p.get('stones'):  # the barrow under the lantern: dull brown on the green cloth, next to the gold
        stones = ((np.abs(h - 0.30) > 0.09) & (v > 0.16) & opaque & zone & ~frame).astype(np.uint8)
        near = cv2.dilate(em, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
        stones = cv2.morphologyEx(stones & near, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        em = em | stones
    # the dark outline around the gold
    red = ((h > 0.92) | (h < 0.04)) & (s > 0.45)
    dark = ((v < 0.24) & ~red).astype(np.uint8) & (cv2.dilate(frame.astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)
    em = em | (cv2.dilate(em, np.ones((5, 5), np.uint8)) & dark)
    # small specks are not part of the emblem
    n, lab, st, _ = cv2.connectedComponentsWithStats(em, connectivity=8)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < p.get('minarea', 90):
            em[lab == i] = 0
    a = cv2.GaussianBlur(em.astype(np.float32), (0, 0), 0.8)
    if key == 'undead':  # the grey cloth seen through the gate belongs to the field
        a = a * ~((s < 0.22) & (v > 0.07) & (v < 0.4))
    rgba = np.dstack([im[..., :3], (a * 255).astype(np.uint8)])
    pil = Image.fromarray(rgba)
    return pil.crop(pil.getchannel('A').point(lambda x: 255 if x > 20 else 0).getbbox())


def compose(key, clean, outside):
    bg = Image.fromarray(background(key, clean, outside)).convert('RGBA')
    em = emblem(key)
    k = min(EMBLEM_BOX[0] / em.width, EMBLEM_BOX[1] / em.height, 1.0)
    em = em.resize((round(em.width * k), round(em.height * k)), Image.LANCZOS)
    pos = (CENTRE[0] - em.width // 2, CENTRE[1] - em.height // 2)
    # a soft dark shadow under the emblem, like the one under the helmet
    sh = Image.new('RGBA', bg.size, (0, 0, 0, 0))
    a = Image.new('L', bg.size, 0)
    a.paste(em.getchannel('A'), (pos[0], pos[1] + 3))
    a = Image.fromarray(cv2.GaussianBlur(np.array(a), (0, 0), 3.2).astype(np.uint8)).point(lambda x: int(x * 0.62))
    sh.putalpha(a)
    bg.alpha_composite(sh)
    bg.alpha_composite(em, pos)
    return bg.convert('RGB')


def main():
    keys = [a for a in sys.argv[1:] if not a.startswith('--')] or list(FIELD)
    clean, outside = horde_parts()
    out = {}
    for k in keys:
        out[k] = compose(k, clean, outside)
        out[k].save(f'{OUT}{TILES}/back_{k}.jpg', quality=90) if '--dry' not in sys.argv else None
        print('back', k)
    if '--sheet' in sys.argv:
        ids = ['dawn', 'horde'] + keys
        cols = 5
        sheet = Image.new('RGB', (260 * cols, 300 * ((len(ids) + cols - 1) // cols)), (20, 30, 30))
        for i, k in enumerate(ids):
            t = out.get(k) or Image.open(f'{TILES}/back_{k}.jpg').convert('RGB')
            sheet.paste(t, ((i % cols) * 260, (i // cols) * 300))
        sheet.save('.tmp/proporce/sheet_rewersy.png')


if __name__ == '__main__':
    main()
