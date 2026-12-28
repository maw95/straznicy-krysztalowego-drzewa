"""Training set of the game's style for a local LoRA (FLUX.2 klein 4B): copies the chosen pictures with a caption each.
Captions say what is in the picture and never how it is painted: the style has to go into the LoRA, not into words.

  ~/lokalne-wideo/venv/bin/python scripts/animacje/lora_zestaw.py     -> .tmp/lora-styl/zestaw/*.png + *.txt, arkusz.jpg"""
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / '.tmp/lora-styl'
POSES = ROOT / '.tmp/lokalne-wideo'
CARDS = ROOT / 'docs/grafika/portrety'
SCENES = ROOT / 'public/assets/ui/kampanie'
WORD = 'gleamroot style'
SIDE = 'full body, side view facing right, plain blue background'

# Units: src_z is the wind-up, src_c the blow. Left out for the test: caveTroll, hammerGuard, tritonKing, catFencer.
UNITS = {
    ('dawnKnight', 'z'): 'a knight in gold and green armour with a shield raising a sword overhead',
    ('ironFistOgre', 'c'): 'an ogre in a red loincloth swinging a spiked club low to the ground',
    ('goblinShaman', 'z'): 'a goblin shaman in a ragged red robe holding up a staff with a glowing red tip',
    ('iceSentinel', 'c'): 'a knight in pale ice armour with a shield thrusting a sword forward',
    ('stoneGolem', 'z'): 'a mossy stone golem with a glowing amber core raising its fist',
    ('youngAurochs', 'c'): 'a brown aurochs charging with its horns lowered',
    ('harpy', 'z'): 'a harpy with brown feathers and spread wings rearing up in flight',
    ('lobsterKnight', 'c'): 'an orange lobster warrior striking forward with a large claw',
    ('polecatPoisoner', 'z'): 'a polecat in a green coat holding a flask ready to throw',
    ('shellTurtle', 'c'): 'a turtle with corals on its shell stretching its neck forward to bite',
    ('dustMoth', 'z'): 'a large orange and cream moth with raised wings',
    ('shieldDwarf', 'z'): 'a dwarf with a round shield raising an axe overhead',
}
PORTRAITS = {
    'przymierze_elf_druid': 'an elf druid in a green cloak holding a wooden staff with a green gem, forest and distant white towers',
    'przymierze_krol_jednorozcow': 'a white unicorn with a long golden mane rearing in a forest',
    'przymierze_pegaz': 'a white pegasus flying above misty hills under a cloudy sky',
    'przymierze_prastary_niedzwiedz': 'a huge brown bear overgrown with leaves and vines in a forest',
    'przymierze_zloty_smok': 'a golden dragon with spread wings on a rock, forest and distant castle',
    'straznik_cyklop': 'a bearded giant holding glowing blue crystals in a dark cave with torches',
    'straznik_gryf': 'a griffin with spread wings guarding a nest in the mountains',
    'straznik_hydra_2': 'a hydra with several heads rising from a dark swamp among ruins',
}
PLACES = {
    'korzenie-switu-opening': 'a bear, a unicorn and a golden dragon around a great tree whose golden roots glow under the ground',
    'ostatni-zjazd-epilog-pola': 'an ogre with a basket and a werewolf harvesting wheat at sunset',
    'ostatni-zjazd-epilog-step-': 'a herd of bison and goats crossing a shallow bay',
    'ostatnia-kuznia-closing': 'dwarves in a great forge with streams of molten metal, snowy mountains beyond the gate',
    'piesn-glebin-closing': 'merfolk above and below the water surface with a coral reef',
    'skradzione-serce-opening': 'a frost king on an ice throne and a woman in a white fur cloak in an ice hall',
    'szare-lato-closing': 'an otter, a cat, a badger, a hare and a fox in cloaks reading a letter by candlelight',
    'szept-grzybni-opening': 'a giant red mushroom with an old face, a beetle and a mantis in a glowing underground forest',
    'zagadka-bez-odpowiedzi-opening': 'a black panther lying on the sand of an oasis under a palm tree at sunset',
    'piesn-kamieni-opening': 'goblins and skeletons sitting together in a circle of standing stones at sunset',
}


def one(folder, start):
    hits = sorted(folder.glob(start + '*'))
    if len(hits) != 1:
        raise SystemExit(f'{folder}/{start}*: {len(hits)} files')
    return hits[0]


def main():
    files = [(POSES / u / f'src_{p}.png', f'{u}_{p}', f'{t}, {SIDE}') for (u, p), t in UNITS.items()]
    files += [(one(CARDS, n), n, t) for n, t in PORTRAITS.items()]
    files += [(one(SCENES, n), n.strip('-'), t) for n, t in PLACES.items()]
    dst = OUT / 'zestaw'
    shutil.rmtree(dst, ignore_errors=True)
    dst.mkdir(parents=True)
    sheet = Image.new('RGB', (6 * 250, 5 * 170), 'white')
    for i, (src, name, text) in enumerate(files):
        im = Image.open(src).convert('RGB')
        if src.parent == SCENES:  # the dark strip left for the campaign's text
            im = im.crop((0, 0, im.width, round(im.height * .84)))
        im.save(dst / f'{name}.png')
        (dst / f'{name}.txt').write_text(f'{WORD}, {text}\n')
        im.thumbnail((246, 166))
        sheet.paste(im, (i % 6 * 250, i // 6 * 170))
    sheet.save(OUT / 'arkusz.jpg', quality=88)
    print(len(files), 'pictures ->', dst)


main()
