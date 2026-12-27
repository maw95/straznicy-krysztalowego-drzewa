"""The digital round track, from the painted sheet docs/grafika/ikony/tor_rund.png:
- public/assets/ui/round_board.webp: the board without its 24 numbered sockets (frame, Tree, leaves, golden ring; a colour for each quarter of the game),
- public/assets/ui/round_sockets.webp: the painted sockets, 4 colours across; rows: played (dim), to come, lit (the last round of a quarter).
A digital game lasts 8 to over 200 rounds, so src/ui/RoundTrack.tsx places the sockets itself. The board edition keeps the whole picture (roundtrack.py).
Usage: uv run --no-project --with pillow --with numpy --with opencv-python-headless python scripts/assets/roundboard.py
"""
import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'grafika', 'ikony', 'tor_rund.png')
UI = os.path.join(ROOT, 'public', 'assets', 'ui')
CX, CY = 627, 585
SOCKETS = [(630, 153), (735, 174), (841, 211), (931, 279), (997, 368), (1054, 463), (1081, 579), (1054, 701), (1003, 793), (934, 881),
           (847, 953), (743, 999), (633, 1022), (516, 999), (411, 953), (322, 881), (254, 792), (204, 695), (182, 578), (205, 460),
           (261, 367), (329, 278), (420, 208), (527, 174)]
# The inside of the golden frame, and the middle disc that stays as painted.
HEX = [(343, 110), (912, 110), (1172, 585), (912, 1078), (343, 1078), (82, 585)]
DISC = 280
RING = 366
QUARTERS = np.array([(10, 84, 46), (16, 64, 142), (128, 18, 38), (72, 30, 128)], float)
SIZE = 620
# One clean socket of each colour, and the painted glowing ones (8, 12, 18 and 24 on the board).
PLAIN = [(931, 279), (934, 881), (322, 881), (261, 367)]
LIT = [(1050, 704), (627, 1027), (178, 587), (525, 183)]
CELL = 176  # px of the sheet around a socket

sheet = Image.open(SRC).convert('RGBA')
ImageDraw.Draw(sheet).rectangle((1040, 1000, 1254, 1254), fill=(0, 0, 0, 0))  # the crystal marker of the sheet
w, h = sheet.size
rgb = np.array(sheet.convert('RGB'))
yy, xx = np.mgrid[0:h, 0:w]
dx, dy = xx - CX, yy - CY
r = np.hypot(dx, dy)
turn = (np.degrees(np.arctan2(dx, -dy)) % 360) / 90
k = np.floor(turn).astype(int) % 4
f = turn - np.floor(turn)
hexagon = lambda c, s: [(c[0] + s * np.sin(a * np.pi / 3), c[1] - s * np.cos(a * np.pi / 3)) for a in range(6)]


def shape(draw):
    im = Image.new('L', (w, h), 0)
    draw(ImageDraw.Draw(im))
    return np.array(im) > 0


# 1. Take the sockets, their beads and the numbers out; what is left of the leaves is a light/dark relief laid over the new colours.
gone = shape(lambda d: [d.polygon(hexagon(c, 66), fill=255) for c in SOCKETS] + [d.polygon(hexagon(c, 84), fill=255) for c in LIT])
gone |= (r > DISC) & (r < 388)
filled = cv2.inpaint(rgb, gone.astype('uint8') * 255, 5, cv2.INPAINT_TELEA)
light = filled.max(axis=2).astype(float)
field = shape(lambda d: d.polygon([(CX + (x - CX) * 0.985, CY + (y - CY) * 0.985) for x, y in HEX], fill=255)) & ~((np.abs(dx) > 480) & (np.abs(dy) < 70))
known = (field & ~gone).astype(float)
base = cv2.GaussianBlur(light * known, (0, 0), 22) / np.maximum(cv2.GaussianBlur(known, (0, 0), 22), 1e-3)
# The leaves are lighter than the ground around them; small scraps between the old sockets are not leaves.
leaf = (light - base > 9) & (known > 0) & (r > 440)
n, part, stats, _ = cv2.connectedComponentsWithStats(leaf.astype('uint8'), connectivity=8)
leaf &= stats[part, cv2.CC_STAT_AREA] > 260
leaf = cv2.GaussianBlur(leaf.astype(float), (0, 0), 1.2)
relief = np.maximum(light - base, 0) * leaf * 1.3 + 14 * leaf
# The board is symmetrical: a leaf cut by a socket on one side is often whole on the other.
flip = lambda im, sx, sy: cv2.warpAffine(im, np.array([[sx, 0, CX * (1 - sx)], [0, sy, CY * (1 - sy)]], float), (w, h))
relief = np.maximum.reduce([relief, flip(relief, -1, 1), flip(relief, 1, -1), flip(relief, -1, -1)]) * field

# 2. The scrolls of the middle disc, drawn wider in the band where the numbers were.
band = (r > DISC + 6) & (r < RING - 12)
sr = 196 + (r - DISC - 6) / (RING - 12 - DISC - 6) * 76
ang = np.arctan2(dx, -dy)
scroll = cv2.remap(rgb.max(axis=2).astype('float32'), (CX + sr * np.sin(ang)).astype('float32'), (CY - sr * np.cos(ang)).astype('float32'), cv2.INTER_LINEAR)
scroll = np.clip(scroll - 88, 0, 90) * np.clip((np.minimum(f, 1 - f) - 0.15) / 0.04, 0, 1)
relief = np.where(band, scroll * 1.1, relief)

