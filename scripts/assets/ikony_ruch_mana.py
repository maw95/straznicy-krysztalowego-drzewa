# The icons of the hero's panel: cuts the generated mana drop and winged boot (bare objects on a transparent background) to their visible part and fits
# them into 128 px WebP squares (public/assets/ikony/mapa/mana.webp, ruch.webp).
# Usage: python3 scripts/assets/ikony_ruch_mana.py <mana.png> <ruch.png>
import sys
from PIL import Image

SIZE, MARGIN = 128, 0.015
for path, name in zip(sys.argv[1:3], ('mana', 'ruch')):
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
    inner = round(SIZE * (1 - 2 * MARGIN))
    k = inner / max(im.size)
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
    out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    out.alpha_composite(im.resize((w, h), Image.LANCZOS), ((SIZE - w) // 2, (SIZE - h) // 2))
    out.save(f'public/assets/ikony/mapa/{name}.webp', quality=90, method=6)
    print(name, im.size, '->', (w, h))
