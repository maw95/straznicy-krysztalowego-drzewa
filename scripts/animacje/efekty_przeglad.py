"""Contact sheet of the painted pictures: ~/lokalne-wideo/venv/bin/python scripts/animacje/efekty_przeglad.py <run> <seeds> <out.jpg> [from] [to] (which pictures, by their number on the list)."""
import re
import sys

import yaml
from PIL import Image, ImageDraw

from efekty_pakuj import WORK, sample

run, seeds, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
first, last = (int(x) for x in (sys.argv[4:6] or (0, 10 ** 6)))
prompts = re.findall(r'prompt: (.*)', (WORK / f'{run}.yaml').read_text())
rows = [i for i in range(len(prompts) // seeds)][first:last]
W, H, COLS = 200, 150, 3
sheet = Image.new('RGB', (COLS * seeds * W, -(-len(rows) // COLS) * (H + 14)), '#333')
d = ImageDraw.Draw(sheet)
for n, i in enumerate(rows):
    for s in range(seeds):
        im = Image.open(sample(run, i + s * (len(prompts) // seeds))).convert('RGB')
        im.thumbnail((W - 4, H))
        sheet.paste(im, ((n % COLS * seeds + s) * W, n // COLS * (H + 14) + 14))
    d.text((n % COLS * seeds * W + 3, n // COLS * (H + 14)), f'{i}: samples {i}, +{len(prompts) // seeds}', fill='white')
sheet.save(out, quality=85)
