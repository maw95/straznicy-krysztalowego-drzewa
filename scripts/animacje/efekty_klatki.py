"""The first and the last frame of each clip (backlog 126), from the chosen pictures: .tmp/efekty/wybor.json {"<id>": ["<run>", <index>]} -> .tmp/efekty/<id>/{pierwsza,ostatnia}.png
  ~/lokalne-wideo/venv/bin/python scripts/animacje/efekty_klatki.py [id ...]
A bolt: the same frame twice, its ball always at (535, 320) of 640; its burst: the ball in the middle -> black. A spell: black -> the picture."""
import json
import sys

import numpy as np
from PIL import Image

from efekty_pakuj import WORK, sample

SIZE, BALL = 640, (535, 320)


def head(im):
    """The middle of the ball of light: the bright pixels of the right half."""
    a = np.asarray(im.convert('RGB')).astype(float).max(-1)
    a[:, : a.shape[1] // 2] = 0
    ys, xs = np.nonzero(a > .93 * a.max())
    return float(np.median(xs)), float(np.median(ys))


def level(im):
    """The bolt turned so that it lies flat: the angle of the line through its light."""
    a = np.asarray(im).astype(float).max(-1)
    ys, xs = np.nonzero(a > 60)
    w = a[ys, xs]
    x, y = xs - np.average(xs, weights=w), ys - np.average(ys, weights=w)
    return im.rotate(np.degrees(np.arctan2((w * x * y).sum(), (w * x * x).sum())), Image.BICUBIC)


def placed(im, scale, at, to):
    """The picture scaled, with its point `at` put at `to`, on black."""
    out = Image.new('RGB', (SIZE, SIZE))
    small = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    out.paste(small, (round(to[0] - at[0] * scale), round(to[1] - at[1] * scale)))
    return out


def save(uid, first, last):
    (WORK / uid).mkdir(parents=True, exist_ok=True)
    first.save(WORK / uid / 'pierwsza.png')
    last.save(WORK / uid / 'ostatnia.png')


if __name__ == '__main__':
    black = Image.new('RGB', (SIZE, SIZE))
    picks = json.load(open(WORK / 'wybor.json'))
    for uid, (run, index) in picks.items():
        if sys.argv[1:] and uid not in sys.argv[1:]:
            continue
        im = Image.open(sample(run, index)).convert('RGB')
        if uid.startswith('magia_'):
            im = level(im)
            at = head(im)
            bolt = placed(im, min(SIZE / im.width, BALL[0] / at[0]), at, BALL)
            save(uid, bolt, bolt)
            x, y = BALL
            ball = np.asarray(bolt.crop((x - 105, y - 105, min(SIZE, x + 105), y + 105))).astype(float)
            yy, xx = np.mgrid[: ball.shape[0], : ball.shape[1]]
            ball *= np.clip((105 - np.hypot(xx - 105, yy - 105)) / 45, 0, 1)[..., None]
            first = black.copy()
            big = Image.fromarray(ball.astype('uint8'))
            big = big.resize((round(big.width * 1.7), round(big.height * 1.7)), Image.LANCZOS)  # it swells as it hits
            first.paste(big, (SIZE // 2 - 178, SIZE // 2 - 178))
            save(uid.replace('magia_', 'rozblysk_'), first, black)
        elif uid in ('ogien', 'opary'):
            save('wybuch' if uid == 'ogien' else uid, placed(im, 260 / im.width, (im.width / 2, im.height / 2), (320, 320)), black)
        elif min(im.size) == im.size[0]:
            if uid in ('kamien', 'kula', 'grad', 'flakon'):
                continue  # a thing: turned in code, no clip
            save(uid, black, im.resize((SIZE, SIZE), Image.LANCZOS))
        print(uid)
