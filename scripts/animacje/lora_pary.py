"""Training pairs "stance -> wind-up" and "stance -> blow" for a pose LoRA (FLUX.2 klein 4B), from the accepted attack poses.
The caption is an instruction: it names the pose, never the character, so the model has to take the character from the reference.

  ~/lokalne-wideo/venv/bin/python scripts/animacje/lora_pary.py   -> .tmp/lora-pozy/{cel,wzorzec}/*.png, cel/*.txt, arkusz.jpg"""
import shutil
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
POSES = ROOT / '.tmp/lokalne-wideo'
OUT = ROOT / '.tmp/lora-pozy'
CROP = (100, 200, 924, 1024)  # the same crop as in lora_edycja.py; wider poses take the whole frame
SIZE = 768
TEXT = ('gleamroot style, the same character, same clothes, same colours and same weapon, now {}, '
        'full body, side view facing right, plain blue background')

UP = 'raises the {} high above and behind the head with both hands, leaning back'
DOWN = 'bends forward and smashes the {} down to the ground in front, to the right'
UP1 = 'raises the {} high above and behind the head with one arm, leaning back'
DOWN1 = 'lunges forward and swings the {} low in front, to the right, with one arm'
CAST = 'raises the staff high overhead with one hand, the other hand open in front of the chest', \
       'lunges forward and thrusts the staff forward to the right to cast a spell'
CLAW = 'leans back and raises the big claw high and back', 'lunges forward and strikes with the big claw straight to the right, arm stretched'
FIST = 'leans back and raises one fist high behind the head', 'lunges forward and punches straight to the right, arm stretched'
HAND = 'raises one clawed hand high above the head', 'lunges forward and slashes to the right with the clawed hand, arm stretched'
OX = 'lowers the head to the ground, all hooves on the ground', 'tosses the head and horns up to the right, all hooves on the ground'
WINGS = 'hovers with both wings raised high, body tilted back', 'dives forward to the right, head down, wings swept back'
ARMS = 'raises both arms high above the head, leaning back', 'bends far forward and smashes both arms down in front, to the right'


def both(what):
    return UP.format(what), DOWN.format(what)


def single(what):
    return UP1.format(what), DOWN1.format(what)


# Left out for the test: caveTroll, hammerGuard, tritonKing, catFencer.
UNITS = {
    'albatross': ('raises both wings high and wide, neck drawn back', 'dives forward to the right with a stretched neck and open beak, wings swept back'),
    'badgerSapper': both('pickaxe'), 'oldMiner': both('pickaxe'), 'hordeWarlord': both('axe'), 'minotaurChief': both('axe'),
    'ironFistOgre': both('club'), 'youngGiant': both('club'), 'clanWarrior': both('two axes'),
    'battleSmith': single('hammer'), 'ironThane': single('axe'), 'shieldDwarf': single('axe'),
    'wolverine': ('raises the axe straight up high above the head with one arm', DOWN1.format('axe')),
    'dawnKnight': ('raises the sword high above the head with one arm, shield in front', 'lunges forward and cuts down with the sword to the right'),
    'braveDuck': ('leans back in the air and raises the sword high behind the head', 'thrusts the sword straight to the right in flight, arm stretched'),
    'iceSentinel': ('stretches the sword far back behind the body at shoulder height, shield in front', 'lunges and points the sword straight to the right at shoulder height, arm stretched'),
    'sharkman': ('stretches the sword far back behind the body at shoulder height', 'lunges and points the sword straight to the right at shoulder height, arm stretched'),
    'frogLeaper': ('crouches and pulls the spear back with both hands, spear level and pointing right', 'lunges and thrusts the spear straight to the right with a stretched arm'),
    'walrusCaptain': ('holds the hooked staff level with both hands, pulled back, hook pointing right', 'lunges and thrusts the hooked staff straight to the right with stretched arms'),
    'goblinShaman': CAST, 'hordeShadow': CAST, 'planetnik': CAST, 'ravenSeer': CAST, 'seaWitch': CAST,
    'crabShield': CLAW, 'lobsterKnight': CLAW, 'pincer': ('raises the giant pincer high and wide open', 'thrusts the giant pincer straight to the right, snapped shut'),
    'reefGolem': FIST, 'stoneGolem': FIST, 'ratman': HAND, 'werewolfLord': HAND, 'bogCrawler': ARMS, 'doomBehemoth': ARMS,
    'boar': ('lowers the head to the ground, all hooves on the ground', 'jerks the head and tusks up to the right, mouth open, all hooves on the ground'),
    'muskOx': OX, 'youngAurochs': OX, 'dustMoth': WINGS, 'rootButterfly': WINGS,
    'hedgehog': ('crouches low and tucks the head in', 'stretches the head forward to the right and bites, spines bristling'),
    'shellTurtle': ('pulls the head back into the shell', 'stretches the neck long and straight to the right and bites with an open mouth'),
    'brassSpider': ('crouches on bent legs with the cannon raised to the right', 'is thrown back and up by the recoil, front legs lifted, cannon pointing right'),
    'cyclops': ('lifts the boulder with both hands high above the head, leaning back', 'has just thrown the boulder, leaning forward, both arms stretched to the right with empty open hands, no boulder'),
    'cyclops_wrecz': (None, 'bends forward and slams the boulder down in front, to the right, both hands on it'),
    'marmotPetard': ('lifts the powder keg with both hands high above the head', 'has just thrown the keg, leaning forward, both arms stretched to the right with empty open hands, no keg'),
    'polecatPoisoner': ('lifts the yellow flask high above the head with one hand', 'has just thrown the flask, lunging, one arm stretched to the right with an empty open hand, no flask in it'),
    'goblinSlinger': ('swings the sling with the stone up behind the head, the other arm pointing right', 'whips the sling forward to the right with a stretched arm'),
}


def fits(images):
    """Does every pose fit into the crop?"""
    for im in images:
        a = np.asarray(im).astype(int)
        ys, xs = np.where(np.abs(a - a[2, 2]).sum(2) > 45)
        if xs.min() < CROP[0] or ys.min() < CROP[1] or xs.max() >= CROP[2] or ys.max() >= CROP[3]:
            return False
    return True


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    for d in ('cel', 'wzorzec'):
        (OUT / d).mkdir(parents=True)
    pairs, whole = [], []
    for unit, texts in UNITS.items():
        stance, *poses = [Image.open(POSES / unit / f'{f}.png').convert('RGB') for f in ('kadr', 'zamach', 'cios')]
        crop = CROP if fits([stance, *poses]) else None
        if not crop:
            whole.append(unit)
        cut = lambda im: im.crop(crop).resize((SIZE, SIZE), Image.LANCZOS)
        for name, im, text in zip(('zamach', 'cios'), poses, texts):
            if not text:
                continue
            cut(im).save(OUT / 'cel' / f'{unit}_{name}.png')
            cut(stance).save(OUT / 'wzorzec' / f'{unit}_{name}.png')
            (OUT / 'cel' / f'{unit}_{name}.txt').write_text(TEXT.format(text) + '\n')
            pairs.append(f'{unit}_{name}')
    sheet = Image.new('RGB', (8 * 210, -(-len(pairs) // 8) * 106), 'white')
    for i, p in enumerate(pairs):
        for k, d in enumerate(('wzorzec', 'cel')):
            sheet.paste(Image.open(OUT / d / f'{p}.png').resize((103, 103)), (i % 8 * 210 + k * 103, i // 8 * 106))
    sheet.save(OUT / 'arkusz.jpg', quality=88)
    print(len(pairs), 'pairs,', len(UNITS), 'folders; whole frame:', whole)


main()
