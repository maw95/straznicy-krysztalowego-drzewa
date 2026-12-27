# The icons of a fight on the world map: cuts the two objects of the generated sheet (transparent background, left and right half) to their visible part and
# fits them into 128 px WebP squares. The game uses the one named on the command line (public/assets/ikony/mapa/walka.webp).
# Usage: python3 scripts/assets/ikona_walki.py <sheet.png> left|right [output.webp]
import sys
from PIL import Image

SIZE, MARGIN = 128, 0.015
sheet = Image.open(sys.argv[1]).convert('RGBA')
half = sheet.width // 2
im = sheet.crop((0, 0, half, sheet.height) if sys.argv[2] == 'left' else (half, 0, sheet.width, sheet.height))
im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
k = round(SIZE * (1 - 2 * MARGIN)) / max(im.size)
w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
out.alpha_composite(im.resize((w, h), Image.LANCZOS), ((SIZE - w) // 2, (SIZE - h) // 2))
out.save(sys.argv[3] if len(sys.argv) > 3 else 'public/assets/ikony/mapa/walka.webp', quality=90, method=6)
