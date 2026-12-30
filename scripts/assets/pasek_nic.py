"""The thumb of the scrollbar, "Złota nić" (130i): a slim twisted golden rod with turned, pointed ends. It is lit like a real object: a height field, its normals and
a gold that reflects a warm room, upright and lying (the light stays at the top left in both). Three pixels for one of the screen.
Usage: ~/lokalne-wideo/venv/bin/python scripts/assets/pasek_nic.py -> public/assets/ui/pasek_nic{,_x}.webp: END px of the end, TWIST px of the rod (repeats), END px."""
import numpy as np
from PIL import Image

WIDE, END, TWIST = 11, 30, 12      # px on the screen
OUT, FINE = 3, 24                  # pixels of the picture and of the drawing for one of the screen
L = 2 * END + TWIST
z, x = np.mgrid[0:L * FINE, 0:WIDE * FINE] / FINE + .5 / FINE
x -= WIDE / 2
t = np.minimum(z, L - z)           # distance from the nearer tip

# The turned end: (distance from the tip, radius); between the points a smooth curve
P = [(0, .05), (1.5, .55), (5, 1.35), (8.2, 2.35), (10.4, 2.5), (12.4, 1.5), (13.2, 1.25), (13.9, 2.5), (15.2, 3.5), (17, 4.0), (18.8, 3.5), (20.1, 2.5), (20.8, 2.1), (21.2, 3.1), (22.2, 3.2), (23.2, 3.1), (23.6, 2.45), (40, 2.45)]
a, r = np.array(P).T
i = np.clip(np.searchsorted(a, t, 'right') - 1, 0, len(a) - 2)
f = np.clip((t - a[i]) / (a[i + 1] - a[i]), 0, 1)
R = r[i] + (r[i + 1] - r[i]) * f * f * (3 - 2 * f)
u = np.clip(x / R, -1, 1)
inside = np.clip((R - np.abs(x)) * FINE / 2 + .5, 0, 1)
h = R * np.sqrt(np.maximum(0, 1 - u * u))
turn = np.arcsin(u) / np.pi
rod = np.clip((t - 23.4) / .6, 0, 1)
h = h + rod * .95 * np.abs(np.sin(np.pi * (z / 6 + turn))) ** .7                                   # two threads twisted together
bead = np.clip(1 - np.abs(t - 17) / 2.6, 0, 1)
h = h + bead * .5 * np.abs(np.sin(np.pi * 4 * turn)) ** .8                                          # a bead with ribs
h = h + np.clip(1 - np.abs(t - 7) / 4, 0, 1) * .16 * np.sin(np.pi * 6 * turn)                       # a bud with folded petals


def gold(h, inside):
    gy, gx = np.gradient(h, 1 / FINE)
    n = np.stack([-gx, -gy, np.full_like(h, .85)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    up = np.array([-.5, -.62, .6]); up /= np.linalg.norm(up)
    ref = 2 * n[..., 2:3] * n - np.array([0, 0, 1.])
    lamp, d = np.clip(ref @ up, 0, 1), np.clip(n @ up, 0, 1)
    v = .1 + .5 * d + .16 * np.clip(-ref[..., 1], 0, 1) + .13 * np.clip(ref @ np.array([.7, .6, .2]), 0, 1) + .75 * lamp ** 14
    ramp = np.array([(30, 14, 3), (96, 56, 10), (176, 118, 28), (226, 172, 66), (255, 225, 146), (255, 250, 226)], float)
    k = np.clip(v, 0, .999) * (len(ramp) - 1); j = k.astype(int); c = ramp[j] + (ramp[j + 1] - ramp[j]) * (k - j)[..., None]
    return np.concatenate([c, inside[..., None] * 255], -1)


def save(a, name):
    # A thin dark edge, so that the gold is clear on parchment too
    al = Image.fromarray(a[..., 3].astype('uint8')); w, hh = al.width * OUT // FINE, al.height * OUT // FINE
    pre = a.copy(); pre[..., :3] *= pre[..., 3:] / 255
    small = np.stack([np.asarray(Image.fromarray(pre[..., c].astype('f4')).resize((w, hh), Image.BOX)) for c in range(4)], -1)
    A = small[..., 3:] / 255
    pad = np.pad(A[..., 0], 2); e = np.zeros_like(A[..., 0])
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            if dx * dx + dy * dy <= 5: e = np.maximum(e, pad[2 + dy:2 + dy + hh, 2 + dx:2 + dx + w] * (1 if dx * dx + dy * dy <= 2 else .55))
    under = (e[..., None] * .82) * (1 - A)
    alpha = A + under
    rgb = (small[..., :3] + under * np.array([34, 18, 4])) / np.maximum(alpha, 1e-3)
    Image.fromarray(np.clip(np.concatenate([rgb, alpha * 255], -1), 0, 255).astype('uint8')).save(f'public/assets/ui/{name}.webp', lossless=True)


save(gold(h, inside), 'pasek_nic')
save(gold(h.T, inside.T), 'pasek_nic_x')
