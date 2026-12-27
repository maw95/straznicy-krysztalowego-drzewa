"""The digital round track, from two painted sources in docs/grafika/ikony (GPT Image 2.5 Flare, 27.12.2026):
- tor_rund_cyfrowy_2026-12-27.webp -> public/assets/ui/round_board.webp: the empty dial (frame, filigree, a round channel for the markers, the Tree),
- tor_rund_znaczniki_2026-12-27.webp -> public/assets/ui/round_marks.webp: the markers in cells of 4 x 2: green, blue, red, purple gem; empty socket,
  diamond (the current round), long and short tick. The middle of each marker is the middle of its cell.
src/ui/RoundTrack.tsx sets the markers out for the limit of the game. The board edition keeps its own picture (roundtrack.py).
Usage: python3 scripts/assets/roundboard.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'grafika', 'ikony')
UI = os.path.join(ROOT, 'public', 'assets', 'ui')
WIDTH, CELL = 640, 144
CROP = 346  # px of the sheet around a marker

solid = lambda im: im.getchannel('A').point(lambda v: 255 if v > 24 else 0)

board = Image.open(os.path.join(SRC, 'tor_rund_cyfrowy_2026-12-27.webp')).convert('RGBA')
box = solid(board).getbbox()
board = board.crop(box)
board.resize((WIDTH, round(WIDTH * board.height / board.width)), Image.LANCZOS).save(os.path.join(UI, 'round_board.webp'), quality=90, method=6)
print('board', box, board.size)

sheet = Image.open(os.path.join(SRC, 'tor_rund_znaczniki_2026-12-27.webp')).convert('RGBA')
w = sheet.width // 4
ROWS = [(0, 345), (345, sheet.height)]  # the lower markers reach above the middle of the sheet
out = Image.new('RGBA', (CELL * 4, CELL * 2), (0, 0, 0, 0))
for i in range(8):
    x0, (y0, y1) = i % 4 * w, ROWS[i // 4]
    b = solid(sheet.crop((x0, y0, x0 + w, y1))).getbbox()
    cx, cy = x0 + (b[0] + b[2]) / 2, y0 + (b[1] + b[3]) / 2
    if i < 5:  # a socket has a point on its upper corner only: its middle is that of the hexagon
        cy = y0 + b[3] - (b[2] - b[0]) / 2 * 1.09
    print(i, b, round(cx - x0), round(cy - y0))
    cell = Image.new('RGBA', (CROP, CROP), (0, 0, 0, 0))
    part = sheet.crop((x0, y0, x0 + w, y1))
    cell.paste(part, (round(CROP / 2 - (cx - x0)), round(CROP / 2 - (cy - y0))))
    out.paste(cell.resize((CELL, CELL), Image.LANCZOS), (i % 4 * CELL, i // 4 * CELL))
out.save(os.path.join(UI, 'round_marks.webp'), quality=92, method=6)
print([os.path.getsize(os.path.join(UI, f)) for f in ('round_board.webp', 'round_marks.webp')])
