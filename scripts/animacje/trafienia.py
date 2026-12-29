"""The rhythm of the hit clips (trafienie), 0 CU: a jerk back from the blow in about a fifth of a second, a short stop, a calm way back to the stance.
The clips were made as an even, slow bow (half a second to the furthest point). The sheets stay as they are: anim.json gets `timing.trafienie`,
where a frame with 0 ms is not shown (the still start, the still end, too many frames on the way).

  trafienia.py [folder...] [--write] [--sheet out.jpg]     every unit by default; without --write it only measures
Prints the units whose clip itself is wrong and needs a new one: hardly any motion, no way back in the clip, or an end far from the stance."""
import argparse
import json
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

UNITS = Path(__file__).resolve().parents[2] / 'public/assets/jednostki'
UP, HOLD, BACK = 180, 100, 620  # ms: to the furthest point, the stop there, back to the stance (slower since 29.12: 110, 70, 430 was too quick for the author)


def frames(d, m, clip):
    b = m.get('boxes', {}).get(clip, {}).get('frame', m['frame'])
    im, c = Image.open(d / f'{clip}.webp').convert('RGBA'), m['cols']
    return [im.crop((i % c * b[0], i // c * b[1], i % c * b[0] + b[0], i // c * b[1] + b[1])) for i in range(m['clips'][clip])]


def rhythm(fr, still):
    """Milliseconds of every frame, and what is wrong with the clip."""
    def look(f):  # soft and small: a figure drawn a pixel aside is the same figure
        g = Image.alpha_composite(Image.new('RGBA', f.size, (90, 110, 70, 255)), f).convert('L').filter(ImageFilter.GaussianBlur(3))
        return np.asarray(g.resize((f.width // 4, f.height // 4))).astype(float)
    area = max(1, (np.asarray(still.getchannel('A')) > 128).sum() / 16)
    diff = lambda a, b: np.abs(a - b).sum() / area / 40
    sm, s = [look(f) for f in fr], look(still)
    far = np.array([diff(f, sm[0]) for f in sm])  # distance from the start of the clip (it may lie a little off the stance)
    n, top = len(fr), far.max()
    peak = int(np.flatnonzero(far >= .9 * top)[0])
    start = next(i for i in range(n) if far[i] >= .2 * top or i == peak)
    up = sorted({round(v) for v in np.linspace(start, peak, 4)} - {peak})[-3:]
    # The way back starts where the figure leaves the far pose (many clips hold it for a second) and its frames are even in motion, not in time.
    away = np.array([diff(f, sm[peak]) for f in sm])
    leave = next((i for i in range(n - 1, peak, -1) if away[i] < .3 * top), peak)
    way = np.concatenate([[0], np.cumsum([diff(x, y) for x, y in zip(sm[leave:], sm[leave + 1:])])])
    back = sorted({leave + int(np.abs(way - t).argmin()) for t in np.linspace(0, way[-1], 12)[1:]} - {peak}) if way[-1] > 0 else []
    ms = np.zeros(n)
    for i in up:
        ms[i] = UP / len(up)
    ms[peak] = HOLD
    for i in back:
        ms[i] = min(110, BACK / len(back))
    bad = []
    if top < .25:
        bad.append('hardly moves')
    if len(back) < 4:
        bad.append(f'only {len(back)} frames back')
    jump = diff(sm[-1], s)
    if jump > .4 * top:
        bad.append(f'ends away from the stance ({jump / top:.0%})')
    return [round(v) for v in ms], round(sum(ms[i] for i in up)), peak, top, bad


def unit(d, save, draw):
    text = (d / 'anim.json').read_text()
    m = json.loads(text)
    if 'trafienie' not in m['clips'] or 'trafienie' in m.get('boxes', {}):
        return None  # none, or a new clip that brought its own rhythm
    fr, still = frames(d, m, 'trafienie'), Image.open(d / 'stoi.webp').convert('RGBA')
    ms, hit, peak, top, bad = rhythm(fr, still)
    if save and 'only 0' not in ' '.join(bad):  # no way back at all: the old even rhythm hides it better until there is a new clip
        m.setdefault('timing', {})['trafienie'] = {'ms': ms, 'hit': hit}
        (d / 'anim.json').write_text(json.dumps(m, indent=1) + ('\n' if text.endswith('\n') else ''))
    r = None
    if draw:
        r = Image.new('RGB', (1875, 125), (70, 90, 60)); g = ImageDraw.Draw(r)
        for x, i in enumerate([None, *(i for i, v in enumerate(ms) if v)][:15]):
            f = (still if i is None else fr[i]).copy(); f.thumbnail((125, 125)); r.paste(f, (x * 125, 0), f)
            g.text((x * 125 + 2, 112), 'stance' if i is None else f'{i}: {ms[i]}', fill='yellow' if i == peak else 'white')
        g.text((3, 1), d.name, fill='white')
    return f"{d.name}: {len(fr)} frames, furthest {peak}, {sum(ms)} ms, size {top:.2f} {'; '.join(bad)}", bool(bad), r


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('folders', nargs='*'); p.add_argument('--write', action='store_true'); p.add_argument('--sheet')
    o = p.parse_args()
    todo = [UNITS / f for f in o.folders] or sorted(q.parent for q in UNITS.glob('*/anim.json'))
    with Pool(6) as pool:
        done = [r for r in pool.starmap(unit, [(d, o.write, bool(o.sheet)) for d in todo]) if r]
    for text, bad, _ in done:
        if bad or o.folders:
            print(text)
    wrong, rows = sum(r[1] for r in done), [r[2] for r in done]
    print(wrong, 'clips need a new picture')
    if o.sheet:
        s = Image.new('RGB', (1875, 125 * len(rows)))
        for i, r in enumerate(rows):
            s.paste(r, (0, 125 * i))
        s.save(o.sheet, quality=85)
