"""Attack clips made on the author's own computer (Wan 2.2 in ComfyUI, ~/lokalne-wideo; docs/grafika/POTOK_ANIMACJI.md, "Animacje lokalne").
Three short clips between painted poses: standing -> wind-up -> blow -> standing, so the way back is a motion of its own.

  lokalne.py frame <id> [--h 0.46] [--x 0.40]   stoi.webp on a calm background of a colour the unit does not have -> kadr.png + uklad.json
  lokalne.py poses <id> <wind-up.png> <blow.png> [--dy a,b]   takes in the painted poses (feet put on one line, colours of the standing picture)
  lokalne.py hit <id>... [--frame N]  prepares <id>_traf: the hit, from the furthest frame of the clip the unit has now (0 CU); then queue, sheet, pack <id>_traf 1 - 1
                                      --words: no pose, one clip by the text alone; pack <id>_traf - - 1
  lokalne.py queue                    generates everything that has poses and opis.json {"who","A","B","C"}; runs until the file STOP appears
  lokalne.py attack <plan.json>       prepares <id>_atak from two frames of the attack the unit has now (0 CU): {"id": {"wind": 12, "blow": 25, "who", "A", "B", "C", "h": 0.4}}
  lokalne.py free <plan.json>         no poses at all (0 CU): {"<id>_a2" or "<id>_t2": {"who", "W": the whole motion from the stance, "C": the way back, "length"}}; queue, sheet, then
                                      "lock": [[x0, y0, x1, y1], ...] (parts of kadr.png, 0-1): what lies there stays as in the standing picture, e.g. the legs of a unit that must not walk or grow
  lokalne.py take <folder> <seed> <wind-up frame> <blow frame>   the chosen clip gives the poses and the way there; queue makes the way back; pack <folder> 1 1 1 (a hit: the same frame twice, then pack 1 - 1)
  lokalne.py death <id> --who "..." --text "..."   prepares <id>_smierc: from the standing picture to the fallen one the unit has now
  lokalne.py stand <id> [--lying lezy.png]   a new standing picture from kadr.png (and the fallen one), in a frame wide enough for both; every clip must then be packed anew
  lokalne.py sheet <id> [A B C]       contact sheet of the versions
  lokalne.py pack <id> <A seed> <B seed> <C seed> [--ms 480,260,90,720] [--drop B5,B6] [--clip atak]   writes the clip and its timing into the game
                                      --wind <folder>: the wind-up comes from another folder of the unit; pack <id>_smierc - - 1 --clip smierc --ms 1600, pack <id>_chod - - 1 --clip chod
Work files: .tmp/lokalne-wideo/<id>/. Needs numpy, scipy, Pillow: run with ~/lokalne-wideo/venv/bin/python."""
import argparse
import json
import math
import os
import re
import shutil
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
UNITS = Path(os.environ.get('SKD_UNITS') or ROOT / 'public/assets/jednostki')  # a unit with a new stance is built in a copy and put into the game when every clip is ready
WORK = ROOT / '.tmp/lokalne-wideo'
COMFY = Path.home() / 'lokalne-wideo/ComfyUI'
API = 'http://127.0.0.1:8188'
N = 1024  # the painted pictures
GEN = 640  # the clips
# A saturated background bleeds into the figure during fast motion (yellow and red limbs), a calm one does not.
BACKGROUNDS = {'blue': (70, 95, 150), 'green': (70, 135, 80), 'magenta': (150, 75, 140), 'teal': (50, 130, 135)}
LENGTH = {'A': 17, 'B': 17, 'C': 25, 'W': 33}
SEEDS = {'A': [1], 'B': [1], 'C': [1], 'W': []}  # nearly always enough; more in opis.json, e.g. "seeds": {"B": [3, 4]}
ENDS = {'W': ('kadr',), 'A': ('kadr', 'zamach'), 'B': ('zamach', 'cios'), 'C': ('cios', 'kadr')}
NEGATIVE = 'blurry, motion blur, extra limbs, extra arms, second character, text, camera movement, zoom, changing background, shadow on background, deformed, static, motionless'


def folder(uid):
    uid = uid.split('_')[0]  # cyclops_wrecz, caveTroll_traf: further clips of the same unit
    m = re.search(rf"\b{uid}: {{ dir: 'jednostki/(\w+)'", (ROOT / 'src/ui/sprites.ts').read_text())
    return UNITS / m.group(1)


def chroma(c):
    c = np.asarray(c, float)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    return np.stack([-.169 * r - .331 * g + .5 * b, .5 * r - .419 * g - .081 * b], -1)


