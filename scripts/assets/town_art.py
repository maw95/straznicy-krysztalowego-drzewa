"""Painted settlement screens (17.12.2026): one painted empty town per faction and building layers cut out of repaints of it.

Sources in .tmp/town/<faction>/: base.png (empty town), a.png (all buildings at their top level + first dwelling of every tier + the wall),
b.png (first-level buildings + second dwellings + the moat). a_in.jpg / b_in.jpg are the collages sent to the image model.

Usage: python3 scripts/assets/town_art.py compose <faction>   # base.png -> a_in.jpg, b_in.jpg
       python3 scripts/assets/town_art.py layers <faction>    # base/a/b.png -> public/assets/osady/town/<faction>/ + preview.jpg
The slots must match TOWN_SLOTS in src/ui/townArt.ts. They do not overlap, so any set of standing buildings composes cleanly."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageStat

W, H = 2048, 960
SRC = Path('.tmp/town')
ART = Path('public/assets/osady')
WALL_TOP = 780
# A land with a tall wall (painted separately into wall.png over a.png): where its layer starts. Must match TALL_WALLS in src/ui/townArt.ts.
TALL_WALLS = {k: 560 for k in ('herds', 'dawn', 'horde', 'clans', 'tides', 'free', 'undead', 'frost', 'sands', 'swarm')}
# Its outline: towers at the two edges, the gate a little above the palisade.
TALL_OUTLINE = [(0, 570), (175, 570), (175, 770), (800, 770), (800, 722), (1270, 722), (1270, 770), (1850, 770), (1850, 570), (2048, 570), (2048, 960), (0, 960)]
# Lands whose layers get a touch more colour, contrast and sharpness (saturation, contrast, sharpness).
GRADE = {k: (1.04, 1.04, 1.5) for k in ('herds', 'dawn', 'horde', 'clans', 'tides', 'free', 'undead', 'frost', 'sands', 'swarm')}
# slot -> (x0, y0, x1, y1) in pixels of the 2048x960 picture
SLOTS = {
    'magic': (50, 40, 360, 375), 'unique1': (370, 110, 690, 375), 'council': (700, 40, 1200, 375),
    'unique2': (1210, 130, 1500, 375), 'unique3': (1510, 150, 1765, 375), 'spark': (1775, 120, 2030, 375),
    'dwelling-5': (50, 378, 380, 572), 'hospital': (390, 378, 720, 572), 'tavern': (730, 378, 990, 572),
    'forge': (1440, 378, 1735, 572), 'dwelling-6': (1745, 378, 2040, 572),
    'dwelling-4': (30, 575, 330, 778), 'dwelling-2': (340, 575, 640, 778), 'treasury': (650, 575, 950, 778),
    'barracks': (960, 440, 1430, 778), 'dwelling-3': (1440, 575, 1710, 778), 'market': (1720, 575, 2030, 778),
}
# Lands with their own layout (the author's pilot): slot -> (centre x %, bottom y %, height %) of its picture, and the box cut for it.
# Must match LAND_SLOTS in src/ui/townArt.ts.
BASE_PLACE = {'magic': (15, 38, 28.8), 'unique1': (33, 36, 21.6), 'council': (50, 42, 32.4), 'unique3': (71, 43, 21.6), 'unique2': (88, 47, 19), 'tavern': (39, 52, 17),
    'hospital': (24, 58, 22.8), 'spark': (91, 64, 18), 'forge': (63, 58, 24), 'dwelling-6': (78, 66, 25), 'dwelling-4': (10, 82, 22.8), 'dwelling-2': (25, 79, 18),
    'treasury': (39, 80, 26.4), 'barracks': (56, 80, 36), 'dwelling-3': (70, 82, 19), 'dwelling-5': (8, 62, 22), 'market': (86, 82, 25)}
LAND_SLOTS = {'herds': {'magic': (180, 79, 430, 369), 'unique1': (564, 129, 788, 351), 'council': (859, 83, 1189, 407), 'unique3': (1341, 196, 1568, 418), 'unique2': (1691, 259, 1915, 456),
    'tavern': (708, 327, 890, 504), 'hospital': (370, 328, 613, 562), 'spark': (1771, 432, 1957, 620), 'forge': (1167, 316, 1413, 561), 'dwelling-6': (1466, 384, 1728, 639),
    'dwelling-4': (110, 559, 299, 793), 'dwelling-2': (417, 576, 607, 765), 'treasury': (658, 505, 939, 772), 'barracks': (964, 413, 1331, 769), 'dwelling-3': (1323, 595, 1543, 793),
    'dwelling-5': (47, 374, 280, 600), 'market': (1630, 538, 1892, 792)}}
LEVELLED = ['barracks', 'market', 'hospital', 'forge', 'magic', 'treasury']


def slots_of(f: str) -> dict:
    """Boxes of the land's layout: Herds' own, the others' from where their sprites stand (both variants, plus a margin)."""
    if f in LAND_SLOTS:
        return LAND_SLOTS[f]
    boxes: dict = {}
    for variant in 'ab':
        for slot, (_, name) in sprite_names(f, variant).items():
            sprite, (x, y) = placed_sprite(f, slot, name)
            bb = sprite.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
            b = (x + bb[0] - 10, y + bb[1] - 10, x + bb[2] + 10, y + bb[3] + 10)
            old = boxes.get(slot)
            boxes[slot] = b if not old else (min(old[0], b[0]), min(old[1], b[1]), max(old[2], b[2]), max(old[3], b[3]))
    return {k: (max(0, v[0]), max(0, v[1]), min(W, v[2]), min(H, v[3])) for k, v in boxes.items()}


