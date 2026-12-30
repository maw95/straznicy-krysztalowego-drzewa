"""Wide arena paintings: the board's picture goes on to the sides, up and down as a real landscape instead of mirror copies of itself.
FLUX.2 klein repaints the mirrored margins window by window (masked, so the board itself never changes), on the author's computer, 0 CU.

  ~/lokalne-wideo/venv/bin/python scripts/assets/arena_szeroka.py <faction ...|all> [--seed 1] [--denoise 0.96] [--no-ref] [--write]
      --no-ref: for a picture with one striking thing (a mill), which the model would otherwise paint again and again
      .tmp/areny/<faction>_<seed>.png; --write puts it into public/assets/arena/cyfrowa/<faction>_szeroka.webp"""
import json
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).parents[1] / 'animacje'))
from grafiki import graph  # noqa: E402
from lokalne import API, COMFY, ROOT  # noqa: E402

W, H = 1536, 1024          # the board's picture
SIDE, TOP = 1024, 256      # what is added on each side, above and below
OVER, OVER_TOP = 130, 36    # how far into the board's picture its own edge is painted anew, so that no seam shows
OUT = ROOT / '.tmp/areny'
STYLE = 'gleamroot style, detailed painted fantasy landscape, view slightly from above, a natural continuation of the scenery already painted, same light and colours, the ground is full of the scenery of this land, no empty field, no people, no animals, no text, no grid. '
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
# Arenas with a horizon: above the picture there is only more of its sky, never a second horizon
SKY = {
    'dawn': 'dark grey rain clouds with a few pale gaps of light', 'horde': 'a dark red smoky sky with black clouds of ash', 'herds': 'a warm orange and golden sunset sky with long soft clouds',
    'undead': 'a pale grey overcast misty sky', 'frost': 'a pale violet winter sky with soft pink northern lights', 'tides': 'a pale grey sea sky with soft clouds',
}
SKY_STYLE = 'gleamroot style, detailed painted fantasy sky, the upper part of the picture is only open sky: {}, tips of the trees and rocks below end in this sky, a natural continuation of the sky already painted, same light and colours, no second horizon, no mountains in the sky, no birds, no text. '
# x, y, w, h of a window on the wide canvas: the sides first, then the strips above and below, each over the finished neighbour
SIDES = [(SIDE + W - 384, TOP, SIDE + 384, H), (0, TOP, SIDE + 384, H)]
STRIPS = [(x, y, 1344, 768) for y in (0, 2 * TOP + H - 768) for x in (0, 1120, 2 * SIDE + W - 1344)]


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


def repaint(canvas, open_, box, text, seed, denoise, ref):
    x, y, w, h = box
    piece, mask = canvas.crop((x, y, x + w, y + h)), open_.crop((x, y, x + w, y + h))
    piece.save(COMFY / f'input/okno_{ref}')
    mask.convert('RGB').save(COMFY / f'input/maska_{ref}')
    g = graph(text, (w, h), seed, 'styl', 0.7, [] if '--no-ref' in sys.argv else [ref], 8, 'arena_szeroka')
    g['wi'] = {'class_type': 'LoadImage', 'inputs': {'image': f'okno_{ref}'}}
    g['wm'] = {'class_type': 'LoadImageMask', 'inputs': {'image': f'maska_{ref}', 'channel': 'red'}}
    g['we'] = {'class_type': 'VAEEncode', 'inputs': {'pixels': ['wi', 0], 'vae': ['v', 0]}}
    g['z'] = {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['we', 0], 'mask': ['wm', 0]}}
    g['ws'] = {'class_type': 'SplitSigmasDenoise', 'inputs': {'sigmas': ['t', 0], 'denoise': denoise}}
    g['a']['inputs']['sigmas'] = ['ws', 1]
    f = ask(g)
    new = Image.open(f).convert('RGB').resize((w, h))
    f.unlink()
    canvas.paste(new, (x, y), mask.filter(ImageFilter.GaussianBlur(16)))


