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
TALL_WALLS = {'herds': 560}
# Its outline: towers at the two edges, the gate a little above the palisade.
TALL_OUTLINE = [(0, 570), (175, 570), (175, 770), (800, 770), (800, 722), (1270, 722), (1270, 770), (1850, 770), (1850, 570), (2048, 570), (2048, 960), (0, 960)]
# Lands whose layers get a touch more colour, contrast and sharpness (saturation, contrast, sharpness).
GRADE = {'herds': (1.04, 1.04, 1.5)}
# slot -> (x0, y0, x1, y1) in pixels of the 2048x960 picture
SLOTS = {
    'magic': (50, 40, 360, 375), 'unique1': (370, 110, 690, 375), 'council': (700, 40, 1200, 375),
    'unique2': (1210, 130, 1500, 375), 'unique3': (1510, 150, 1765, 375), 'spark': (1775, 120, 2030, 375),
    'dwelling-5': (50, 378, 380, 572), 'hospital': (390, 378, 720, 572), 'tavern': (730, 378, 990, 572),
    'forge': (1440, 378, 1735, 572), 'dwelling-6': (1745, 378, 2040, 572),
    'dwelling-4': (30, 575, 330, 778), 'dwelling-2': (340, 575, 640, 778), 'treasury': (650, 575, 950, 778),
    'barracks': (960, 440, 1430, 778), 'dwelling-3': (1440, 575, 1710, 778), 'market': (1720, 575, 2030, 778),
}
LEVELLED = ['barracks', 'market', 'hospital', 'forge', 'magic', 'treasury']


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
            x0, y0, x1, y1 = SLOTS[slot]
            s = Image.open(ART / f'{name}.webp').convert('RGBA')
            k = min(0.95 * (y1 - y0) / s.height, 0.92 * (x1 - x0) / s.width)
            s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
            im.alpha_composite(s, ((x0 + x1 - s.width) // 2, y1 - 6 - s.height))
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
        todo = [(key, SLOTS[slot]) for slot, (key, _) in sprite_names(f, variant).items()]
        todo.append((f'walls{2 if variant == "a" else 1}', (0, WALL_TOP, W, H)))
        for key, box in todo:
            alpha = mask_of(base, painted, box)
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
    if f in TALL_WALLS:
        tall_wall(f, 'a')
    sheet = Image.new('RGB', (W, 2 * H))
    for i, p in enumerate(previews):
        sheet.paste(p, (0, i * H))
    sheet.resize((W // 2, H), Image.LANCZOS).save(SRC / f / 'preview.jpg', quality=90)


if __name__ == '__main__':
    {'compose': compose, 'layers': layers}[sys.argv[1]](sys.argv[2])
