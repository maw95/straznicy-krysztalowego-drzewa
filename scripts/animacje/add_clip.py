"""Adds ONE clip (usually `trafienie`) to a unit that is already packed: the other sheets stay as they are, so hand-made fixes in them survive.
The clip's first frame is fitted onto the unit's stoi.webp; when the motion leaves the frame, every sheet of the unit gets a transparent margin.

  add_clip.py still <folder> <out.png>      a blue 1024x1024 standing picture from the packed stoi.webp (units whose sources are gone)
  add_clip.py add <folder> <name> <file.mp4> [--start N] [--peak N] [--hold 2] [--drop 5,6]
                                            start -> peak, hold, the same frames backwards; --drop leaves blurred source frames out
  Both print what to look at; `add` draws <file>.jpg: the packed frames on green, the first and the last cell are stoi.webp.
Needs Pillow and ffmpeg."""
import argparse
import json
import math
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageStat

sys.path.insert(0, os.path.dirname(__file__))
from clean_frames import clean  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
UNITS = ROOT / 'public/assets/jednostki'


def solid(im):
    return im.getchannel('A').point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MinFilter(3)).getbbox()


def still(folder, out):
    im = Image.open(UNITS / folder / 'stoi.webp').convert('RGBA')
    b = solid(im)
    k = min(680 / (b[2] - b[0]), 760 / (b[3] - b[1]))
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    big = Image.new('RGB', (1024, 1024), (0, 0, 255))
    big.paste(im, (round(512 - (b[0] + b[2]) / 2 * k), round(900 - b[3] * k)), im)
    big.save(out)
    print(out, os.path.getsize(out), 'bytes')


