"""Training sets for the second round of local LoRAs (FLUX.2 klein 4B): portraits (card art) and icons.
Captions are in lora_opisy_kart.txt and lora_opisy_ikon.txt and say what is in the picture, not how it is painted.
The test pictures of lora_szkice.py are never in the sets.

  ~/lokalne-wideo/venv/bin/python scripts/animacje/lora_zestaw2.py    -> .tmp/lora-zestaw2/{portrety,portrety_duze,ikony,ikony_duze}"""
import glob
import re
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / '.tmp/lora-zestaw2'
HERE = Path(__file__).parent
WORD = 'gleamroot style'
PLACES = {
    'steppe': 'a golden steppe with standing stones at sunset', 'mountains': 'grey mountains with a stone bridge and dwarven statues',
    'undergrowth': 'a dark undergrowth with glowing mushrooms', 'camp': 'an autumn forest camp by an old watermill',
    'barrows': 'misty burial mounds with bare birches at dusk', 'desert': 'desert dunes and rocks in warm light',
    'tunnel': 'a dark tunnel of roots', 'lava': 'black rocks and lava under a red sky', 'shore': 'a sea shore at low tide with corals and an old pier',
    'snowpeaks': 'snowy mountains'}
RIMS = {
    'iron': 'a round medallion icon with a plain dark bronze ring rim, inside the ring on dark slate:',
    'silver': 'a round medallion icon with an ornate silver ring rim with blue gems, inside the ring on a glowing blue background:',
    'purple': 'a round medallion icon with an ornate gold ring rim with purple gems, inside the ring on a glowing purple background:',
    'gold': 'a round medallion icon with an ornate gold ring rim, inside the ring:',
    'none': 'a round glowing icon without a ring:'}
# Cards that also exist as large files: docs/grafika/portrety
LARGE = {'elfDruid': 'przymierze_elf_druid_2026-12-27.jpg', 'unicornKing': 'przymierze_krol_jednorozcow_2026-12-27.jpg', 'nymph': 'przymierze_nimfa_2026-12-27.jpg',
         'pegasus': 'przymierze_pegaz_2026-12-27.jpg', 'ancientBear': 'przymierze_prastary_niedzwiedz_2026-12-27.jpg', 'goldDragon': 'przymierze_zloty_smok_2026-12-27.jpg',
         'cyclops': 'straznik_cyklop_2026-12-27.jpg', 'griffin': 'straznik_gryf_2026-12-27.jpg'}
TEST = {'frostWitch', 'foxCaptain', 'minotaurChief', 'galeSandals', 'stoneskin', 'gust', 'vigor'}


def lines(name):
    for line in (HERE / name).read_text().splitlines():
        if line and line[0] != '#':
            yield line.split(': ', 1)


def save(im, folder, name, text):
    (OUT / folder).mkdir(parents=True, exist_ok=True)
    im.save(OUT / folder / f'{name}.png')
    (OUT / folder / f'{name}.txt').write_text(f'{WORD}, {text}\n')


def on_black(path, side):
    im = Image.open(path).convert('RGBA')
    im = im.crop(im.getchannel('A').getbbox())
    # As wide as in the test pictures' prompt: the medal fills most of the square.
    k = side * .94 / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = Image.new('RGB', (side, side), 'black')
    out.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    return out


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    for name, text in lines('lora_opisy_kart.txt'):
        assert name not in TEST, name
        text = re.sub(r'\{(\w+)\}', lambda m: PLACES[m[1]], text)
        save(Image.open(ROOT / f'public/assets/cards/art/{name}.jpg').convert('RGB'), 'portrety', name, text)
        if name in LARGE:
            save(Image.open(ROOT / 'docs/grafika/portrety' / LARGE[name]).convert('RGB'), 'portrety_duze', name, text)
    for name, rest in lines('lora_opisy_ikon.txt'):
        rim, text = rest.split(': ', 1)
        assert name.split('/')[-1] not in TEST, name
        text = f'{RIMS[rim]} {text}, plain black background'
        if rim == 'none':
            hits = glob.glob(str(ROOT / f'.tmp/zrodla/icons_1612/{name}.*')) + glob.glob(str(ROOT / f'.tmp/zrodla/ikony_2812/ciecie/{name}.*'))
            assert len(hits) == 1, (name, hits)
            large = Image.open(hits[0]).width >= 1000
            save(on_black(hits[0], 768 if large else 512), 'ikony_duze' if large else 'ikony', name, text)
        else:
            save(on_black(ROOT / f'public/assets/ikony/{name}.webp', 512), 'ikony', name.replace('/', '_'), text)
    for d in sorted(OUT.iterdir()):
        print(d.name, len(list(d.glob('*.png'))))


main()
