"""Still pictures made on the author's own computer: FLUX.2 klein 4B with our own LoRAs, through the same running ComfyUI as the clips,
so pictures and clips stand in one queue (docs/grafika/POTOK_ANIMACJI.md, "Animacje lokalne"). Needs in ~/lokalne-wideo/modele: unet/flux-2-klein-4b,
vae/flux2_ae, text_encoders/qwen3_4b, loras/gleamroot_{styl,portrety,ikony}_v1.

  ~/lokalne-wideo/venv/bin/python scripts/animacje/grafiki.py <plan.json> [id ...] [--seeds 1,2,3] [--sheet]
      plan: {"<id>": {"text": "...", "size": [w, h], "lora": "portrety", "strength": 1.0, "refs": ["path", ...]}}
      -> .tmp/grafiki/<plan name>/<id>_<seed>.png (one that is there is not made again) and a contact sheet <plan name>.jpg"""
import json
import shutil
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw

from lokalne import API, COMFY, ROOT

OUT = ROOT / '.tmp/grafiki'


def graph(text, size, seed, lora='styl', strength=1.0, refs=(), steps=4, tag='grafika'):
    def n(t, **i):
        return {'class_type': t, 'inputs': i}
    w, h = size
    g = {'c': n('CLIPLoader', clip_name='qwen3_4b.safetensors', type='flux2', device='default'),
         'v': n('VAELoader', vae_name='flux2_ae.safetensors'),
         'u': n('UNETLoader', unet_name='flux-2-klein-4b.safetensors', weight_dtype='default'),
         'p': n('CLIPTextEncode', clip=['c', 0], text=text)}
    model = ['u', 0]
    if lora:
        g['l'] = n('LoraLoaderModelOnly', model=model, lora_name=f'gleamroot_{lora}_v1.safetensors', strength_model=strength)
        model = ['l', 0]
    cond = ['p', 0]
    for i, r in enumerate(refs):
        g[f'r{i}'] = n('LoadImage', image=r)
        g[f's{i}'] = n('ImageScaleToTotalPixels', image=[f'r{i}', 0], upscale_method='lanczos', megapixels=1.0, resolution_steps=16)
        g[f'e{i}'] = n('VAEEncode', pixels=[f's{i}', 0], vae=['v', 0])
        g[f'k{i}'] = n('ReferenceLatent', conditioning=cond, latent=[f'e{i}', 0])
        cond = [f'k{i}', 0]
    g['b'] = n('BasicGuider', model=model, conditioning=cond)
    g['n'] = n('RandomNoise', noise_seed=seed)
    g['t'] = n('Flux2Scheduler', steps=steps, width=w, height=h)
    g['m'] = n('KSamplerSelect', sampler_name='euler')
    g['z'] = n('EmptyFlux2LatentImage', width=w, height=h, batch_size=1)
    g['a'] = n('SamplerCustomAdvanced', noise=['n', 0], guider=['b', 0], sampler=['m', 0], sigmas=['t', 0], latent_image=['z', 0])
    g['d'] = n('VAEDecode', samples=['a', 0], vae=['v', 0])
    g['o'] = n('SaveImage', images=['d', 0], filename_prefix=tag)
    return g


def post(g):
    """At the front of the queue: a picture takes seconds, a clip minutes."""
    r = urllib.request.Request(API + '/prompt', json.dumps({'prompt': g, 'front': True}).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r))['prompt_id']


def reference(path):
    """A reference picture on a calm ground (transparent parts would turn black), in ComfyUI's input folder."""
    p = Path(path) if Path(path).is_absolute() else ROOT / path
    im = Image.open(p).convert('RGBA')
    ground = Image.new('RGBA', im.size, (88, 108, 138, 255))
    ground.alpha_composite(im)
    name = 'wzor_' + '_'.join(p.with_suffix('').parts[-3:]) + '.png'
    ground.convert('RGB').save(COMFY / 'input' / name)
    return name


def sheet(plan, ids, seeds, folder, cell=300):
    rows = []
    for i in ids:
        row = [Image.open(f) if (f := folder / f'{i}_{s}.png').exists() else Image.new('RGB', (8, 8)) for s in seeds]
        for im in row:
            im.thumbnail((cell, cell))
        rows.append((i, row))
    h = sum(max([im.height for im in r] or [0]) + 16 for _, r in rows)
    s = Image.new('RGB', (cell * len(seeds) + 4 * len(seeds), h), (25, 25, 25))
    d, y = ImageDraw.Draw(s), 0
    for i, r in rows:
        d.text((3, y + 2), f'{i}  ({", ".join(map(str, seeds))})', fill=(255, 220, 120))
        for k, im in enumerate(r):
            s.paste(im, (k * (cell + 4), y + 16))
        y += max([im.height for im in r] or [0]) + 16
    s.save(folder.with_suffix('.jpg'), quality=88)


if __name__ == '__main__':
    args = sys.argv[1:]
    seeds = [1, 2, 3]
    if '--seeds' in args:
        k = args.index('--seeds')
        seeds = [int(x) for x in args[k + 1].split(',')]
        del args[k:k + 2]
    only_sheet = '--sheet' in args
    args = [a for a in args if a != '--sheet']
    path = Path(args[0])
    plan = json.loads(path.read_text())
    ids = args[1:] or list(plan)
    folder = OUT / path.stem
    folder.mkdir(parents=True, exist_ok=True)
    waiting = {}
    for s in [] if only_sheet else reversed(seeds):  # each goes to the front of the queue: the last asked for is made first
        for i in reversed(ids):
            if (folder / f'{i}_{s}.png').exists():
                continue
            p = plan[i]
            g = graph(p['text'], p.get('size', [1024, 1024]), s, p.get('lora', 'styl'), p.get('strength', 1.0), [reference(r) for r in p.get('refs', [])], p.get('steps', 4), f'grafiki_{path.stem}_{i}_{s}')
            waiting[post(g)] = (i, s)
    failed = 0
    while waiting:
        time.sleep(1)
        for pid in list(waiting):
            h = json.load(urllib.request.urlopen(f'{API}/history/{pid}')).get(pid)
            if not h:
                continue
            i, s = waiting.pop(pid)
            files = [f for o in h['outputs'].values() for f in o.get('images', [])]
            if not files:
                failed += 1
                print(time.strftime('%H:%M'), i, s, 'FAILED', json.dumps(h['status'])[-600:], flush=True)
                continue
            shutil.move(COMFY / 'output' / files[0]['subfolder'] / files[0]['filename'], folder / f'{i}_{s}.png')
    sheet(plan, ids, seeds, folder)
    print(time.strftime('%H:%M'), path.stem, 'done, failed:', failed, flush=True)