def key(im, bg, lo):
    """RGBA from a picture on the calm background: how far each pixel's colour goes towards the background's, whose share is then taken out."""
    c = np.asarray(im.convert('RGB')).astype(float)
    edge = np.concatenate([c[:12].reshape(-1, 3), c[:, :6].reshape(-1, 3)])
    near = np.median(edge, 0)
    bg = near if np.abs(near - bg).max() < 40 else np.array(bg, float)
    d = chroma(bg)
    u = chroma(c) @ d / (d @ d)
    k = np.clip((u - lo) / (.86 - lo), 0, 1)
    al = 1 - k
    f = np.where(al[..., None] > .08, (c - bg * k[..., None]) / np.maximum(al, .08)[..., None], c)
    f = np.clip(f, 0, 255)
    over = np.clip(chroma(f) @ d / (d @ d) - lo, 0, None)[..., None]  # what is left of the background's colour on the edges
    f = np.clip(f - (bg - bg.mean()) * over, 0, 255)
    lab, n = ndimage.label(al > .5)
    if n:
        size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        big = np.isin(lab, 1 + np.flatnonzero(size > max(60, size.max() * .004)))
        al = al * ndimage.binary_dilation(big, iterations=2)
    return Image.fromarray(np.dstack([f, al * 255]).round().astype('uint8'), 'RGBA')


def box(im, t=100):
    return im.getchannel('A').point(lambda v: 255 if v > t else 0).getbbox()


def ycc(im):
    return np.asarray(im.convert('RGB').convert('YCbCr')).astype(float), np.asarray(im.getchannel('A')) > 200


def level(im, ref):
    """Mean, spread and range of the colours of a frame brought to those of the standing picture."""
    y, m = ycc(im)
    if m.sum() < 50:
        return im
    q = y[m]
    for c in (1, 2):
        v = (y[..., c] - q[:, c].mean()) * min(1, ref[:, c].std() / max(q[:, c].std(), 1)) + ref[:, c].mean()
        y[..., c] = np.clip(v, *np.percentile(ref[:, c], (1, 99)))
    g = q[:, 0].mean()
    y[..., 0] = (y[..., 0] - g) * min(1.15, max(.85, ref[:, 0].std() / max(q[:, 0].std(), 1))) + g + (ref[:, 0].mean() - g) * .8
    o = Image.fromarray(np.clip(y, 0, 255).astype('uint8'), 'YCbCr').convert('RGB').convert('RGBA')
    o.putalpha(im.getchannel('A'))
    return o


def frame(o):
    d = folder(o.id)
    w = WORK / o.id
    w.mkdir(parents=True, exist_ok=True)
    im = Image.open(d / 'stoi.webp').convert('RGBA')
    b = box(im)
    s = min(o.h * N / (b[3] - b[1]), .46 * N / (b[2] - b[0]))
    big = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = round(o.x * N - (b[0] + b[2]) / 2 * s)
    y = round(.87 * N - b[3] * s)
    px = np.asarray(im).astype(float)
    px = px[px[..., 3] > 220][:, :3]
    score = {n: float(np.percentile(chroma(px) @ chroma(c) / (chroma(c) @ chroma(c)), 99)) for n, c in BACKGROUNDS.items()}
    name = o.bg or min(score, key=score.get)
    lo = min(.6, max(.12, score[name] + .04))
    can = Image.new('RGB', (N, N), BACKGROUNDS[name])
    can.paste(big, (x, y), big)
    can.save(w / 'kadr.png')
    (w / 'uklad.json').write_text(json.dumps({'s': s, 'x': x, 'y': y, 'bg': BACKGROUNDS[name], 'bgname': name, 'lo': lo}))
    print(o.id, d.name, name, {k: round(v, 2) for k, v in score.items()})


def load(uid):
    w = WORK / uid
    u = json.loads((w / 'uklad.json').read_text())
    d = folder(uid)
    y, m = ycc(Image.open(d / 'stoi.webp').convert('RGBA'))
    return w, u, d, y[m]


def poses(o):
    w, u, d, ref = load(o.id)
    stand = key(Image.open(w / 'kadr.png'), u['bg'], u['lo'])
    foot, area = box(stand)[3], (np.asarray(stand)[..., 3] > 128).sum()
    dys = [None if v == 'a' else int(v) for v in (o.dy or 'a,a').split(',')]
    show = [Image.open(w / 'kadr.png').convert('RGB')]
    for name, src, dy in (('zamach', o.windup, dys[0]), ('cios', o.blow, dys[1])):
        im = key(Image.open(src).convert('RGB').resize((N, N), Image.LANCZOS), u['bg'], u['lo'])
        # The painter draws the poses larger than the standing figure: the same body covers about the same area (a little more with the limbs apart).
        k = o.scale or min(1.05, max(.7, o.fit * math.sqrt(area / (np.asarray(im)[..., 3] > 128).sum())))
        b = box(im)
        mid = (b[0] + b[2]) / 2 if name == 'zamach' else b[0] + (b[2] - b[0]) * .4
        small_ = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        small_.paste(im.resize((round(N * k),) * 2, Image.LANCZOS), (round(mid * (1 - k)), round(b[3] * (1 - k))))
        im = small_
        b = box(im)
        if dy is None:
            dy = foot - b[3] if abs(foot - b[3]) < .16 * N else 0
        can = Image.new('RGBA', (N, N), (*u['bg'], 255))
        im = level(im, ref)
        t = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        t.paste(im, (0, dy))
        can.alpha_composite(t)
        can.convert('RGB').save(w / f'{name}.png')
        show.append(can.convert('RGB'))
        print(o.id, name, 'box', b, f'scale {k:.2f}', 'shifted', dy, 'EDGE' if min(b[0], b[1]) < 4 or b[2] > N - 4 else '')
    s = Image.new('RGB', (1200, 400))
    for i, p in enumerate(show):
        s.paste(p.resize((400, 400)), (i * 400, 0))
    s.save(w / 'pozy.jpg', quality=88)


