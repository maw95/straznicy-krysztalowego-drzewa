"""The three main heroes and the three first helpers of the Dawn Covenant (repainted on 27.12 in the style of the Centaur and the White Stag):
card art and square portraits from the paintings in docs/grafika/portrety.
The pictures of the printed board edition are the older ones, in public/assets/cards/art_board (UnitCard.tsx, BOARD_ART).
Usage: python3 scripts/assets/przymierze_poziom1.py, then python3 scripts/assets/card_crops.py"""
from PIL import Image, ImageEnhance

SRC = 'docs/grafika/portrety/przymierze_{}_2026-12-27.jpg'
CARDS = 'public/assets/cards'
# unit id: (name of the source file, left, top and side of the square portrait in the 1536x1056 painting)
UNITS = {
    'goldDragon': ('zloty_smok', 430, 40, 720),
    'unicornKing': ('krol_jednorozcow', 420, 10, 740),
    'ancientBear': ('prastary_niedzwiedz', 420, 30, 760),
    'elfDruid': ('elf_druid', 560, 20, 660),
    'nymph': ('nimfa', 480, 20, 640),
    'pegasus': ('pegaz', 360, 10, 780),
}

for unit, (name, left, top, side) in UNITS.items():
    art = Image.open(SRC.format(name)).convert('RGB')
    # The paintings are a little darker and cooler than the rest of the faction (commanders, White Stag): warmer, brighter, a bit more colour.
    art = Image.merge('RGB', [c.point(lambda v, m=m: min(255, int(v * m))) for c, m in zip(art.split(), (1.06, 1.02, 0.88))])
    art = ImageEnhance.Color(ImageEnhance.Brightness(art).enhance(1.13)).enhance(1.08)
    art.resize((640, 440), Image.LANCZOS).save(f'{CARDS}/art/{unit}.jpg', quality=88, optimize=True)
    art.crop((left, top, left + side, top + side)).resize((256, 256), Image.LANCZOS).save(f'{CARDS}/portraits/{unit}.jpg', quality=88, optimize=True)
    print(unit)
