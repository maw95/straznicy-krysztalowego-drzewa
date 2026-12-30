"""Small pictures of the ten towns for the settlement tiles of the map panel: the empty town with its main buildings, cut to the middle. Usage: ~/lokalne-wideo/venv/bin/python scripts/assets/kafle_osad.py"""
import json
from pathlib import Path

from PIL import Image

TOWN = Path('public/assets/osady/town')
LAYOUT = json.loads(Path('src/ui/townLayout.json').read_text())
SLOTS = {'magic': (50, 40, 360, 375), 'council': (700, 40, 1200, 375), 'hospital': (390, 378, 720, 572), 'tavern': (730, 378, 990, 572), 'forge': (1440, 378, 1735, 572),
         'treasury': (650, 575, 950, 778), 'barracks': (960, 440, 1430, 778), 'market': (1720, 575, 2030, 778)}
for land in sorted(TOWN.iterdir()):
    im = Image.open(land / 'base.jpg').convert('RGBA').resize((2048, 960), Image.LANCZOS)
    for name, slot in sorted(SLOTS.items(), key=lambda s: s[1][3]):
        layer = next((p for p in (land / f'{name}1.webp', land / f'{name}.webp') if p.exists()), None)
        if not layer:
            continue
        x0, y0, x1, y1 = (round(v) for v in LAYOUT.get(land.name, {}).get(name, slot))
        im.alpha_composite(Image.open(layer).convert('RGBA').resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))
    im.crop((380, 20, 1480, 400)).convert('RGB').resize((660, 228), Image.LANCZOS).save(f'public/assets/osady/kafel_{land.name}.webp', quality=80, method=6)