def cells(sheet, w, h, n, cols):
    return [sheet.crop(((i % cols) * w, (i // cols) * h, (i % cols + 1) * w, (i // cols + 1) * h)) for i in range(n)]


def write(frames, path, cols):
    w, h = frames[0].size
    if len(frames) == 1:
        frames[0].save(path, quality=88, method=6)
        return
    out = Image.new('RGBA', (cols * w, math.ceil(len(frames) / cols) * h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        out.paste(f, ((i % cols) * w, (i // cols) * h))
    out.save(path, quality=82, method=6)


def tone(im):
    """Mean colour of the figure."""
    return ImageStat.Stat(im.convert('RGB'), im.getchannel('A').point(lambda v: 255 if v > 200 else 0)).mean


def match(im, want):
    """The video model lets the figure get lighter or greyer on the way to the pose: bring its mean colour back to the first frame's."""
    gain = [max(0.75, min(1.33, a / max(1, b))) for a, b in zip(want, tone(im))]
    r, g, b, a = im.split()
    return Image.merge('RGBA', (*(c.point(lambda v, q=q: min(255, round(v * q))) for c, q in zip((r, g, b), gain)), a))


def add(o):
    d = UNITS / o.folder
    meta = json.loads((d / 'anim.json').read_text())
    w, h = meta['frame']
    cols = meta['cols']
    stand = Image.open(d / 'stoi.webp').convert('RGBA')
    want = solid(stand)
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', o.file, '-r', '24', '-vf', 'chromakey=0x0000ff:0.18:0.05', f'{t}/f%03d.png'], check=True)
        fs = [Image.open(p).convert('RGBA') for p in sorted(Path(t).glob('f*.png'))]
        for f in fs:
            f.load()
    have = solid(clean(fs[0]))
    k = (want[3] - want[1]) / (have[3] - have[1])
    kx = (want[2] - want[0]) / (have[2] - have[0])
    if not 0.93 < kx / k < 1.07:
        print(f'WARNING: the first frame has other proportions than stoi.webp ({kx / k:.2f})')
    dx = (want[0] + want[2]) / 2 - (have[0] + have[2]) / 2 * k
    dy = want[3] - have[3] * k
    small = [Image.alpha_composite(Image.new('RGBA', f.size, (0, 90, 0, 255)), f).convert('L').resize((160, round(160 * f.height / f.width))) for f in fs]
    away = [ImageStat.Stat(ImageChops.difference(small[0], f)).mean[0] for f in small]
    top = max(away) or 1
    start = o.start if o.start is not None else max(0, next((i for i, v in enumerate(away) if v > top * 0.1), 1) - 1)
    peak = o.peak if o.peak is not None else next(i for i, v in enumerate(away) if v >= top * 0.93)
    drop = {int(x) for x in o.drop.split(',') if x}
    there = [i for i in range(start, peak + 1) if i not in drop]
    order = there + [there[-1]] * o.hold + there[::-1]
    step = meta.get('step') or 1
    order = order[::step] + ([order[-1]] if (len(order) - 1) % step else [])
    boxes = [solid(clean(fs[i])) for i in {*order}]
    m = 4
    left = max(0, math.ceil(m - min(b[0] for b in boxes) * k - dx))
    up = max(0, math.ceil(m - min(b[1] for b in boxes) * k - dy))
    right = max(0, math.ceil(max(b[2] for b in boxes) * k + dx + m - w))
    if min(b[0] for b in boxes) <= 2 or min(b[1] for b in boxes) <= 2 or max(b[2] for b in boxes) >= fs[0].width - 2:
        print('WARNING: the figure touches the edge of the clip')
    # A pixel or two of margin is not worth encoding the other sheets again.
    left, up, right = (0 if v <= m else v for v in (left, up, right))
    if left or up or right:
        nw, nh = w + left + right, h + up
        for name, n in [*((c, c_n) for c, c_n in meta['clips'].items() if c != o.name), ('stoi', 1), ('martwy', 1)]:
            sheet = Image.open(d / f'{name}.webp').convert('RGBA')
            grown = []
            for f in cells(sheet, w, h, n, cols if n > 1 else 1):
                g = Image.new('RGBA', (nw, nh), (0, 0, 0, 0))
                g.paste(f, (left, up))
                grown.append(g)
            write(grown, d / f'{name}.webp', cols)
        s = meta.get('scale', 1)
        c = meta['crop']
        meta['crop'] = [round(c[0] - left / s), round(c[1] - up / s), round(nw / s), round(nh / s)]
        meta['frame'] = [nw, nh]
        if 'feet' in meta:
            meta['feet'] = round((meta['feet'] * h + up) / nh, 4)
            meta['cx'] = round((meta['cx'] * w + left) / nw, 4)
            meta['body'] = round(meta['body'] * w / nw, 4)
        w, h, dx, dy = nw, nh, dx + left, dy + up
        print(f'the frame grew: left {left}, up {up}, right {right}')
    made = {}
    base = tone(clean(fs[0]))
    for i in {*order}:
        f = match(clean(fs[i]), base)
        f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
        g = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        g.paste(f, (round(dx), round(dy)))
        made[i] = g
    frames = [made[i] for i in order]
    write(frames, d / f'{o.name}.webp', cols)
    meta['clips'][o.name] = len(frames)
    (d / 'anim.json').write_text(json.dumps(meta, indent=1))
    st = Image.open(d / 'stoi.webp').convert('RGBA')
    show = [st, *frames, st]
    if len(show) > 16:
        show = [show[round(i * (len(show) - 1) / 15)] for i in range(16)]
    cw = 220
    ch = round(cw * h / w)
    look = Image.new('RGBA', (cw * 8, ch * 2), (40, 150, 60, 255))
    for j, f in enumerate(show):
        f = f.resize((cw, ch), Image.LANCZOS)
        look.paste(f, ((j % 8) * cw, (j // 8) * ch), f)
    path = Path(o.file).with_suffix('.jpg')
    look.convert('RGB').save(path, quality=85)
    print(f'{o.folder} {o.name}: {len(frames)} frames, {len(frames) / meta["fps"]:.2f} s, source frames {start}..{peak} of {len(fs)}, {os.path.getsize(d / (o.name + ".webp")) // 1024} KB | look at {path}')


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = a.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('still')
    s.add_argument('folder')
    s.add_argument('out')
    c = sub.add_parser('add')
    for x in ('folder', 'name', 'file'):
        c.add_argument(x)
    c.add_argument('--start', type=int)
    c.add_argument('--peak', type=int)
    c.add_argument('--hold', type=int, default=2)
    c.add_argument('--drop', default='')
    o = a.parse_args()
    still(o.folder, o.out) if o.cmd == 'still' else add(o)