def make(faction, seed, denoise):
    art = Image.open(ROOT / f'public/assets/arena/cyfrowa/{faction}.webp').convert('RGB')
    ref = f'wzor_arena_{faction}.png'
    art.save(COMFY / 'input' / ref)
    a = np.asarray(art)
    canvas = Image.fromarray(np.pad(a, ((TOP, TOP), (SIDE, SIDE), (0, 0)), mode='symmetric'))
    full = canvas.size
    done = [SIDE, TOP, SIDE + W, TOP + H]
    text = STYLE + LAND[faction] + ('' if faction in SKY else '. Seen steeply from above, the ground and its scenery fill the whole picture up to its top edge, no sky, no horizon')
    for i, box in enumerate(SIDES + STRIPS):
        m = np.zeros((full[1], full[0]), 'uint8')
        sky = faction in SKY and i in (2, 3, 4)
        if sky and i == 2:                          # the strip starts as the colours of the sky it continues
            row = np.asarray(canvas).astype(float)[TOP + 14:TOP + 40].mean(0)
            row = ndimage.gaussian_filter1d(row, 90, axis=0)
            canvas.paste(Image.fromarray(np.repeat(row[None], TOP + 14, 0).clip(0, 255).astype('uint8')), (0, 0))
        x, y, w, h = box
        m[y:y + h, x:x + w] = 255
        if i < 2:                                   # a side: everything beyond the picture and the edge of it
            m[:, SIDE + OVER:SIDE + W - OVER] = 0
        else:                                       # a strip: only above or below the rows that are finished
            m[TOP + OVER_TOP:TOP + H - OVER_TOP] = 0
            if x:                                   # the strip to the left is finished: go on from it, with a narrow overlap
                m[:, :STRIPS[i - 3][0] + w - 40] = 0
        repaint(canvas, Image.fromarray(m), box, SKY_STYLE.format(SKY[faction]) if sky else text, seed * 100 + i, denoise if i < 2 else min(denoise, .9), ref)
    mid = np.zeros((H, W), 'uint8')                 # the field itself stays exactly as it was
    mid[OVER_TOP + 20:H - OVER_TOP - 20, OVER + 30:W - OVER - 30] = 255
    canvas.paste(art, (SIDE, TOP), Image.fromarray(mid).filter(ImageFilter.GaussianBlur(12)))
    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / f'{faction}_{seed}.png')
    print(time.strftime('%H:%M'), faction, seed, done, flush=True)


def tone(wide, faction, share=.75):
    """The painted land takes the light and the colours of the board's own scenery (the edge of its picture), so the field does not stand out."""
    art = Image.open(ROOT / f'public/assets/arena/cyfrowa/{faction}.webp').convert('RGB')
    mid = np.zeros((H, W), 'uint8')
    mid[OVER_TOP + 20:H - OVER_TOP - 20, OVER + 30:W - OVER - 30] = 255
    edge = mid == 0
    a = np.asarray(art.convert('LAB')).astype(float)
    b = np.asarray(wide.convert('RGB').convert('LAB')).astype(float)
    for c in (0, 1, 2):
        if c:
            a[..., c] = (a[..., c] + 128) % 256     # PIL keeps a and b as signed bytes
            b[..., c] = (b[..., c] + 128) % 256
    out = np.ones(b.shape[:2], bool)
    out[TOP:TOP + H, SIDE:SIDE + W] = False
    for c in (0, 1, 2):
        x, y = a[..., c][edge], b[..., c][out]
        k = 1 if c == 0 else min(1.1, max(.55, x.std() / y.std()))
        b[..., c] = (b[..., c] - y.mean()) * (1 + (k - 1) * share) + y.mean() + (x.mean() - y.mean()) * share * (.6 if c == 0 else 1)
        if c:
            b[..., c] = (b[..., c] - 128) % 256
    new = Image.fromarray(np.where(b < 0, 0, np.where(b > 255, 255, b)).astype('uint8'), 'LAB').convert('RGB')
    new.paste(art, (SIDE, TOP), Image.fromarray(mid).filter(ImageFilter.GaussianBlur(12)))
    return new


if __name__ == '__main__':
    args = sys.argv[1:]
    opt = {k: float(args[args.index(k) + 1]) if k in args else v for k, v in (('--seed', 1), ('--denoise', .96))}
    names = [a for a in args if a in LAND] or list(LAND)
    for n in names:
        f = OUT / f'{n}_{int(opt["--seed"])}.png'
        if not f.exists():
            make(n, int(opt['--seed']), opt['--denoise'])
        if '--write' in args:
            tone(Image.open(f), n).save(ROOT / f'public/assets/arena/cyfrowa/{n}_szeroka.webp', quality=74, method=6)
