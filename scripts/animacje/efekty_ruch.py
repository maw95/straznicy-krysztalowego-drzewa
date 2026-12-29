"""Motion for projectiles and spell effects (backlog 126): Wan 2.2 through a running ComfyUI (docs/POTOK_ANIMACJI.md, "Animacje lokalne"), on black.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/efekty_ruch.py [id ...]     .tmp/efekty/<id>/{pierwsza,ostatnia}.png -> .tmp/efekty/<id>/s<seed>/*.png"""
import json
import shutil
import sys
import time
import urllib.request

from lokalne import API, COMFY, ROOT, graph, post

OUT = ROOT / '.tmp/efekty'
SCREEN = 'Locked static camera, pure black background. Painted fantasy game effect, sharp details.'
CLIPS = {  # id: (frames, seeds, what moves)
    'magia_przymierze': (33, [1, 2], 'A magic bolt of green and gold light hangs in the middle of the picture and burns wildly: the ball of light pulses and flickers, the tail of light ripples, '
                                     'the leaves and sparks stream quickly backwards to the left and fade out. The bolt itself stays in its place.'),
    'rozblysk_przymierze': (33, [1, 2], 'The ball of green and gold light bursts: a quick bright flash, a ring of light, small green leaves and golden sparks fly out in every direction, '
                                        'then everything thins out, fades and is gone. Empty black at the end.'),
    'korzenie': (33, [1, 2], 'The ground cracks with green light, then thick thorny brown roots burst quickly out of the crack, grow upwards and curl inwards like the claws of a trap.'),
}

for uid in sys.argv[1:] or CLIPS:
    length, seeds, text = CLIPS[uid]
    names = []
    for e in ('pierwsza', 'ostatnia'):
        names.append(f'efekt_{uid}_{e}.png')
        shutil.copy(OUT / uid / f'{e}.png', COMFY / 'input' / names[-1])
    for s in seeds:
        tag, t0 = f'efekt_{uid}_{s}_{int(time.time())}', time.time()
        pid = post(graph(*names, f'{SCREEN} {text}', s, length, tag))
        while not (h := json.load(urllib.request.urlopen(f'{API}/history/{pid}')).get(pid)):
            time.sleep(1)
        if h['status']['status_str'] != 'success':
            print('FAILED', uid, s, json.dumps(h['status'])[-600:], flush=True)
            continue
        shutil.rmtree(OUT / uid / f's{s}', ignore_errors=True)
        shutil.move(COMFY / 'output' / tag, OUT / uid / f's{s}')
        print(time.strftime('%H:%M'), uid, s, f'{time.time() - t0:.0f} s', flush=True)
