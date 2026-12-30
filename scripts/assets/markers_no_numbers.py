"""Six markers of the printed game carry a number ("+4", "−1"); in the digital game the bonus varies, so their pictures go into the ring of attack_boost without it
and the game writes the real number (StatusBadge). Run once on the markers cut by markers.py:
  python3 scripts/assets/markers_no_numbers.py <folder with the printed markers> [out folder, public/assets/markers]"""
import sys

from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1].rstrip('/') + '/', (sys.argv[2:] or ['public/assets/markers'])[0].rstrip('/') + '/'
# The centre and the half-side of the square to keep (the number lies below it).
KEEP = {'vitality': (80, 66, 44), 'attack_3': (80, 57, 39), 'attack_up': (80, 56, 40), 'speed_up': (80, 55, 38), 'slowed': (80, 54, 37), 'cursed': (80, 62, 40)}
R = 93  # the inner radius of the ring at 256 px
ring = Image.open(SRC + 'attack_boost.png').convert('RGBA').resize((256, 256), Image.LANCZOS)
mask = Image.new('L', (4 * R, 4 * R), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 4 * R - 1, 4 * R - 1), fill=255)
mask = mask.resize((2 * R, 2 * R), Image.LANCZOS)
for name, (x, y, r) in KEEP.items():
    im = Image.open(SRC + name + '.png').convert('RGBA')
    assert im.width == 160, f'{name}: not the printed marker'
    inner = Image.new('RGBA', (2 * R, 2 * R), (20, 25, 15, 255))
    inner.alpha_composite(im.crop((x - r, y - r, x + r, y + r)).resize((2 * R, 2 * R), Image.LANCZOS))
    out = ring.copy()
    out.paste(inner, (128 - R, 128 - R), mask)
    out.resize((128, 128), Image.LANCZOS).save(OUT + name + '.png', optimize=True)