# No word of a blow or of an enemy: the model would paint the enemy's arm or axe.
HIT = {'A': 'The figure flinches in sudden pain: the head and the chest jerk back to the left. The feet stay on the same spots. The figure is alone, nothing else appears.',
       'C': 'The figure catches its balance, slowly straightens up and stands calmly again in the first pose. The feet stay on the same spots. The figure is alone, nothing else appears.'}
WORDS = ('The figure flinches in sudden pain: at once the head and the chest jerk far back to the left and the body leans backwards. Then it slowly straightens up and stands calmly again '
         'in the first pose. The feet stay on the same spots, it does not walk or jump, and everything it carries stays in the same hands. The figure is alone, nothing else appears.')
def old_pose(w, uid, clip_name, k, u):
    """Frame k of a clip the unit has now, on the canvas of kadr.png; its size and place are set right by the clip's first frame."""
    d = folder(uid)
    m, still = json.loads((d / 'anim.json').read_text()), Image.open(d / 'stoi.webp').convert('RGBA')
    fw, fh = (m.get('boxes', {}).get(clip_name) or m)['frame']
    im, c = Image.open(d / f'{clip_name}.webp').convert('RGBA'), m['cols']
    first, f = (im.crop((i % c * fw, i // c * fh, (i % c + 1) * fw, (i // c + 1) * fh)) for i in (0, k))
    a, b = box(first), box(still)
    z = (b[3] - b[1]) / (a[3] - a[1])
    z = z if .85 < z < 1.18 else 1
    s = u['s'] * z
    lay = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    big = f.resize((round(fw * s), round(fh * s)), Image.LANCZOS)
    lay.paste(big, (round(u['x'] + (b[0] + b[2]) / 2 * u['s'] - (a[0] + a[2]) / 2 * s), round(u['y'] + b[3] * u['s'] - a[3] * s)))
    b = box(lay)
    if min(b[0], b[1]) < 6 or b[2] > N - 6:
        print('  EDGE', w.name, clip_name, k, b)
    can = Image.new('RGBA', (N, N), (*u['bg'], 255))
    can.alpha_composite(level(lay, load(w.name)[3]))
    return can.convert('RGB')


def attack(o):
    """Many old attacks have a good wind-up and a good blow in them; only the pace and the way back (the same frames backwards) are wrong."""
    for uid, t in json.loads(Path(o.plan).read_text()).items():
        w = WORK / f'{uid}_atak'
        frame(argparse.Namespace(id=w.name, h=t.get('h', .46), x=t.get('x', .4), bg=None))
        u = json.loads((w / 'uklad.json').read_text())
        for name, k in (('zamach', t['wind']), ('cios', t['blow'])):
            old_pose(w, uid, 'atak', k, u).save(w / f'{name}.png')
        (w / 'opis.json').write_text(json.dumps({k: t[k] for k in ('who', 'A', 'B', 'C', 'seeds', 'length') if k in t}, indent=1))
        s = Image.new('RGB', (1200, 400))
        for i, f in enumerate(('kadr', 'zamach', 'cios')):
            s.paste(Image.open(w / f'{f}.png').resize((400, 400)), (i * 400, 0))
        s.save(w / 'pozy.jpg', quality=88)


def death(o):
    w = WORK / f'{o.id}_smierc'
    frame(argparse.Namespace(id=w.name, h=.46, x=.4, bg=None))
    u = json.loads((w / 'uklad.json').read_text())
    shutil.copy(w / 'kadr.png', w / 'cios.png')
    im = Image.open(folder(o.id) / 'martwy.webp').convert('RGBA')
    im = im.resize((round(im.width * u['s']), round(im.height * u['s'])), Image.LANCZOS)
    can = Image.new('RGBA', (N, N), (*u['bg'], 255))
    lay = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    lay.paste(im, (u['x'], u['y']))
    can.alpha_composite(lay)
    for f in ('kadr', 'zamach'):  # clip C goes from cios.png to kadr.png
        can.convert('RGB').save(w / f'{f}.png')
    (w / 'opis.json').write_text(json.dumps({'who': o.who, 'A': '', 'B': '', 'C': o.text, 'seeds': {'A': [], 'B': []}, 'length': {'C': 33}}, indent=1))
    print(w.name, box(lay))


def hit(o):
    """The furthest frame of the present hit clip becomes the pose between standing and standing; its size and place are set right by the clip's first frame."""
    from trafienia import frames, rhythm
    for uid in o.ids:
        w = WORK / f'{uid}_traf'
        frame(argparse.Namespace(id=w.name, h=.46, x=.4, bg=None))
        u, d = json.loads((w / 'uklad.json').read_text()), folder(uid)
        fr, still = frames(d, json.loads((d / 'anim.json').read_text()), 'trafienie'), Image.open(d / 'stoi.webp').convert('RGBA')
        k = rhythm(fr, still)[2] if o.frame is None else o.frame
        a, b = box(fr[0]), box(still)
        z = (b[3] - b[1]) / (a[3] - a[1])  # some clips are drawn a little bigger or smaller than the standing picture
        z = z if .85 < z < 1.18 else 1
        s = u['s'] * z
        big = fr[k].resize((round(fr[k].width * s), round(fr[k].height * s)), Image.LANCZOS)
        can = Image.new('RGBA', (N, N), (*u['bg'], 255))
        lay = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        lay.paste(big, (round(u['x'] + (b[0] + b[2]) / 2 * u['s'] - (a[0] + a[2]) / 2 * s), round(u['y'] + b[3] * u['s'] - a[3] * s)))
        can.alpha_composite(level(lay, load(w.name)[3]))
        for e in ('zamach', 'cios'):
            can.convert('RGB').save(w / f'{e}.png')
        if o.words:  # the pose of the old clip is no good (leaning forward, a changed body): one clip from the stance to the stance, by the text alone
            for e in ('zamach', 'cios'):
                shutil.copy(w / 'kadr.png', w / f'{e}.png')
        old = WORK / uid / 'opis.json'
        who = json.loads(old.read_text())['who'] if old.exists() else 'A character of a fantasy game'
        t = {k: v.format(it='the figure', It='The figure') for k, v in HIT.items()}
        if o.words:
            t = {'A': '', 'C': WORDS}
        (w / 'opis.json').write_text(json.dumps({'who': who, 'B': '', **t, 'seeds': {'B': [], **({'A': []} if o.words else {})}, 'length': {'A': 9, 'C': 25 if o.words else 17}}, indent=1))
        print(w.name, 'frame', k, f'size {z:.2f}')


def free(o):
    """No pose at all: clips that start in the stance and go where the text says (0 CU). The figure and its size stay true, as every frame comes from the standing picture."""
    for name, t in json.loads(Path(o.plan).read_text()).items():
        w = WORK / name
        frame(argparse.Namespace(id=name, h=t.get('h', .46), x=t.get('x', .4), bg=None))
        (w / 'opis.json').write_text(json.dumps({**({'lock': t['lock']} if 'lock' in t else {}), 'who': t['who'], 'W': t['W'], 'A': '', 'B': '', 'C': t.get('C', BACK_TO_STANCE), 'seeds': {'W': t.get('seeds', [1, 2, 3]), 'A': [], 'B': [], 'C': []},
                                                 'length': {'W': t.get('length', 33), 'C': 25 if name.endswith('_a2') else 21}}, indent=1))


BACK_TO_STANCE = 'The figure slowly returns to the first pose and stands calmly again. The feet stay on the same spots. The figure is alone, nothing else appears.'


def take(o):
    """Frames 0..wind of a free clip become A, wind..blow become B; the way back (C) starts from the blow and still has to be generated."""
    w = WORK / o.id
    fr = sorted((w / 'W' / f's{o.seed}').glob('*.png'))
    for part, a, b in (('A', 0, o.wind), ('B', o.wind, o.blow)):
        d = w / part / 's1'
        shutil.rmtree(d, ignore_errors=True)
        d.mkdir(parents=True)
        for f in fr[a:b + 1]:
            shutil.copy(f, d / f.name)
    for name, k in (('zamach', o.wind), ('cios', o.blow)):
        Image.open(fr[k]).convert('RGB').resize((N, N), Image.LANCZOS).save(w / f'{name}.png')
    shutil.rmtree(w / 'C', ignore_errors=True)
    t = json.loads((w / 'opis.json').read_text())
    t['seeds'].update(W=[], C=[1, 2])
    (w / 'opis.json').write_text(json.dumps(t, indent=1))


def post(g):
    r = urllib.request.Request(API + '/prompt', json.dumps({'prompt': g}).encode(), {'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r))['prompt_id']


def lock_mask(boxes, size=GEN):
    """White where the model may paint, black (soft edges) where the standing picture stays."""
    m = Image.new('L', (size, size), 255)
    g = ImageDraw.Draw(m)
    for b in boxes:
        g.rectangle([v * size for v in b], fill=0)
    return m.filter(ImageFilter.GaussianBlur(size * .012))


def graph(first, last, prompt, seed, length, tag, lock=None):
    def n(t, **i):
        return {'class_type': t, 'inputs': i}
    g = {'c': n('CLIPLoader', clip_name='umt5_xxl_fp8_e4m3fn_scaled.safetensors', type='wan', device='default'),
         'v': n('VAELoader', vae_name='wan_2.1_vae.safetensors'),
         'p': n('CLIPTextEncode', clip=['c', 0], text=prompt), 'q': n('CLIPTextEncode', clip=['c', 0], text=NEGATIVE),
         'i1': n('LoadImage', image=first)}
    if last:
        g['i2'] = n('LoadImage', image=last)
    for k, half in (('h', 'High'), ('l', 'Low')):
        g[k + 'u'] = n('UnetLoaderGGUF', unet_name=f'Wan2.2-I2V-A14B-{half}Noise-Q5_K_M.gguf')
        g[k + 'r'] = n('LoraLoaderModelOnly', model=[k + 'u', 0], lora_name=f'wan2.2_i2v_lightx2v_4steps_lora_v1_{half.lower()}_noise.safetensors', strength_model=1.0)
        g[k + 's'] = n('ModelSamplingSD3', model=[k + 'r', 0], shift=5.0)
    g['w'] = n('WanFirstLastFrameToVideo', positive=['p', 0], negative=['q', 0], vae=['v', 0], width=GEN, height=GEN, length=length, batch_size=1, start_image=['i1', 0], **({'end_image': ['i2', 0]} if last else {}))
    start = ['w', 2]
    if lock:  # the legs of the standing picture in every frame, put in at each step while the motion is laid out (the first two steps); the last two may smooth the seam
        still, mask = lock
        g['ls1'] = n('LoadImage', image=still)
        g['ls2'] = n('ImageScale', image=['ls1', 0], upscale_method='lanczos', width=GEN, height=GEN, crop='disabled')
        g['ls3'] = n('RepeatImageBatch', image=['ls2', 0], amount=length)
        g['ls4'] = n('VAEEncode', pixels=['ls3', 0], vae=['v', 0])
        g['ls5'] = n('LoadImageMask', image=mask, channel='red')
        g['ls6'] = n('SetLatentNoiseMask', samples=['ls4', 0], mask=['ls5', 0])
        g['ls7'] = n('SolidMask', value=1.0, width=GEN, height=GEN)
        g['ls8'] = n('SetLatentNoiseMask', samples=['k1', 0], mask=['ls7', 0])
        start = ['ls6', 0]
    ks = dict(positive=['w', 0], negative=['w', 1], sampler_name='euler', scheduler='simple', steps=4, cfg=1.0)
    g['k1'] = n('KSamplerAdvanced', model=['hs', 0], add_noise='enable', noise_seed=seed, latent_image=start, start_at_step=0, end_at_step=2, return_with_leftover_noise='enable', **ks)
    g['k2'] = n('KSamplerAdvanced', model=['ls', 0], add_noise='disable', noise_seed=0, latent_image=['ls8' if lock else 'k1', 0], start_at_step=2, end_at_step=4, return_with_leftover_noise='disable', **ks)
    g['d'] = n('VAEDecode', samples=['k2', 0], vae=['v', 0])
    g['z'] = n('SaveImage', images=['d', 0], filename_prefix=tag + '/f')
    return g


def queue(_):
    """One clip at a time; the unit whose poses came first goes first."""
    while not (WORK / 'STOP').exists():
        todo = None
        ready = [p.parent for p in sorted(WORK.glob('*/opis.json'), key=lambda p: p.stat().st_mtime) if (p.parent / 'cios.png').exists() or 'W' in json.loads(p.read_text())]
        # Rounds: the first version of every unit, then the second ones; a unit with "first": true goes before all.
        jobs = []
        for i, w in enumerate(ready):
            t = json.loads((w / 'opis.json').read_text())
            for k, v in SEEDS.items():
                jobs += [(n - 100 * bool(t.get('first')), i, 'WBAC'.index(k), w, t, k, s) for n, s in enumerate(t.get('seeds', {}).get(k, v)) if not (w / k / f's{s}').exists()]
        if jobs:
            todo = min(jobs, key=lambda j: j[:3])[3:]
        if not todo:
            time.sleep(5)
            continue
        w, t, part, seed = todo
        u = json.loads((w / 'uklad.json').read_text())
        text = (f"Side view, locked static camera, plain solid muted {u['bgname']} background. {t['who']}. Painted fantasy game character, sharp details, "
                f"natural colours, no motion blur. {t[part]}") if not t.get('raw') else t[part]
        names = []
        for e in ENDS[part]:
            names.append(f'{w.name}_{e}.png')
            shutil.copy(w / f'{e}.png', COMFY / 'input' / names[-1])
        tag, lock = f'{w.name}_{part}_{seed}_{int(time.time())}', None
        if t.get('lock'):
            lock = (f'{w.name}_kadr.png', f'{w.name}_lock.png')
            shutil.copy(w / 'kadr.png', COMFY / 'input' / lock[0])
            lock_mask(t['lock']).convert('RGB').save(COMFY / 'input' / lock[1])
        t0 = time.time()
        pid = post(graph(names[0], names[1] if len(names) > 1 else None, text, seed, t.get('length', {}).get(part, LENGTH[part]), tag, lock))
        while not (h := json.load(urllib.request.urlopen(f'{API}/history/{pid}')).get(pid)):
            time.sleep(1)
        if h['status']['status_str'] != 'success':
            print('FAILED', w.name, part, seed, json.dumps(h['status'])[-600:], flush=True)
            time.sleep(10)
            continue
        (w / part).mkdir(exist_ok=True)
        shutil.move(COMFY / 'output' / tag, w / part / f's{seed}')
        if lock:
            still, mask = Image.open(w / 'kadr.png').convert('RGB').resize((GEN, GEN), Image.LANCZOS), lock_mask(t['lock'])
            for p in (w / part / f's{seed}').glob('*.png'):
                Image.composite(Image.open(p).convert('RGB'), still, mask).save(p)
        print(time.strftime('%H:%M'), w.name, part, seed, f'{time.time() - t0:.0f} s', flush=True)


def clip(w, u, ref, part, seed):
    return [level(key(Image.open(p), u['bg'], u['lo']), ref) for p in sorted((w / part / f's{seed}').glob('*.png'))]


def sheet(o):
    w, u, d, ref = load(o.id)
    rows = []
    for part in o.parts or 'WBAC':
        for s in sorted((w / part).glob('s*'), key=lambda p: int(p.name[1:])):
            fr = clip(w, u, ref, part, s.name[1:])
            r = Image.new('RGB', (10 * 180, 180), (70, 90, 60))
            g = ImageDraw.Draw(r)
            for i in range(10):
                k = round(i * (len(fr) - 1) / 9)
                m = fr[k].resize((180, 180))
                r.paste(m, (i * 180, 0), m)
                g.text((i * 180 + 3, 1), str(k), fill='white')
            g.text((3, 164), part + s.name, fill='yellow')
            rows.append(r)
    can = Image.new('RGB', (1800, 180 * len(rows)))
    for i, r in enumerate(rows):
        can.paste(r, (0, i * 180))
    can.save(w / 'arkusz.jpg', quality=86)
    print(w / 'arkusz.jpg')


def small(im):
    c = Image.new('RGBA', im.size, (0, 90, 0, 255))
    c.alpha_composite(im)
    return np.asarray(c.convert('L').resize((160, 160))).astype(float)


def thin(fr, keep):
    """At most `keep` frames, spread evenly over the motion (not over time): still stretches lose frames, fast ones keep theirs."""
    sm = [small(f) for f in fr]
    way = np.concatenate([[0], np.cumsum([np.abs(a - b).mean() + .15 for a, b in zip(sm, sm[1:])])])
    picks = sorted({int(np.abs(way - t).argmin()) for t in np.linspace(0, way[-1], keep)})
    return [fr[i] for i in picks]


def write(frames, path, cols):
    w, h = frames[0].size
    out = Image.new('RGBA', (min(cols, len(frames)) * w, math.ceil(len(frames) / cols) * h), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        out.paste(f, (i % cols * w, i // cols * h))
    out.save(path, quality=78, method=6)


def alone(f):
    """Only the character: stray scraps and things already thrown (the game draws the projectile itself) are taken out."""
    from scipy import ndimage
    a = np.array(f)
    marks, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 60, iterations=2))
    if n > 1:
        a[marks != 1 + np.argmax(np.bincount(marks.ravel())[1:])] = 0
    return Image.fromarray(a)


def stand(o):
    """stoi.webp and martwy.webp from the painted poses. All folders of the unit get the new corner of the frame; the old clips no longer fit."""
    w, u, d, _ = load(o.id)
    s = u['s']
    ims = [key(Image.open(w / f), u['bg'], u['lo']) for f in ['kadr.png', *([o.lying] if o.lying else [])]]
    bs = [box(i, 40) for i in ims]
    meta = json.loads((d / 'anim.json').read_text())
    x = round(min(b[0] for b in bs) - 5 * s)
    fw, fh = math.ceil((max(b[2] for b in bs) - x) / s + 5), meta['frame'][1]
    for im, name in zip(ims, ('stoi', 'martwy')):
        g = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        g.paste(im.resize((round(im.width / s), round(im.height / s)), Image.LANCZOS), (round(-x / s), round(-u['y'] / s)))
        g.save(d / f'{name}.webp', quality=88, method=6)
    b = bs[0]
    meta.update(frame=[fw, fh], feet=round((b[3] - u['y']) / s / fh, 4), cx=round(((b[0] + b[2]) / 2 - x) / s / fw, 4), body=round((b[2] - b[0]) / s / fw, 4))
    meta['timing'], meta['boxes'] = {}, {}
    (d / 'anim.json').write_text(json.dumps(meta, indent=1))
    for v in WORK.glob(f'{o.id}*/uklad.json'):
        if v.parent.name.split('_')[0] == o.id:
            v.write_text(json.dumps({**json.loads(v.read_text()), 'x': x}))
    print(d.name, 'frame', (fw, fh), 'feet', meta['feet'], 'cx', meta['cx'])


def pack_whole(o, w, u, d, ref, drop):
    """A clip that is no blow: a walk or `zyje` (a unit that moves while it stands), which are loops, their last frame is the first one again; a take-off; a death (it ends on martwy.webp)."""
    part = 'C' if (w / 'C').exists() else 'W'  # a death made without a lying pose is the free part, W
    seq = [f for i, f in enumerate(clip(w, u, ref, part, o.c)) if ('C', i) not in drop]
    if o.clip == 'skok':  # a leap: the game carries the figure along the arc, so in the sheet it stays on the ground line; only the frames off the ground (--drop takes the rest)
        ground = box(seq[0], 40)[3]
        def down(f):
            g = Image.new('RGBA', f.size, (0, 0, 0, 0))
            g.paste(f, (0, ground - box(f, 40)[3]))
            return g
        put_in_game(o, w, u, d, thin([down(f) for f in seq], 14), None, 0, first=False, last=None)
    elif o.clip in ('chod', 'lot', 'zyje'):
        put_in_game(o, w, u, d, seq[:-1], None, 0, last=None)
    elif o.clip == 'wzbicie':
        put_in_game(o, w, u, d, seq, [int(o.ms.split(',')[0]) / len(seq)] * len(seq), 0, last=None)
    else:
        put_in_game(o, w, u, d, seq, [int(o.ms.split(',')[0]) / len(seq)] * len(seq), 0, last='martwy')


def pack(o):
    w, u, d, ref = load(o.id)
    if o.clip in ('chod', 'lot', 'smierc', 'zyje', 'wzbicie', 'skok'):
        return pack_whole(o, w, u, d, ref, {(v[0], int(v[1:])) for v in o.drop.split(',') if v})
    ms = [int(v) for v in o.ms.split(',')]
    drop = {(v[0], int(v[1:])) for v in o.drop.split(',') if v}
    if o.blow is not None:
        return pack_blow(o, w, u, d, ref, drop, ms)
    if o.b == '-':
        return pack_hit(o, w, u, d, ref, drop)
    parts = {}
    for part, seed in zip('ABC', (o.a, o.b, o.c)):
        parts[part] = [f for i, f in enumerate(clip(WORK / o.wind if part == 'A' and o.wind else w, u, ref, part, seed)) if (part, i) not in drop]
    a, b, c = thin(parts['A'], 11), thin(parts['B'], 12)[1:], thin(parts['C'], 13)[1:]
    # Slow at first and towards the end of the wind-up, the blow faster and faster, the way back even.
    ta = np.interp(np.linspace(0, 1, len(a) + 1), [0, .25, .75, 1], [0, .28, .68, 1])
    tb = np.linspace(0, 1, len(b) + 1) ** .72
    times = [*np.diff(ta) * ms[0], *np.diff(tb) * ms[1], *([ms[3] / len(c)] * len(c))]
    hit = ms[0] + ms[1] - times[len(a) + len(b) - 1]
    times[len(a) + len(b) - 1] += ms[2]
    put_in_game(o, w, u, d, [*a, *b, *c], times, hit)


def pack_blow(o, w, u, d, ref, drop, ms):
    """An attack in one clip from the stance back to the stance (part C); `--blow` is the frame of the blow. --ms: up to the blow, (unused), the hold, the way back."""
    c = clip(w, u, ref, 'C', o.c)
    before = thin([f for i, f in enumerate(c[:o.blow + 1]) if ('C', i) not in drop], 17)
    after = thin([f for i, f in enumerate(c[o.blow:], o.blow) if ('C', i) not in drop], 14)[1:]
    # The wind-up takes its time, the last third before the blow goes faster and faster.
    t = np.linspace(0, 1, len(before) + 1) ** .8
    times = [*np.diff(t) * ms[0], *([ms[3] / len(after)] * len(after))]
    hit = ms[0] - times[len(before) - 1]
    times[len(before) - 1] += ms[2]
    put_in_game(o, w, u, d, [*before, *after], times, hit)


def pack_hit(o, w, u, d, ref, drop):
    """A jerk to the furthest point, a short stop, a calm way back."""
    from trafienia import BACK, HOLD, UP, rhythm
    if o.a == '-':  # one clip there and back: its rhythm is found by measuring
        c = [f for i, f in enumerate(clip(w, u, ref, 'C', o.c)) if ('C', i) not in drop]
        ms, _, peak, top, bad = rhythm(c, c[0])
        print(w.name, 'furthest', peak, f'size {top:.2f}', '; '.join(bad))
        o.clip = 'trafienie'
        return put_in_game(o, w, u, d, *zip(*[(f, v) for f, v in zip(c, ms) if v]), UP, first=False)
    a, c = ([f for i, f in enumerate(clip(w, u, ref, p, s)) if (p, i) not in drop] for p, s in (('A', o.a), ('C', o.c)))
    a, c = thin(a, 5)[1:], thin(c, 12)[1:]
    times = [UP / (len(a) - 1)] * (len(a) - 1) + [HOLD] + [BACK / len(c)] * len(c)
    o.clip = 'trafienie'
    put_in_game(o, w, u, d, [*a, *c], times, UP, first=False)


def put_in_game(o, w, u, d, seq, times, hit, first=True, last='stoi'):
    seq = list(seq)
    if o.alone:
        seq = [alone(f) for f in seq]
    meta = json.loads((d / 'anim.json').read_text())
    fw, fh = meta['frame']
    cols = meta['cols']
    q = N / GEN / u['s']  # clip pixels -> sheet pixels
    dx, dy = -u['x'] / u['s'], -u['y'] / u['s']
    seq = [f.resize((round(f.width * q), round(f.height * q)), Image.LANCZOS) for f in seq]
    bs = [box(f, 40) for f in seq]
    # The clip gets a frame of its own, just big enough for the weapon over the head; the standing frame's corner lies at `at` in it.
    m = 3
    left, up = (math.ceil(max(0, m - min(b[k] for b in bs) - v)) for k, v in ((0, dx), (1, dy)))
    right, down = (math.ceil(max(0, max(b[k] for b in bs) + v + m - size)) for k, v, size in ((2, dx, fw), (3, dy, fh)))
    still = {}
    for name in ('stoi', 'martwy'):
        still[name] = Image.new('RGBA', (fw + left + right, fh + up + down), (0, 0, 0, 0))
        own = meta.get('boxes', {}).get(name, {}).get('at', [0, 0])
        still[name].paste(Image.open(d / f'{name}.webp').convert('RGBA'), (left - own[0], up - own[1]))
    fw, fh, dx, dy = *still['stoi'].size, dx + left, dy + up
    done = []
    for f in seq:
        g = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        g.paste(f, (round(dx), round(dy)))
        done.append(g)
    if o.body:  # the unit lies as the clip leaves it: its last frame is the new lying picture, in a frame as wide as it needs
        done[-1].save(d / 'martwy.webp', quality=90, method=6)
        meta.setdefault('boxes', {})['martwy'] = {'frame': [fw, fh], 'at': [left, up]}
    elif last:
        done[-1] = still[last]
    if first:
        done[0] = still['stoi']
    write(done, d / f'{o.clip}.webp', cols)
    meta['clips'][o.clip] = len(done)
    if times:
        meta.setdefault('timing', {})[o.clip] = {'ms': [round(t) for t in times], 'hit': round(hit)}
    meta.setdefault('boxes', {})[o.clip] = {'frame': [fw, fh], 'at': [left, up]}
    (d / 'anim.json').write_text(json.dumps(meta, indent=1))
    look = Image.new('RGBA', (12 * 150, math.ceil(len(done) / 12) * round(150 * fh / fw)), (70, 90, 60, 255))
    for i, f in enumerate(done):
        t = f.resize((150, round(150 * fh / fw)), Image.LANCZOS)
        look.paste(t, (i % 12 * 150, i // 12 * t.height), t)
    look.convert('RGB').save(w / 'gotowe.jpg', quality=88)
    print(d.name, 'frame', (fw, fh), 'at', (left, up), len(done), 'frames', round(sum(times or [])), 'ms, hit', round(hit),
          (d / f'{o.clip}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    c = sub.add_parser('frame'); c.add_argument('id'); c.add_argument('--h', type=float, default=.46); c.add_argument('--x', type=float, default=.4); c.add_argument('--bg')
    c = sub.add_parser('poses'); c.add_argument('id'); c.add_argument('windup'); c.add_argument('blow'); c.add_argument('--dy'); c.add_argument('--scale', type=float); c.add_argument('--fit', type=float, default=1.13)
    sub.add_parser('queue')
    c = sub.add_parser('attack'); c.add_argument('plan')
    c = sub.add_parser('free'); c.add_argument('plan')
    c = sub.add_parser('take'); c.add_argument('id'); c.add_argument('seed'); c.add_argument('wind', type=int); c.add_argument('blow', type=int)
    c = sub.add_parser('death'); c.add_argument('id'); c.add_argument('--who', required=True); c.add_argument('--text', required=True)
    c = sub.add_parser('hit'); c.add_argument('ids', nargs='+'); c.add_argument('--frame', type=int); c.add_argument('--words', action='store_true')
    c = sub.add_parser('sheet'); c.add_argument('id'); c.add_argument('parts', nargs='*')
    c = sub.add_parser('pack')
    for k in ('id', 'a', 'b', 'c'):
        c.add_argument(k)
    c.add_argument('--ms', default='480,260,90,720'); c.add_argument('--drop', default=''); c.add_argument('--clip', default='atak'); c.add_argument('--blow', type=int); c.add_argument('--body', action='store_true'); c.add_argument('--alone', action='store_true'); c.add_argument('--wind')
    c = sub.add_parser('stand'); c.add_argument('id'); c.add_argument('--lying')
    o = p.parse_args()
    {'frame': frame, 'poses': poses, 'hit': hit, 'queue': queue, 'sheet': sheet, 'pack': pack, 'stand': stand, 'attack': attack, 'death': death, 'free': free, 'take': take}[o.cmd](o)
