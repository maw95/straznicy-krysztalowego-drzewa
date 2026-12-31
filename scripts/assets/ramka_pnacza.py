"""The "Pnącza" frame of the map and the battle (130c), lit like a real object, as the scrollbar of pasek_nic.py: a twig of gold leaves in a dark groove between two thin
rails. In the corners the outer rail bends round and the turn of the stem carries a spray of leaves (the author, 31.12). Three pixels for one of the screen; src/ui/frame.css cuts it (45 px and 27 px bands).
Usage: ~/lokalne-wideo/venv/bin/python scripts/assets/ramka_pnacza.py -> public/assets/ui/ramka_pnacza{,_h,_v}.webp"""
import numpy as np
from PIL import Image, ImageFilter

OUT, FINE, TILE = 3, 12, 56        # pixels of the picture and of the drawing for one of the screen; the length after which the twig repeats
LEAVES = 8


def rod(d, r):
    return np.sqrt(np.maximum(0, r * r - d * d))


def twig(a, c, k):
    """Height of the twig at `a` along the band and `c` across it (inwards), `k` its scale."""
    wave, turn = 1.35 * k, 2 * np.pi / (TILE / 2)
    h = rod((c - wave * np.cos(turn * a)) / np.sqrt(1 + (wave * turn * np.sin(turn * a)) ** 2), .8 * k)
    for n in range(LEAVES):                                                         # no leaf lies over the end of a tile: there the frame may turn
        at = 1.6 + n * 6.6
        side = 1 if n % 2 else -1
        cy, slope = wave * np.cos(turn * at), np.arctan(-wave * turn * np.sin(turn * at))
        ang = slope + side * .62
        x, y = a - at, c - cy
        s, q = (x * np.cos(ang) + y * np.sin(ang)) / (8.6 * k), (-x * np.sin(ang) + y * np.cos(ang)) * side
        q = q + 1.1 * k * np.clip(s, 0, 1) ** 2                                    # the tip bends back along the twig
        ok = (s > 0) & (s < 1)
        w = 2.15 * k * np.sin(np.pi * np.clip(s, 0, 1) ** .72) ** .8 + 1e-6
        u = np.clip(np.abs(q) / w, 0, 1)
        leaf = k * (1.45 * np.sqrt(1 - u * u) * (.55 + .45 * np.sin(np.pi * np.clip(s, 0, 1))) - .55 * np.exp(-(q / (.3 * k)) ** 2) * (1 - s) + .35)
        h = np.where(ok & (u < 1), np.maximum(h, leaf), h)
    return h


def leaf(x, y, at, ang, long, wide, k=1.):
    """One leaf from the point `at` in the direction `ang` (degrees, screen axes), for the corners."""
    t = np.radians(ang); dx, dy = x - at[0], y - at[1]
    s, q = (dx * np.cos(t) + dy * np.sin(t)) / long, -dx * np.sin(t) + dy * np.cos(t)
    w = wide * np.sin(np.pi * np.clip(s, 0, 1) ** .72) ** .8 + 1e-6
    u = np.clip(np.abs(q) / w, 0, 1)
    v = k * (1.45 * np.sqrt(1 - u * u) * (.55 + .45 * np.sin(np.pi * np.clip(s, 0, 1))) - .55 * np.exp(-(q / .3) ** 2) * (1 - s) + .35)
    return np.where((s > 0) & (s < 1) & (u < 1), v, 0)


def rails(c, half, r):
    return np.maximum(rod(c - (half - r - .1), r), rod(c + (half - r - .1), r))


