"""Turns a packed hovering flyer into one that stands on the ground: new ground stoi, wzbicie, atak, trafienie and smierc; the old `lot` loop stays.
Usage: python3 scripts/animacje/ground_flyer.py <unit folder> <source dir>   (run from the repo root)
Source dir: stoi.png and wzbicie/atak/trafienie/smierc.mp4 on blue, and frames.json: {clip: [source frame indexes at 24 fps]}.
The new clips are laid over the same canvas as the old sheets (same source picture), then everything gets one new common crop."""
import glob, json, math, os, subprocess, sys, tempfile
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from clean_frames import clean  # noqa: E402
from add_clip import cells, write  # noqa: E402

folder, src = sys.argv[1:3]
meta = json.load(open(f'{folder}/anim.json'))
S, scale, (cx, cy, cw, ch), (fw, fh), cols = meta['source_frame'], meta['scale'], meta['crop'], meta['frame'], meta['cols']


def keyed(path):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', path, '-vf', 'chromakey=0x0000ff:0.18:0.05', f'{t}/f%03d.png'], check=True)
        return [clean(Image.open(p).convert('RGBA')).resize((S, S), Image.LANCZOS) for p in sorted(glob.glob(f'{t}/f*.png'))]


def on_canvas(cell):
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    canvas.paste(cell.resize((cw, ch), Image.LANCZOS), (cx, cy))
    return canvas


clips = {'lot': [on_canvas(c) for c in cells(Image.open(f'{folder}/lot.webp').convert('RGBA'), fw, fh, meta['clips']['lot'], cols)]}
chosen = json.load(open(f'{src}/frames.json'))
for name, idx in chosen.items():
    frames = keyed(f'{src}/{name}.mp4')
    clips[name] = [frames[i] for i in idx]
clips['stoi'] = keyed(f'{src}/stoi.png')[:1]
clips['martwy'] = clips['smierc'][-1:]


def solid(im):
    return im.getchannel('A').point(lambda v: 255 if v > 8 else 0).filter(ImageFilter.MinFilter(5)).getbbox()


boxes = [b for fs in clips.values() for f in fs if (b := solid(f))]
x0, y0 = max(0, min(b[0] for b in boxes) - 6), max(0, min(b[1] for b in boxes) - 6)
x1, y1 = min(S, max(b[2] for b in boxes) + 6), min(S, max(b[3] for b in boxes) + 6)
nw, nh = round((x1 - x0) * scale), round((y1 - y0) * scale)
for name, fs in clips.items():
    out = [f.crop((x0, y0, x1, y1)).resize((nw, nh), Image.LANCZOS) for f in fs]
    write(out, f'{folder}/{name}.webp', cols)
    if name not in ('stoi', 'martwy'):
        meta['clips'][name] = len(out)
    if name == 'stoi':
        b = solid(out[0])
        meta.update({'feet': round(b[3] / nh, 4), 'cx': round((b[0] + b[2]) / 2 / nw, 4), 'body': round((b[2] - b[0]) / nw, 4)})
meta.update({'crop': [x0, y0, x1 - x0, y1 - y0], 'frame': [nw, nh]})
json.dump(meta, open(f'{folder}/anim.json', 'w'), indent=1)
print(folder, meta)
