"""The three guardians of the crystals (cyclops, hydra, griffin): card art and square portraits from the paintings in docs/grafika/portrety.
The pictures of the printed board edition are the older ones, in public/assets/cards/art_board (UnitCard.tsx, BOARD_ART).
Usage: python3 scripts/assets/straznicy.py, then python3 scripts/assets/card_crops.py"""
from PIL import Image

SRC = 'docs/grafika/portrety/straznik_{}_2026-12-27.jpg'
CARDS = 'public/assets/cards'
# unit id: (name of the source file, left edge of the square portrait in the 1536x1056 painting)
GUARDIANS = {'cyclops': ('cyklop', 300), 'hydra': ('hydra', 250), 'griffin': ('gryf', 150)}

for unit, (name, left) in GUARDIANS.items():
    art = Image.open(SRC.format(name)).convert('RGB')
    art.resize((640, 440), Image.LANCZOS).save(f'{CARDS}/art/{unit}.jpg', quality=88, optimize=True)
    art.crop((left, 0, left + art.height, art.height)).resize((256, 256), Image.LANCZOS).save(f'{CARDS}/portraits/{unit}.jpg', quality=88, optimize=True)
    print(unit)
