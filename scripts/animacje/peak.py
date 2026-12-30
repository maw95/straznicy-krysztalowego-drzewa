"""Clips made from a peak pose (docs/grafika/PRZEPIS_JEDNOSTKI.md, "Atak z pozą szczytową"): frames the unit for the video model, fits the result back onto the
standing picture, plays the motion there and back in the same tempo and packs the unit's sheets again. Needs Pillow and ffmpeg.

  peak.py frame <id>                       .tmp/zrodla/<id>/stoi.png -> r2312/kadr.png (1820x1024, the unit at 40% of the width)
  peak.py clip <id> <name> <file.mp4>      registers a clip as <name> (atak, trafienie, smierc, chod, wzbicie...) and draws r2312/<name>.jpg to look at
        [--mode back|oneway|raw]           back = to the peak and the same frames backwards (default); oneway = to the end and stay (death); raw = as it is (loops)
        [--start N] [--peak N]             first frame of the motion / the frame of the peak (default: found by comparing frames)
        [--step N] [--hold N]              every N-th frame until the middle of the way to the peak (default 1) / frames held at the peak (default 4)
        [--second file.mp4]                a second clip for the way back, instead of the same frames backwards
        [--nofit]                          do not fit the first frame onto stoi.png (a clip that starts in another pose)
  peak.py pack <id> <folder>               packs public/assets/jednostki/<folder>: registered clips replace the old ones, the frame grows when a clip needs it
Pictures r2312/stoi.png and r2312/martwy.png, when present, replace the old ones. The old sources are never changed.
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[2]
BLUE = (0, 0, 255)
N = 1024  # the square of the standing picture: every position below is in its pixels


def run(*a):
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', *map(str, a)], check=True)


def frames_of(clip, tmp):
    os.makedirs(tmp, exist_ok=True)
    run('-i', clip, '-r', '24', f'{tmp}/f%03d.png')
    return [Image.open(p).convert('RGB') for p in sorted(Path(tmp).glob('f*.png'))]


def bbox(im):
    """The box of whatever is not the blue background."""
    r, g, b = im.convert('RGB').split()
    other = ImageChops.lighter(r, g)
    away = ImageChops.subtract(b, other).point(lambda v: 0 if v > 110 else 255)
    return away.filter(ImageFilter.MinFilter(5)).getbbox()


def work(uid):
    d = ROOT / '.tmp/zrodla' / uid / 'r2312'
    d.mkdir(parents=True, exist_ok=True)
    return d


def source(uid, name):
    new = work(uid) / name
    return new if new.exists() else ROOT / '.tmp/zrodla' / uid / name


def frame(uid):
    im = Image.open(source(uid, 'stoi.png')).convert('RGB').resize((N, N), Image.LANCZOS)
    out = Image.new('RGB', (1820, N), BLUE)
    out.paste(im, (216, 0))
    out.save(work(uid) / 'kadr.png')
    print(work(uid) / 'kadr.png', os.path.getsize(work(uid) / 'kadr.png'), 'bytes')


def diff(a, b):
    return ImageStat.Stat(ImageChops.difference(a, b).convert('L')).mean[0]


def register(o):
    d = work(o.id)
    state = json.loads((d / 'clips.json').read_text()) if (d / 'clips.json').exists() else {}
    with tempfile.TemporaryDirectory() as t:
        fs = frames_of(o.file, t + '/a')
        w, h = fs[0].size
        s = N / h
        dx = -216.0 if w > h * 1.2 else 0.0
        dy = 0.0
        if not o.nofit:  # the model shifts and scales the unit by 2-3%: bring its first frame back onto the standing picture
            want = bbox(Image.open(source(o.id, 'stoi.png')).resize((N, N), Image.LANCZOS))
            have = bbox(fs[0])
            k = (want[3] - want[1]) / (have[3] - have[1])
            if not 0.85 < k / s < 1.15:
                sys.exit(f'the first frame does not look like stoi.png (scale {k / s:.2f}): use --nofit or check the clip')
            s = k
            dx = (want[0] + want[2]) / 2 - (have[0] + have[2]) / 2 * s
            dy = want[3] - have[3] * s
        small = [f.resize((160, round(160 * h / w))) for f in fs]
        last = len(fs) - 1
        d0 = [diff(small[0], f) for f in small]
        top = max(d0) or 1
        start = o.start if o.start is not None else max(0, next((i for i, v in enumerate(d0) if v > top * 0.12), 1) - 1)
        if o.mode == 'raw':
            order = list(range(o.start or 0, (o.peak or last) + 1))
        else:
            d1 = [diff(small[last], f) for f in small]
            peak = o.peak if o.peak is not None else next(i for i in range(last + 1) if max(d1[i:]) <= top * 0.12)
            peak = max(peak, start + 2)
            mid = (start + peak) // 2
            there = [*range(start, mid, o.step), *range(mid, peak + 1)]
            order = there + [peak] * (o.hold if o.mode == 'back' and not o.second else 0)
            if o.mode == 'back' and not o.second:
                order += there[::-1]
        clips = [[str(Path(o.file).resolve()), order]]
        if o.second:
            gs = frames_of(o.second, t + '/b')
            clips.append([str(Path(o.second).resolve()), list(range(len(gs)))])
            fs = fs + gs
        boxes = [b for i in {*order} for b in [bbox(fs[i])] if b]
        reach = [min(b[0] for b in boxes) * s + dx, min(b[1] for b in boxes) * s + dy, max(b[2] for b in boxes) * s + dx, max(b[3] for b in boxes) * s + dy]
        state[o.name] = {'clips': clips, 's': s, 'dx': dx, 'dy': dy, 'reach': reach}
        (d / 'clips.json').write_text(json.dumps(state))
        touch = [side for side, hit in (('left', min(b[0] for b in boxes) < 3), ('right', max(b[2] for b in boxes) > w - 3), ('top', min(b[1] for b in boxes) < 3)) if hit]
        # What to look at: 14 frames of the finished sequence, numbered by the frame of the clip.
        seq = [(k, i) for k, (_, od) in enumerate(clips) for i in od]
        base = len(fs) - (len(gs) if o.second else 0)
        pick = [seq[round(i * (len(seq) - 1) / 13)] for i in range(14)]
        cw = 230
        ch = round(cw * h / w) if w <= h * 1.2 else round(cw * 1.4 * h / w)
        cw2 = cw if w <= h * 1.2 else round(cw * 1.4)
        sheet = Image.new('RGB', (cw2 * 7, ch * 2), 'white')
        for j, (k, i) in enumerate(pick):
            im = fs[i + (base if k else 0)].resize((cw2, ch))
            ImageDraw.Draw(im).text((4, 4), str(i), fill='yellow')
            sheet.paste(im, ((j % 7) * cw2, (j // 7) * ch))
        sheet.save(d / f'{o.name}.jpg', quality=85)
        print(f'{o.name}: {len(seq)} frames ({len(seq) / 24:.2f} s), start {start}, order ends {order[-1]}, scale {s * h / N:.3f}, reach {[round(v) for v in reach]}'
              + (f', TOUCHES THE EDGE: {touch}' if touch else ''), '| look at', d / f'{o.name}.jpg')


def pack(uid, folder):
    d = work(uid)
    state = json.loads((d / 'clips.json').read_text()) if (d / 'clips.json').exists() else {}
    m = 12
    left = max([0, *(m - c['reach'][0] for c in state.values() if c['reach'][0] < m)])
    right = max([0, *(c['reach'][2] - (N - m) for c in state.values() if c['reach'][2] > N - m)])
    above = max([0, *(m - c['reach'][1] for c in state.values() if c['reach'][1] < m)])
    below = max([0, *(c['reach'][3] - (N - m) for c in state.values() if c['reach'][3] > N - m)])
    big = math.ceil((N + max(left + right, above + below)) / 32) * 32
    ox, oy = round(left), round(above)
    out = ROOT / 'public/assets/jednostki' / folder
    old = json.loads((out / 'anim.json').read_text()) if (out / 'anim.json').exists() else {'step': 2, 'scale': 0.75}
    px = round(960 * big / N / 2) * 2
    with tempfile.TemporaryDirectory() as t:
        src = Path(t) / 'src'
        src.mkdir()
        base = ROOT / '.tmp/zrodla' / uid
        for f in [*base.glob('*.mp4'), *base.glob('*.png')]:
            if f.stem in state or (f.suffix == '.png' and f.stem not in ('stoi', 'martwy')):
                continue
            f = source(uid, f.name) if f.suffix == '.png' else f
            vf = f'scale={N}:{N},pad={big}:{big}:{ox}:{oy}:color=0x0000ff,scale={px}:{px}'
            run('-i', f, '-an', '-vf', vf, *(['-c:v', 'libx264', '-crf', '8', '-pix_fmt', 'yuv444p'] if f.suffix == '.mp4' else []), src / f.name)
        for name, c in state.items():
            seqdir = Path(t) / name
            seqdir.mkdir()
            n = 0
            k = px / big
            for file, order in c['clips']:
                fs = frames_of(file, f'{t}/raw-{name}-{n}')
                done = {}
                for i in order:
                    if i not in done:
                        f = fs[i]
                        im = Image.new('RGB', (px, px), BLUE)
                        im.paste(f.resize((round(f.width * c['s'] * k), round(f.height * c['s'] * k)), Image.LANCZOS), (round((c['dx'] + ox) * k), round((c['dy'] + oy) * k)))
                        done[i] = im
                    done[i].save(seqdir / f'{n:04d}.png')
                    n += 1
            run('-framerate', '24', '-i', seqdir / '%04d.png', '-c:v', 'libx264', '-crf', '6', '-pix_fmt', 'yuv444p', src / f'{name}.mp4')
            if name == 'smierc':
                shutil.copy(seqdir / f'{n - 1:04d}.png', src / 'martwy.png')
        if (d / 'martwy.png').exists():
            run('-i', d / 'martwy.png', '-vf', f'scale={N}:{N},pad={big}:{big}:{ox}:{oy}:color=0x0000ff,scale={px}:{px}', src / 'martwy.png')
        for f in out.glob('*.webp'):
            if not list(src.glob(f.stem + '.*')):
                f.unlink()
        env = {**os.environ, 'WEBP_Q': os.environ.get('WEBP_Q', '80')}
        subprocess.run([sys.executable, ROOT / 'scripts/animacje/pack_unit.py', 'ffmpeg', src, out, str(round(512 * big / N)), '8'], check=True, env=env)
        if old.get('step'):
            subprocess.run([sys.executable, ROOT / 'scripts/animacje/shrink_unit.py', out, str(old['scale']), str(old['step'])], check=True, env=env)
    print(f'frame x{big / N:.2f}', json.loads((out / 'anim.json').read_text())['clips'], f"{sum(f.stat().st_size for f in out.iterdir()) / 1e6:.1f} MB")


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = a.add_subparsers(dest='cmd', required=True)
    sub.add_parser('frame').add_argument('id')
    c = sub.add_parser('clip')
    for x in ('id', 'name', 'file'):
        c.add_argument(x)
    c.add_argument('--mode', choices=['back', 'oneway', 'raw'], default='back')
    c.add_argument('--start', type=int)
    c.add_argument('--peak', type=int)
    c.add_argument('--step', type=int, default=1)
    c.add_argument('--hold', type=int, default=4)
    c.add_argument('--second')
    c.add_argument('--nofit', action='store_true')
    p = sub.add_parser('pack')
    p.add_argument('id')
    p.add_argument('folder')
    o = a.parse_args()
    {'frame': lambda: frame(o.id), 'clip': lambda: register(o), 'pack': lambda: pack(o.id, o.folder)}[o.cmd]()