def placed_sprite(f: str, slot: str, name: str) -> tuple[Image.Image, tuple[int, int]]:
    """The sprite scaled and positioned in its slot: by the land's own placement, or fitted into the slot box."""
    s = Image.open(ART / f'{name}.webp').convert('RGBA')
    cx, by, h = BASE_PLACE[slot]
    hh = round(h / 100 * H)
    k = hh / s.height
    if f != 'herds':
        # fit what the sprite really covers into the size Herds' sprite covers in this place
        bb = s.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
        rx0, ry0, rx1, ry1 = LAND_SLOTS['herds'][slot]
        k = min(k, (rx1 - rx0 - 20) / (bb[2] - bb[0]), (ry1 - ry0 - 20) / (bb[3] - bb[1]))
    s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    return s, (round(cx / 100 * W - s.width / 2), round(by / 100 * H - s.height))
    x0, y0, x1, y1 = SLOTS[slot]  # (the older, shared layout)
    x0, y0, x1, y1 = SLOTS[slot]
    k = min(0.95 * (y1 - y0) / s.height, 0.92 * (x1 - x0) / s.width)
    s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    return s, ((x0 + x1 - s.width) // 2, y1 - 6 - s.height)


def sprite_names(f: str, variant: str) -> dict[str, tuple[str, str]]:
    """slot -> (layer key, sprite file) of one painting."""
    info = json.loads((SRC / 'factions.json').read_text())[f]
    out = {}
    for b in LEVELLED:
        level = 2 if variant == 'a' else 1
        out[b] = (f'{b}{level}', f'{f}_treasury{"2" if level == 2 else ""}' if b == 'treasury' else f'{f}_{b}{level}')
    for tier in (2, 3, 4, 5, 6):
        units = [u for t, u in info['dwellings'] if t == tier]
        i = 0 if variant == 'a' else 1
        if i < len(units):
            out[f'dwelling-{tier}'] = (f'dw_{units[i]}', f'dwelling_{units[i]}')
    if variant == 'a':
        out['council'] = ('council', f'{f}_council1')
        out['tavern'] = ('tavern', f'{f}_tavern1')
        out['spark'] = ('spark', f'{f}_spark1')
        for i, b in enumerate(info['unique']):
            out[f'unique{i + 1}'] = (b, f'{f}_{b}1')
    return out


def compose(f: str) -> None:
    base = Image.open(SRC / f / 'base.png').convert('RGBA').resize((W, H), Image.LANCZOS)
    for variant in 'ab':
        im = base.copy()
        for slot, (_, name) in sprite_names(f, variant).items():
            s, at = placed_sprite(f, slot, name)
            im.alpha_composite(s, at)
        wall = Image.open(ART / f'{f}_walls{2 if variant == "a" else 1}.webp').convert('RGBA')
        wall = wall.resize((W, round(wall.height * W / wall.width)), Image.LANCZOS)
        layer = Image.new('RGBA', (W, H))
        layer.paste(wall, (0, 800))
        Image.alpha_composite(im, layer).convert('RGB').save(SRC / f / f'{variant}_in.jpg', quality=94)


def mask_of(base: Image.Image, painted: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    """Alpha of what the painting added inside the box: the changed pixels, closed, holes filled, soft edge."""
    a, b = base.crop(box), painted.crop(box)
    d = ImageChops.difference(a, b).split()
    m = ImageChops.lighter(ImageChops.lighter(d[0], d[1]), d[2]).filter(ImageFilter.GaussianBlur(2))
    m = m.point(lambda v: 255 if v > 34 else 0).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.MinFilter(7))
    pad = Image.new('L', (m.width + 2, m.height + 2), 0)
    pad.paste(m, (1, 1))
    ImageDraw.floodfill(pad, (0, 0), 128)
    m = pad.crop((1, 1, m.width + 1, m.height + 1)).point(lambda v: 0 if v == 128 else 255)
    # a feathered frame, so that nothing ends with a straight cut at the slot's edge
    frame = Image.new('L', m.size, 0)
    ImageDraw.Draw(frame).rounded_rectangle((3, 3, m.width - 4, m.height - 4), 18, fill=255)
    return ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(2)), frame.filter(ImageFilter.GaussianBlur(3)))


