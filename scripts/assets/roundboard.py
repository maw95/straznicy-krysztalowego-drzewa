"""The digital round track, from two painted sources in docs/grafika/ikony (GPT Image 2.5 Flare, 27 and 28.12.2026):
- tor_rund_cyfrowy_2026-12-28.webp -> public/assets/ui/round_board.webp: the empty dial (frame, filigree, a round
  channel for the markers, the Tree) with a corner plate for the number of the round,
- tor_rund_znaczniki_2026-12-27.webp -> public/assets/ui/round_marks.webp: the markers in cells of 4 x 2: green, blue, red, purple gem; empty socket,
  diamond (the current round), long and short tick. The middle of each marker is the middle of its cell.
src/ui/RoundTrack.tsx sets the markers out for the limit of the game. The board edition keeps its own picture (roundtrack.py).
Usage: python3 scripts/assets/roundboard.py
"""
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'grafika', 'ikony')
UI = os.path.join(ROOT, 'public', 'assets', 'ui')
WIDTH, CELL = 640, 144
CROP = 346  # px of the sheet around a marker

solid = lambda im: im.getchannel('A').point(lambda v: 255 if v > 24 else 0)

board = Image.open(os.path.join(SRC, 'tor_rund_cyfrowy_2026-12-28.webp')).convert('RGBA')
alpha = board.getchannel('A')

# The corner plate: its lower leaves reach into the place of the numbers, so they are drawn smaller, towards the lower tip of the triangle.
TIP, LEAVES, SHRINK = (39, 412), (36, 186, 170, 412), 0.6
enamel = board.getpixel((90, 150))
gold = board.convert('RGB').split()[0].point(lambda v: 255 if v > 34 else 0).filter(ImageFilter.MaxFilter(5))
field = Image.new('L', board.size, 0)
ImageDraw.Draw(field).polygon([(41, LEAVES[1]), (171, LEAVES[1]), (41, 404)], fill=255)
leaves = ImageChops.multiply(gold, field)
size = (round(board.width * SHRINK), round(board.height * SHRINK))
at = (round(TIP[0] * (1 - SHRINK)), round(TIP[1] * (1 - SHRINK)))
small, small_mask = board.resize(size, Image.LANCZOS), leaves.resize(size, Image.LANCZOS)
board.paste(enamel, (0, 0), leaves.filter(ImageFilter.GaussianBlur(1)))
board.paste(small, at, small_mask)

# The ornament of the channel, a little stronger, so that it is seen at the size of the game.
ring = Image.new('L', board.size, 0)
draw = ImageDraw.Draw(ring)
for r, v in ((372, 255), (238, 0)):
    draw.ellipse([512 - r, 472 - r, 512 + r, 472 + r], fill=v)
board.paste(board.filter(ImageFilter.UnsharpMask(14, 130, 0)), (0, 0), ring.filter(ImageFilter.GaussianBlur(3)))
board.putalpha(alpha)
box = (0, 5, 1017, 967)  # fixed: VIEW, CENTRE and PLATE in RoundTrack.tsx are measured in it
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
