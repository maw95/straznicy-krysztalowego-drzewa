"""Takes the violet left by a blue background out of a fiery unit's clips: loose violet scraps go away, on the body the blue is brought down to the colours of embers.
  ~/lokalne-wideo/venv/bin/python scripts/animacje/bez_fioletu.py <unit folder> [clip ...]     (a body without any blue or violet of its own)"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

d = f'public/assets/jednostki/{sys.argv[1]}/'
m = json.load(open(d + 'anim.json'))
for clip in sys.argv[2:] or m['clips']:
    im = Image.open(f'{d}{clip}.webp').convert('RGBA')
    a = np.asarray(im).astype(float).copy()
    w, h = m.get('boxes', {}).get(clip, {}).get('frame', m['frame'])
    cols = im.width // w
    gone = 0
    for f in range(m['clips'][clip]):
        c = a[f // cols * h:f // cols * h + h, f % cols * w:f % cols * w + w]
        r, g, b, al = (c[..., i] for i in range(4))
        violet = (al > 8) & (b > g + 10) & (b > r * .36)
        lab, n = ndimage.label(al > 8)
        if n > 1:
            size = ndimage.sum(al > 8, lab, range(1, n + 1))
            share = ndimage.mean(violet, lab, range(1, n + 1))
            loose = np.isin(lab, [i + 1 for i in range(n) if size[i] < size.max() * .2 and share[i] > .25])
            gone += int(loose.sum())
            al[loose] = 0
        # What is left on the body: no more blue than green, and a pink smear becomes the orange of the glow.
        over = np.clip(b - np.minimum(g, r) * .85, 0, None) * (b > g)
        b -= over
        g += np.where(violet, over * .25, 0)
    Image.fromarray(a.clip(0, 255).astype('uint8')).save(f'{d}{clip}.webp', quality=86, method=6)
    print(clip, 'loose pixels removed:', gone)
