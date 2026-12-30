"""Puts the pictures made with scripts/animacje/grafiki.py (29.12.2026) into the game. ~/lokalne-wideo/venv/bin/python scripts/assets/grafiki_lokalne.py [karty|zdolnosci|relikwie|turniej ...]
From the repo root; sources: .tmp/grafiki/<plan>/<id>_<seed>.png, the chosen seeds below."""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = '.tmp/grafiki', 'public/assets'
# unit: (file, centre x, centre y, side of the square portrait), shares as in src/ui/cardCrops.ts
CARDS = {'basilisk': ('karty/basilisk_3', .56, .33, .62), 'drowner': ('karty/drowner_3', .57, .3, .56), 'drownedMaid': ('karty/drownedMaid_4', .5, .27, .52),
         'leshy': ('karty/leshy_3', .53, .32, .62), 'bies': ('karty/bies_3', .64, .4, .72), 'kikimora': ('karty/kikimora_4', .57, .34, .62),
         'rarog': ('karty5/rarog_zlozona_2', .66, .3, .56), 'lavaSnail': ('slimak/lavaSnail_4', .55, .45, .84), 'lightEater': ('karty/lightEater_2', .6, .42, .76)}
ABILITIES = {'stoneGaze': 'zdolnosci/stoneGaze_1', 'dragUnder': 'zdolnosci/dragUnder_1', 'lure': 'zdolnosci/lure_1', 'growForest': 'zdolnosci/growForest_1', 'trample': 'strat/trample_1',
             'snatch': 'zdolnosci/snatch_2', 'firstFlame': 'zdolnosci/firstFlame_1', 'lavaTrail': 'zdolnosci/lavaTrail_1', 'lightFeast': 'zdolnosci/lightFeast_3'}
RELICS = {name: f'relikwie2/{name}_{n}' for name, n in {
    'manaCrystal': 3, 'manaSpring': 2, 'spareBook': 1, 'masterChest': 3, 'sageSatchel': 1, 'wanderersKit': 3, 'oakHeart': 2, 'lionFang': 3, 'wardStone': 2, 'silverMirror': 1,
    'thornCrown': 3, 'livingSpring': 3, 'oathBanner': 1, 'roadBread': 3, 'windFeather': 2, 'warDrum': 3, 'winterBell': 2, 'shadowSeal': 1, 'phoenixAsh': 2, 'stormFlask': 3}.items()}
TREASURES = {'frost_vial': 2, 'fire_flask': 3, 'weak_scroll': 2, 'hunter_net': 1, 'dew': 1, 'fury': 2, 'unity_bell': 3, 'thorn_rune': 2, 'renewal_rune': 2, 'phoenix_feather': 1}
# Relics with real holes: the black seen through a loop, a crown or a chain goes too
HOLES = ('windFeather', 'thornCrown', 'lionFang', 'oathBanner', 'wanderersKit', 'spareBook')
MENU = 'turniej/puchar_wzor_3'


def source(name):
    return Image.open(f'{SRC}/{name}.png').convert('RGB')


def disc(im, size, inside=1.0):
    """The round picture on black: found by its bright box; `inside` below one leaves the painted rim out."""
    x0, y0, x1, y1 = im.convert('L').point(lambda v: 255 if v > 26 else 0).filter(ImageFilter.MedianFilter(5)).getbbox()
    cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 * inside
    piece = im.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r))).resize((size, size), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (size * 4, size * 4), 0)
    ImageDraw.Draw(m).ellipse((6, 6, size * 4 - 7, size * 4 - 7), fill=255)
    piece.putalpha(m.resize((size, size), Image.LANCZOS))
    return piece


def cards():
    for u, (f, x, y, side) in CARDS.items():
        im = source(f)
        w, h = im.size
        im.resize((640, round(640 * h / w)), Image.LANCZOS).save(f'{OUT}/cards/art/{u}.jpg', quality=88)
        s = side * h
        left, top = min(max(0, x * w - s / 2), w - s), min(max(0, y * h - s / 2), h - s)
        im.crop((round(left), round(top), round(left + s), round(top + s))).resize((256, 256), Image.LANCZOS).save(f'{OUT}/cards/portraits/{u}.jpg', quality=90)
        print(f'  {u}: [{(left + s / 2) / w:.3f}, {(top + s / 2) / h:.3f}, {side}],')