def load(f: str, name: str, base: Image.Image | None) -> Image.Image:
    im = Image.open(SRC / f / f'{name}.png').convert('RGB').resize((W, H), Image.LANCZOS)
    if base is None:
        return im
    # undo a global colour drift of the repaint (measured on the sky, which nothing is built on)
    sky = (0, 0, W, 90)
    want, got = ImageStat.Stat(base.crop(sky)).mean, ImageStat.Stat(im.crop(sky)).mean
    return Image.merge('RGB', [c.point(lambda v, d=want[i] - got[i]: v + d) for i, c in enumerate(im.split())])


def grade(f: str, im: Image.Image) -> Image.Image:
    if f not in GRADE:
        return im
    for enhance, k in zip((ImageEnhance.Color, ImageEnhance.Contrast, ImageEnhance.Sharpness), GRADE[f]):
        # contrast pivots on a fixed grey, so that every crop of the picture changes in the same way
        if enhance is ImageEnhance.Contrast:
            im = im.point(lambda v, k=k: round(110 + (v - 110) * k))
        else:
            im = enhance(im).enhance(k)
    return im


def tall_wall(f: str, under: Image.Image) -> None:
    painted = load(f, 'wall', load(f, 'base', None))
    under = load(f, under, load(f, 'base', None))
    region = Image.new('L', (W, H))
    ImageDraw.Draw(region).polygon(TALL_OUTLINE, fill=255)
    d = ImageChops.difference(under, painted).split()
    m = ImageChops.lighter(ImageChops.lighter(d[0], d[1]), d[2]).filter(ImageFilter.GaussianBlur(2))
    m = m.point(lambda v: 255 if v > 30 else 0).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.MinFilter(7))
    m = ImageChops.multiply(m, region).filter(ImageFilter.GaussianBlur(2))
    # the filters weaken the mask within a few pixels of the picture's edge: repeat the column just inside it, so the wall ends are solid
    for x0, x1, src in ((0, 24, 24), (W - 24, W, W - 25)):
        col = m.crop((src, 0, src + 1, H)).resize((x1 - x0, H))
        m.paste(col, (x0, 0))
    layer = grade(f, painted).convert('RGBA')
    layer.putalpha(m)
    layer.crop((0, TALL_WALLS[f], W, H)).save(ART / 'town' / f / 'walls2.webp', quality=86, method=6)


def layers(f: str) -> None:
    out = ART / 'town' / f
    out.mkdir(parents=True, exist_ok=True)
    base = load(f, 'base', None)
    grade(f, base).save(out / 'base.jpg', quality=88)
    previews = []
    for variant in 'ab':
        painted = load(f, variant, base)
        scene = base.copy()
        todo = [(key, slots_of(f)[slot], slot, name) for slot, (key, name) in sprite_names(f, variant).items()]
        todo.append((f'walls{2 if variant == "a" else 1}', (0, WALL_TOP, W, H), None, None))
        for key, box, slot, name in todo:
            alpha = mask_of(base, painted, box)
            if slot:
                # the boxes of this layout overlap: a layer keeps only what lies near its own building, so a neighbour never leaves a ghost
                sprite, at = placed_sprite(f, slot, name)
                sil = Image.new('L', (W, H))
                sil.paste(sprite.getchannel('A').point(lambda v: 255 if v > 40 else 0), at)
                sil = sil.filter(ImageFilter.MaxFilter(35)).filter(ImageFilter.GaussianBlur(6)).crop(box)
                alpha = ImageChops.multiply(alpha, sil)
            if key.startswith('walls'):
                # the wall runs off the picture: only its upper edge is soft
                fade = Image.new('L', alpha.size, 255)
                ImageDraw.Draw(fade).rectangle((0, 0, alpha.width, 6), fill=0)
                alpha = ImageChops.multiply(mask_of(base, painted, (-20, WALL_TOP, W + 20, H + 20)).crop((20, 0, W + 20, H - WALL_TOP)), fade.filter(ImageFilter.GaussianBlur(4)))
            layer = grade(f, painted).crop(box).convert('RGBA')
            layer.putalpha(alpha)
            layer.save(out / f'{key}.webp', quality=86, method=6)
            scene.paste(layer, box[:2], layer)
        previews.append(scene)
    layout = json.loads(Path('src/ui/townLayout.json').read_text()) if Path('src/ui/townLayout.json').exists() else {}
    layout[f] = {k: list(v) for k, v in slots_of(f).items()}
    Path('src/ui/townLayout.json').write_text(json.dumps(layout, indent=1) + '\n')
    if f in TALL_WALLS and (SRC / f / 'wall.png').exists() and not (SRC / f / 'keep_wall').exists():
        tall_wall(f, 'a')
    sheet = Image.new('RGB', (W, 2 * H))
    for i, p in enumerate(previews):
        sheet.paste(p, (0, i * H))
    sheet.resize((W // 2, H), Image.LANCZOS).save(SRC / f / 'preview.jpg', quality=90)


if __name__ == '__main__':
    {'compose': compose, 'layers': layers, 'wall': lambda f: tall_wall(f, 'a')}[sys.argv[1]](sys.argv[2])