# 3. The colours of the quarters, darker at the edges.
edge = np.minimum(f, 1 - f)
near = np.where(f > 0.5, (k + 1) % 4, (k - 1) % 4)
mix = np.clip((0.05 - edge) / 0.05, 0, 1)[..., None] * 0.5
paint = QUARTERS[k] * (1 - mix) + QUARTERS[near] * mix
paint *= (0.5 + 0.45 * np.exp(-(((r - 425) / 90) ** 2)))[..., None]
paint *= (1 + np.random.default_rng(1).normal(0, 0.05, (h, w)))[..., None]
glow = QUARTERS[k] / QUARTERS[k].max(axis=1 if QUARTERS[k].ndim == 2 else 2, keepdims=True) * 0.8 + 0.2
paint = paint + glow * np.clip(relief, -40, 120)[..., None] * 1.15

# 4. The double golden ring the sockets are strung on.
for radius, width in ((RING + 7, 2.6), (RING - 7, 2.6)):
    a = np.clip(width - np.abs(r - radius), 0, 1)[..., None]
    shadow = np.clip(1 - np.abs(r - radius - 1) / 7, 0, 1)[..., None] * 0.5
    gold = np.array([226, 176, 74]) * (0.8 + 0.35 * np.cos(ang - 0.6))[..., None]
    paint = paint * (1 - shadow) * (1 - a) + gold * a

# The golden ornaments at the left and right points of the frame stay; the ground between them takes the new colour.
red, green, blue = (rgb[..., i].astype(int) for i in range(3))
gold = ((red > 105) & (green > 70) & (red > blue + 45) & (red - green < 110)) | ((green > 90) & (blue > 80) & (red < 90) & (np.abs(dx) > 520))
gold &= (np.abs(dx) > 514) & (np.abs(dy) < 66)
gold = cv2.dilate(cv2.morphologyEx(gold.astype('uint8'), cv2.MORPH_OPEN, np.ones((4, 4))), np.ones((7, 7))) > 0
inside = shape(lambda d: d.polygon(HEX, fill=255)) & (r > DISC) & ~gold
mask = Image.fromarray(inside.astype('uint8') * 255).filter(ImageFilter.GaussianBlur(1.2))
new = Image.fromarray(np.clip(paint, 0, 255).astype('uint8')).convert('RGBA')
board = Image.composite(new, sheet, mask)
box = board.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
board = board.crop(box)
board.resize((SIZE, round(SIZE * board.height / board.width)), Image.LANCZOS).save(os.path.join(UI, 'round_board.webp'), quality=90, method=6)

# 5. The sockets.
def cut(c, lit):
    x, y = c
    m = Image.new('L', (CELL * 4, CELL * 4), 0)
    d = ImageDraw.Draw(m)
    mid = CELL * 2
    d.polygon([(mid + 4 * a, mid + 4 * b) for a, b in hexagon((0, 0), 60 if lit else 52)], fill=255)
    if lit:  # the diamonds on its upper and lower corner
        for s in (-1, 1):
            d.polygon([(mid, mid + s * 4 * 78), (mid - 44, mid + s * 4 * 62), (mid, mid + s * 4 * 44), (mid + 44, mid + s * 4 * 62)], fill=255)
    m = m.resize((CELL, CELL), Image.LANCZOS)
    im = sheet.crop((x - CELL // 2, y - CELL // 2, x + CELL // 2, y + CELL // 2)).convert('RGB')
    return im, m


out = Image.new('RGBA', (CELL * 4, CELL * 3), (0, 0, 0, 0))
for i in range(4):
    im, m = cut(PLAIN[i], False)
    a = np.array(im).astype(float)
    grey = a.mean(axis=2, keepdims=True)
    dim = Image.fromarray(np.clip((a * 0.6 + grey * 0.4) * 0.72, 0, 255).astype('uint8'))
    core = Image.new('L', (CELL, CELL), 0)
    ImageDraw.Draw(core).polygon(hexagon((CELL / 2, CELL / 2), 41), fill=255)
    core = (np.array(core.filter(ImageFilter.GaussianBlur(2))) / 255)[..., None]
    bright = Image.fromarray(np.clip(a * (1 + 0.75 * core) + core * QUARTERS[i] * 0.3, 0, 255).astype('uint8'))
    out.paste(dim, (i * CELL, 0), m)
    out.paste(bright, (i * CELL, CELL), m)
    im, m = cut(LIT[i], True)
    out.paste(im, (i * CELL, 2 * CELL), m)
out.resize((CELL * 3, CELL * 9 // 4), Image.LANCZOS).save(os.path.join(UI, 'round_sockets.webp'), quality=92, method=6)
print('box', box, 'centre', (CX - box[0], CY - box[1]), [os.path.getsize(os.path.join(UI, f)) for f in ('round_board.webp', 'round_sockets.webp')])
