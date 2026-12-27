"""The empty board of the digital round track: docs/grafika/ikony/tor_rund.png -> public/assets/ui/round_board.webp.

The painted sheet has 24 numbered sockets, but a digital game lasts 8 to over 200 rounds. This keeps the golden frame and the medallion
with the Tree and paints over the ring between them (four colours, a quarter of the game each); src/ui/RoundTrack.tsx draws the rounds on it.
The board edition keeps the whole picture (roundtrack.py).
Usage: uv run --no-project --with pillow --with numpy python scripts/assets/roundboard.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'grafika', 'ikony', 'tor_rund.png')
OUT = os.path.join(ROOT, 'public', 'assets', 'ui', 'round_board.webp')
CENTRE = (627, 585)
INNER, REACH = 280, 500  # the ornaments of the frame at the left and right points start at REACH
# The inside of the golden frame.
HEX = [(343, 110), (912, 110), (1172, 585), (912, 1078), (343, 1078), (82, 585)]
QUARTERS = [(8, 74, 40), (14, 58, 128), (112, 16, 34), (62, 26, 112)]
SIZE = 560

sheet = Image.open(SRC).convert('RGBA')
ImageDraw.Draw(sheet).rectangle((1040, 1000, 1254, 1254), fill=(0, 0, 0, 0))  # the crystal marker of the sheet
w, h = sheet.size
yy, xx = np.mgrid[0:h, 0:w]
dx, dy = xx - CENTRE[0], yy - CENTRE[1]
r = np.hypot(dx, dy)
turn = (np.degrees(np.arctan2(dx, -dy)) % 360) / 90  # clockwise from the top, in quarters
q = np.array(QUARTERS, float)
# Colours change over a narrow seam at each quarter.
k = np.floor(turn).astype(int) % 4
f = turn - np.floor(turn)
seam = np.clip((f - 0.93) / 0.07, 0, 1)[..., None] * 0.5
paint = q[k] * (1 - seam) + q[(k + 1) % 4] * seam
back = np.clip((0.07 - f) / 0.07, 0, 1)[..., None] * 0.5
paint = paint * (1 - back) + q[(k - 1) % 4] * back
# Lighter in the middle of the ring, dark at its edges; a little grain like the painting's.
paint *= (0.62 + 0.55 * np.exp(-(((r - 400) / 75) ** 2)))[..., None]
paint *= (1 + np.random.default_rng(1).normal(0, 0.05, (h, w)))[..., None]
ring = Image.fromarray(np.dstack([np.clip(paint, 0, 255), np.full((h, w), 255)]).astype('uint8'), 'RGBA')
mask = Image.new('L', (w, h), 0)
ImageDraw.Draw(mask).polygon(HEX, fill=255)
mask = Image.fromarray((np.array(mask) * ((r > INNER) & ((np.abs(dx) < REACH) | (np.abs(dy) > 62)))).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
sheet = Image.composite(ring, sheet, mask)
box = sheet.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
sheet = sheet.crop(box)
sheet.resize((SIZE, round(SIZE * sheet.height / sheet.width)), Image.LANCZOS).save(OUT, quality=88, method=6)
print('box', box, 'centre', (CENTRE[0] - box[0], CENTRE[1] - box[1]), os.path.getsize(OUT))