def abilities():
    ring = Image.open(f'{OUT}/cards/abilities/giftOfLife.png').convert('RGBA')
    size = ring.size[0]
    d = round(size * .72)
    for a, f in ABILITIES.items():
        full, at = ring.copy(), (size - d) // 2
        ImageDraw.Draw(full).ellipse((at - 8, at - 8, size - at + 7, size - at + 7), fill=(20, 12, 6, 255))
        full.alpha_composite(disc(source(f), d, .81), (at, at))
        inner = disc(source(f), 160, .81)
        for name, im in ((a, full), (f'{a}_inner', inner)):
            im.save(f'{OUT}/cards/abilities/{name}.png', optimize=True)
            im.save(f'{OUT}/cards/abilities/{name}.webp', quality=88, method=6)


def relics():
    """A bright object on black becomes a transparent picture: what is dark and joined to the edge goes, the glow stays half clear."""
    import numpy as np
    from scipy import ndimage
    os.makedirs(f'{OUT}/ikony/relikwie', exist_ok=True)
    for r, f in RELICS.items():
        c = np.asarray(source(f)).astype(float)
        light = c.max(-1)
        lab, _ = ndimage.label(light < 13)
        rim = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        out = np.isin(lab, rim[rim > 0])
        if r in HOLES:
            size = np.bincount(lab.ravel()); size[0] = 0
            out |= np.isin(lab, np.nonzero(size > 900)[0])
        near = ndimage.binary_dilation(out, iterations=4)
        a = np.where(out, 0., np.where(near, np.clip((light - 6) / 40, .3, 1), 1.))
        im = Image.fromarray(np.dstack([np.clip(c / np.maximum(a, .25)[..., None], 0, 255), a * 255]).astype('uint8'), 'RGBA')
        box = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        im = im.crop(box)
        can = Image.new('RGBA', (max(im.size) + 24,) * 2, (0, 0, 0, 0))
        can.alpha_composite(im, ((can.width - im.width) // 2, (can.height - im.height) // 2))
        can.resize((256, 256), Image.LANCZOS).save(f'{OUT}/ikony/relikwie/{r}.webp', quality=88, method=6)


def tournament():
    disc(source(MENU), 256).save(f'{OUT}/ikony/menu/ekspedycja.webp', quality=90, method=6)


def stages():
    """The medallions of the road of the Tournament (130e): a stage, a stage cleared, the boss."""
    os.makedirs(f'{OUT}/ui/turniej', exist_ok=True)
    for name, f in {'etap': 'kola/kolo_2', 'etap_wygrany': 'kola/kolo_zwyciestwo_2', 'etap_boss': 'kola/kolo_boss_2'}.items():
        disc(source(f), 192).save(f'{OUT}/ui/turniej/{name}.webp', quality=90, method=6)


def treasures():
    """The ten treasures of 130f, in the size of the older pictures."""
    for name, n in TREASURES.items():
        source(f'skarby/{name}_{n}').resize((400, 400), Image.LANCZOS).save(f'{OUT}/cards/treasures/cyfrowe/{name}.jpg', quality=85, optimize=True, progressive=True)


def markers():
    """The signs of the three new effects of 130f, in the size of the older ones."""
    for name in ('thorns', 'renewal', 'last_stand'):
        disc(source(f'znaczniki/{name}_2'), 128).save(f'{OUT}/markers/{name}.png', optimize=True)


PARTS = {'karty': cards, 'zdolnosci': abilities, 'relikwie': relics, 'turniej': tournament, 'etapy': stages, 'znaczniki': markers, 'skarby': treasures}
for part in sys.argv[1:] or PARTS:
    PARTS[part]()
