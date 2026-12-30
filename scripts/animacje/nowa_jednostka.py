"""A new unit from pictures painted on the author's computer (grafiki.py): its folder in the game and the orders of all its clips (docs/grafika/POTOK_ANIMACJI.md, "Animacje lokalne").
  ~/lokalne-wideo/venv/bin/python scripts/animacje/nowa_jednostka.py start <plan.json> [id ...]    stoi.webp, martwy.webp, anim.json and the work folders; then lokalne.py queue makes the clips
  ... nowa_jednostka.py pack <plan.json> [id ...]                                              puts the first version of every clip into the game
Plan: {"<id>": {"dir", "stand", "lying", "windup", "blow": pictures; "who", "A", "B", "C": the attack; "death", "walk": texts; "fly", "violet": yes or no; "ms": rhythm of the attack}}
The unit must already stand in SPRITES (src/ui/sprites.ts)."""
import argparse
import json
import math
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import lokalne as L
from wytnij import cut

BIG = 340  # the longer side of the standing figure in its frame (figures are drawn at most about this big on a sharp screen)
FLINCH = L.WORDS


def area(im):
    return (np.asarray(im)[..., 3] > 128).sum()


def start(uid, p):
    d = L.folder(uid)
    d.mkdir(parents=True, exist_ok=True)
    violet = bool(p.get('violet'))
    stand, lying = (cut(Image.open(L.ROOT / p[k]), violet=violet) for k in ('stand', 'lying'))
    b, c = L.box(stand), L.box(lying)
    s = BIG / max(b[2] - b[0], b[3] - b[1])
    k = s * min(1.1, max(.75, p.get('fit', 1) * math.sqrt(area(stand) / area(lying))))  # the same body takes about the same area, standing or lying
    one = stand.crop(b).resize((round((b[2] - b[0]) * s), round((b[3] - b[1]) * s)), Image.LANCZOS)
    two = lying.crop(c).resize((round((c[2] - c[0]) * k), round((c[3] - c[1]) * k)), Image.LANCZOS)
    m = 8
    fw, fh = max(one.width, two.width) + 2 * m, max(one.height, two.height) + 2 * m + 10
    foot = fh - m - 10
    for im, name in ((one, 'stoi'), (two, 'martwy')):
        g = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        g.paste(im, ((fw - im.width) // 2, foot - im.height))
        g.save(d / f'{name}.webp', quality=90, method=6)
    (d / 'anim.json').write_text(json.dumps({'frame': [fw, fh], 'cols': 8, 'fps': 12.0, 'clips': {}, 'feet': round(foot / fh, 4), 'cx': .5, 'body': round(one.width / fw, 4), 'timing': {}, 'boxes': {}}, indent=1))
    # The attack between the painted poses: put on the calm background of kadr.png first.
    h = p.get('h', .46)
    L.frame(argparse.Namespace(id=uid, h=h, x=.4, bg=None))
    w = L.WORK / uid
    u = json.loads((w / 'uklad.json').read_text())
    for name in ('windup', 'blow'):
        can = Image.new('RGBA', (L.N, L.N), (*u['bg'], 255))
        small = cut(Image.open(L.ROOT / p[name]), violet=violet).resize((round(L.N * .64),) * 2, Image.LANCZOS)  # lokalne.py scales it further by 0.7–1.05 only
        can.alpha_composite(small, ((L.N - small.width) // 2, L.N - small.height - 80))
        can.convert('RGB').save(w / f'mal_{name}.png')
    L.poses(argparse.Namespace(id=uid, windup=w / 'mal_windup.png', blow=w / 'mal_blow.png', dy=p.get('dy'), scale=None, fit=p.get('fit_poses', 1.0)))
    (w / 'opis.json').write_text(json.dumps({'who': p['who'], 'A': p['A'], 'B': p['B'], 'C': p['C'], 'seeds': {k: [1] for k in 'ABC'}}, indent=1))
    # Clips from the stance to the stance: the hit and the walk (or the flight).
    for tail, text, n in (('traf', p.get('hit', FLINCH), 25), ('lot' if p.get('fly') else 'chod', p['walk'], 33)):
        v = L.WORK / f'{uid}_{tail}'
        L.frame(argparse.Namespace(id=v.name, h=h, x=.4 if tail == 'traf' else .5, bg=u['bgname']))
        for e in ('zamach', 'cios'):
            shutil.copy(v / 'kadr.png', v / f'{e}.png')
        (v / 'opis.json').write_text(json.dumps({'who': p['who'], 'A': '', 'B': '', 'C': text, 'seeds': {'A': [], 'B': [], 'C': [1]}, 'length': {'C': n}}, indent=1))
    L.death(argparse.Namespace(id=uid, who=p['who'], text=p['death']))


def pack(uid, p):
    def run(name, a, b, c, clip, ms, drop=''):
        L.pack(argparse.Namespace(id=name, a=a, b=b, c=c, clip=clip, ms=ms, drop=drop, alone=bool(p.get('alone')), wind=None))
    walk = 'lot' if p.get('fly') else 'chod'
    s = p.get('seeds', {})
    run(uid, *(str(s.get(k, 1)) for k in 'ABC'), 'atak', p.get('ms', '480,240,90,700'), p.get('drop', ''))
    run(f'{uid}_traf', '-', '-', str(s.get('traf', 1)), 'atak', '0')
    run(f'{uid}_{walk}', '-', '-', str(s.get('walk', 1)), walk, '0')
    run(f'{uid}_smierc', '-', '-', str(s.get('death', 1)), 'smierc', str(p.get('death_ms', 1500)))


if __name__ == '__main__':
    plan = json.loads(Path(sys.argv[2]).read_text())
    for i in sys.argv[3:] or plan:
        {'start': start, 'pack': pack}[sys.argv[1]](i, plan[i])
