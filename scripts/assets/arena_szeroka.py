"""Wide arena paintings for very wide screens: the board's own picture with more ground in it. The trees and rocks of its left and right edge move outwards
unchanged, the free ground between them goes on (folded copies of itself), and FLUX.2 klein paints only the scenery above and below the added ground,
which would otherwise repeat itself. On the author's computer, 0 CU.

  ~/lokalne-wideo/venv/bin/python scripts/assets/arena_szeroka.py <faction ...|all> [--seed 1] [--denoise 0.9] [--write]
      .tmp/areny/<faction>_l<seed>.png; --write puts it into public/assets/arena/cyfrowa/<faction>_szeroka.webp"""
import json
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).parents[1] / 'animacje'))
from grafiki import graph  # noqa: E402
from lokalne import API, COMFY, ROOT  # noqa: E402

W, H = 1536, 1024          # the board's picture
WIDE = 2304                # the wide one
EDGE = 230                 # what moves outwards with each edge: wide enough that the cut lies in free ground
GAP = (WIDE - W) // 2      # the ground added on each side
TOP, BOTTOM = 150, 868     # the scenery above and below the ground
OUT = ROOT / '.tmp/areny'
STYLE = 'gleamroot style, detailed painted fantasy scenery at the edge of an open field, a natural continuation of the scenery on both sides, same light and colours, no people, no animals, no text. '
LAND = {
    'dawn': 'A dark dense spruce forest with mossy rocks and old ruined stone arches, grey clouds and far mountains at the top, a dark stream among stones at the bottom',
    'horde': 'Black volcanic rocks, burnt dead trees and cracks full of glowing lava, a dark red sky with far volcanoes at the top, a river of lava at the bottom',
    'herds': 'Golden steppe with tall dry grass, brown boulders and standing stones, far hills under an orange sunset sky at the top, dry grass and stones at the bottom',
    'undead': 'An old misty graveyard with bare birch trees, mossy gravestones and low stone walls, a grey sky with a far chapel at the top, mossy stones at the bottom',
    'clans': 'A dwarven mine cavern with heavy wooden beams, iron lanterns with warm light, piles of rocks with glowing orange crystals, bare stone floor with rubble and mine rails, dark rock at the top and at the bottom, no grass, no plants',
    'frost': 'Snow-covered spruce trees, blue ice rocks and snowdrifts, far white mountains under a pale violet sky with northern lights at the top, snow and ice at the bottom, everything under snow',
    'free': 'An autumn forest with orange and red trees, wooden fences, a few small tents, bushes and a stream with stones at the bottom',
    'sands': 'A desert oasis with palm trees, sandstone ruins and broken columns, striped tents, bare golden sand, sand dunes at the top and at the bottom, no green grass',
    'swarm': 'A dark underground forest of giant red mushrooms, thick twisted roots, violet and green glowing plants',
    'tides': 'A rocky seashore with seaweed, wet stones, driftwood and old nets on poles, grey sea waves at the top and at the bottom',
}


def ask(g):
    r = urllib.request.Request(API + '/prompt', json.dumps({'prompt': g}).encode(), {'Content-Type': 'application/json'})
    pid = json.load(urllib.request.urlopen(r))['prompt_id']
    while True:
        time.sleep(1)
        h = json.load(urllib.request.urlopen(f'{API}/history/{pid}')).get(pid)
        if h:
            f = [f for o in h['outputs'].values() for f in o.get('images', [])]
            if not f:
                raise SystemExit(json.dumps(h['status'])[-800:])
            return COMFY / 'output' / f[0]['subfolder'] / f[0]['filename']


def widen(art):
    a = np.asarray(art)
    half = GAP // 2
    left, right = a[:, EDGE:EDGE + half], a[:, W - EDGE - half:W - EDGE]
    return Image.fromarray(np.concatenate([a[:, :EDGE], left, left[:, ::-1], a[:, EDGE:W - EDGE], right[:, ::-1], right, a[:, W - EDGE:]], 1))


def repaint(canvas, x0, x1, top, text, seed, denoise, ref):
    """The scenery between x0 and x1, above (or below) the ground; the window shows the model what stands on both sides of it."""
    w, h = 1024, 512
    x = min(max((x0 + x1 - w) // 2, 0), WIDE - w)
    y = 0 if top else H - h
    m = np.zeros((H, WIDE), 'uint8')
    m[(slice(0, TOP) if top else slice(BOTTOM, H)), x0:x1] = 255
    mask = Image.fromarray(m).crop((x, y, x + w, y + h))
    canvas.crop((x, y, x + w, y + h)).save(COMFY / f'input/okno_{ref}')
    mask.convert('RGB').save(COMFY / f'input/maska_{ref}')
    g = graph(text, (w, h), seed, 'styl', 0.7, [ref], 8, 'arena_szeroka')
    g['wi'] = {'class_type': 'LoadImage', 'inputs': {'image': f'okno_{ref}'}}
    g['wm'] = {'class_type': 'LoadImageMask', 'inputs': {'image': f'maska_{ref}', 'channel': 'red'}}
    g['we'] = {'class_type': 'VAEEncode', 'inputs': {'pixels': ['wi', 0], 'vae': ['v', 0]}}
    g['z'] = {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['we', 0], 'mask': ['wm', 0]}}
    g['ws'] = {'class_type': 'SplitSigmasDenoise', 'inputs': {'sigmas': ['t', 0], 'denoise': denoise}}
    g['a']['inputs']['sigmas'] = ['ws', 1]
    f = ask(g)
    new = Image.open(f).convert('RGB').resize((w, h))
    f.unlink()
    canvas.paste(new, (x, y), mask.filter(ImageFilter.GaussianBlur(9)))


def make(faction, seed, denoise):
    art = Image.open(ROOT / f'public/assets/arena/cyfrowa/{faction}.webp').convert('RGB')
    ref = f'wzor_arena_{faction}.png'
    art.save(COMFY / 'input' / ref)
    canvas = widen(art)
    for i, (x0, top) in enumerate([(EDGE - 20, True), (WIDE - EDGE - GAP - 20, True), (EDGE - 20, False), (WIDE - EDGE - GAP - 20, False)]):
        repaint(canvas, x0, x0 + GAP + 40, top, STYLE + LAND[faction], seed * 100 + i, denoise, ref)
    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / f'{faction}_l{seed}.png')
    print(time.strftime('%H:%M:%S'), faction, seed, flush=True)


if __name__ == '__main__':
    args = sys.argv[1:]
    opt = {k: float(args[args.index(k) + 1]) if k in args else v for k, v in (('--seed', 1), ('--denoise', .9))}
    names = [a for a in args if a in LAND] or list(LAND)
    for name in names:
        seed = int(opt['--seed'])
        if '--write' in args:
            Image.open(OUT / f'{name}_l{seed}.png').save(ROOT / f'public/assets/arena/cyfrowa/{name}_szeroka.webp', quality=84, method=6)
        else:
            make(name, seed, opt['--denoise'])