def paint(h, band):
    """The lit gold over the dark groove. `band`: where the frame is at all."""
    gy, gx = np.gradient(h, 1 / FINE)
    n = np.stack([-gx, -gy, np.full_like(h, .85)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    up = np.array([-.5, -.62, .6]); up /= np.linalg.norm(up)
    ref = 2 * n[..., 2:3] * n - np.array([0, 0, 1.])
    lamp, d = np.clip(ref @ up, 0, 1), np.clip(n @ up, 0, 1)
    v = .06 + .5 * d + .16 * np.clip(-ref[..., 1], 0, 1) + .13 * np.clip(ref @ np.array([.7, .6, .2]), 0, 1) + .75 * lamp ** 14
    ramp = np.array([(30, 14, 3), (96, 56, 10), (176, 118, 28), (226, 172, 66), (255, 225, 146), (255, 250, 226)], float)
    k = np.clip(v, 0, .999) * (len(ramp) - 1); j = k.astype(int)
    gold = ramp[j] + (ramp[j + 1] - ramp[j]) * (k - j)[..., None]
    on = h > .02
    shade = np.asarray(Image.fromarray((on * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(FINE * .8)), float) / 255
    shade = np.roll(shade, (FINE // 2, FINE // 3), (0, 1))
    groove = np.array([44, 27, 12]) * (1 - .8 * shade)[..., None]
    rgb = np.where(on[..., None], gold, groove) * band[..., None]
    a = np.concatenate([rgb, band[..., None] * 255.], -1)
    hh, w = h.shape[0] * OUT // FINE, h.shape[1] * OUT // FINE
    a = np.stack([np.asarray(Image.fromarray(a[..., i].astype('f4')).resize((w, hh), Image.BOX)) for i in range(4)], -1)
    a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3)
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))


def grid(w, h):
    y, x = np.mgrid[0:h * FINE, 0:w * FINE] / FINE + .5 / FINE
    return x, y


# The frame: four bands, the twig runs clockwise; each corner is a quarter turn round the inner corner.
B = 15; S = 2 * B + TILE; m = B / 2
x, y = grid(S, S)
h, band = np.zeros_like(x), np.minimum(np.minimum(x, S - x), np.minimum(y, S - y)) < B
for a, c, inside in ((x - B, y - m, y < B), (y - B, S - m - x, x > S - B), (S - B - x, S - m - y, y > S - B), (S - B - y, x - m, x < B)):
    h = np.where(inside & (a >= 0) & (a < TILE), twig(a, c, 1.), h)
for cx in (B, S - B):
    for cy in (B, S - B):
        here = ((x < B) if cx == B else (x > S - B)) & ((y < B) if cy == B else (y > S - B))
        h = np.where(here, rod(np.hypot(x - cx, y - cy) - (m - 1.35), .8), h)
# The corner: everything is drawn once, in the coordinates of the top left one (cx, cy: the distance from the nearest edges).
cx, cy = np.minimum(x, S - x), np.minimum(y, S - y)
R = 10
edge = np.where((cx < R) & (cy < R), R - np.hypot(R - cx, R - cy), np.minimum(cx, cy))   # how far from the rounded outer edge
band = band & (edge > 0)
for px, py, ang, long, wide in ((11., 11., 225, 7.6, 2.3), (9.2, 13.2, 196, 6.4, 1.8), (13.2, 9.2, 254, 6.4, 1.8)):
    h = np.maximum(h, leaf(cx, cy, (px, py), ang, long, wide) * ((cx < B) & (cy < B)))
inner = np.minimum(np.minimum(x, S - x), np.minimum(y, S - y))
h = np.maximum(h, np.maximum(rod(edge - .75, .65), rod(inner - (B - .75), .65)) * band)
paint(h, band).save('public/assets/ui/ramka_pnacza.webp', lossless=True)

# The lines between the parts of the screen: the same, thinner
B, m, k = 9, 4.5, .7
for name, w, hh in (('h', TILE, B), ('v', B, TILE)):
    x, y = grid(w, hh)
    a, c = (x, y - m) if name == 'h' else (y, m - x)
    paint(np.maximum(twig(a, c, k), rails(c, m, .45)), np.ones_like(x)).save(f'public/assets/ui/ramka_pnacza_{name}.webp', lossless=True)
