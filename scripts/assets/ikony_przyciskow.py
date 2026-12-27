"""Cuts the sheets of button icons (Scenario, 4 x 3 objects on a transparent background; asset ids in assets.json, "ikony/przyciski")
into public/assets/ikony/przyciski/<name>.webp, 96 px: sharp up to 48 px on a dense screen.
Usage: python3 scripts/assets/ikony_przyciskow.py <sheet.png> <12 names, row by row, comma separated> [columns x rows, default 4x3]"""
import os
import sys
from PIL import Image, ImageFilter

OUT, SIZE = 'public/assets/ikony/przyciski', 96
sheet, names = Image.open(sys.argv[1]).convert('RGBA'), sys.argv[2].split(',')
solid = sheet.getchannel('A').point(lambda v: 255 if v > 40 else 0)
cols, rows = (int(v) for v in (sys.argv[3] if len(sys.argv) > 3 else '4x3').split('x'))
w, h = sheet.width // cols, sheet.height / rows
os.makedirs(OUT, exist_ok=True)


def row_gap(line, x0, x1):
    """The emptiest row near a grid line: an object may cross the line a little."""
    return min(range(int(line) - 45, int(line) + 45), key=lambda y: (sum(solid.crop((x0, y, x1, y + 1)).getdata()), abs(y - line)))


for k, name in enumerate(names):
    col, row = k % cols, k // cols
    x0, x1 = col * w, (col + 1) * w
    top = 0 if row == 0 else row_gap(row * h, x0, x1)
    bottom = sheet.height if row == rows - 1 else row_gap((row + 1) * h, x0, x1)
    box = solid.crop((x0, top, x1, bottom)).getbbox()
    if box[0] == 0 or box[2] == w:
        print('check: touches the side of its cell:', name)
    im = sheet.crop((x0, top, x1, bottom)).crop(box)
    side = max(im.size)
    out = Image.new('RGBA', (side, side))
    out.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    out.resize((SIZE, SIZE), Image.LANCZOS).filter(ImageFilter.UnsharpMask(0.6, 50, 2)).save(f'{OUT}/{name}.webp', quality=90, method=6)
