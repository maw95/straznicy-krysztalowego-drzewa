"""Training pairs for a pose LoRA (FLUX.2 klein 4B). The caption names the pose, never the character, so the model has to take
the character from the reference. Every pair is cut tightly around the figure: a face must cover more than a few model tokens.
  glowne   stance -> wind-up, stance -> blow (the accepted attack poses)     dodatkowe   blow <-> wind-up, blow -> stance
  klipy    frames of the older attack clips, 960 px                          male        the same from 640x360 clips (train at 512)
  test     stances of the four units that are left out, framed by one rule: swing 720 px, thrust 830 px

  ~/lokalne-wideo/venv/bin/python scripts/animacje/lora_pary.py   -> .tmp/lora-pozy3/<set>/{cel,wzorzec}, test/, arkusz_<set>.jpg"""
import shutil
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
POSES = ROOT / '.tmp/lokalne-wideo'
CLIPS = ROOT / '.tmp/zrodla'
OUT = ROOT / '.tmp/lora-pozy3'
BG = np.array((70, 95, 150))
SIZE = 1024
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


STAND = 'stands upright and calm at rest, the weapon held low'
BEAST = 'stands calm at rest'
NO_WEAPON = {'albatross', 'reefGolem', 'stoneGolem', 'ratman', 'werewolfLord', 'bogCrawler', 'doomBehemoth', 'boar', 'muskOx', 'youngAurochs',
             'dustMoth', 'rootButterfly', 'hedgehog', 'shellTurtle', 'brassSpider', 'crabShield', 'lobsterKnight', 'pincer'}
THROWN = {'cyclops', 'marmotPetard', 'polecatPoisoner'}  # the missile is gone after the throw: such a picture cannot be a reference
THRUST = 'lunges forward and thrusts the {} straight to the right with a stretched arm'
BACK = 'raises the {} high and back behind the head with both hands'

# (clip, frame of the pose, caption); frame 0 is the stance
FRAMES = [
    ('ermine/atak', 14, THRUST.format('rapier')), ('wildcatBajka/atak', 16, THRUST.format('sword')),
    ('courtPage/atak', 14, 'steps forward and thrusts the spear to the right with a stretched arm'),
    ('weaselKnife/atak', 7, 'raises the dagger high behind the head with one arm'), ('weaselKnife/atak', 16, THRUST.format('dagger')),
    ('raccoonDogSpy/atak', 14, 'dives forward low and stabs the knife straight to the right'),
    ('ushabti/atak', 29, 'holds the curved sword straight out to the right, arm stretched'),
    ('martenSlasher/atak', 14, BACK.format('axe')), ('beaverEngineer/atak', 17, DOWN1.format('axe')),
    ('frostJarl/atak', 8, 'swings the axe straight out to the right with both hands, arms stretched'),
    ('kostucha/atak', 29, 'bends forward and sweeps the scythe low to the right with both hands'),
    ('ermine/r2312/atak', 43, THRUST.format('rapier')), ('otterScout/r2312/omni_atak', 43, THRUST.format('dagger')),
    ('jackalGuard/r2312/atak', 29, 'pulls the spear back above the shoulder, shield in front'),
    ('jackalGuard/r2312/atak', 43, THRUST.format('spear')), ('iceKnight/r2312/atak', 43, THRUST.format('spear')),
    ('skeletonSpear/r2312/atak_omni', 34, 'holds the halberd level at the hip with both hands, pulled back, blade pointing right'),
    ('barrowKing/r2312/atak_czyste', 48, THRUST.format('sword')),
    ('martenSlasher/r2312/omni_atak', 45, DOWN.format('axe')),
    ('frostJarl/r2312/atak', 45, DOWN.format('axe')), ('kostucha/r2312/atak_czyste', 43, 'leans forward and sweeps the scythe low to the right with both hands'),
    ('ushabti/r2312/atak', 19, 'raises the curved sword high behind the head with one arm'),
    ('ushabti/r2312/atak', 43, 'lunges and swings the curved sword straight to the right, arm stretched'),
]


def frames(clip, numbers):
    """Frames of a blue-screen clip, the background exchanged for the one of the painted poses."""
    path = CLIPS / f'{clip}.mp4'
    probe = ['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path]
    w, h = map(int, subprocess.check_output(probe, text=True).strip().split(',')[:2])
    raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    for a in np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)[list(numbers)].astype(float):
        bg = np.median(a[:8].reshape(-1, 3), 0)
        k = np.clip((a[..., 2] - a[..., :2].max(2)) / (bg[2] - bg[:2].max()), 0, 1)
        k = np.where(k > .93, 1, k)[..., None]
        yield Image.fromarray(np.where(k == 1, BG, np.clip(a + k * (BG - bg), 0, 255)).astype(np.uint8))


def box(images):
    """The rectangle that holds the figure in every picture."""
    b = []
    for im in images:
        a = np.asarray(im).astype(int)
        ys, xs = np.where(np.abs(a - a[2, 2]).sum(2) > 45)
        b.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b = np.array(b)
    return b[:, 0].min(), b[:, 1].min(), b[:, 2].max(), b[:, 3].max()


def cut(images, side=0):
    """The same tight square from every picture, padded with the background where it leaves the frame."""
    x0, y0, x1, y1 = box(images)
    side = side or round(max(x1 - x0, y1 - y0) * 1.08)
    left, top = round((x0 + x1 - side) / 2), round(y1 + side * .04 - side)
    for im in images:
        out = Image.new('RGB', (side, side), im.getpixel((2, 2)))
        out.paste(im, (-left, -top))
        yield out


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    count = {}

    def add(group, name, ref, target, text, size=SIZE):
        for d, im in (('cel', target), ('wzorzec', ref)):
            (OUT / group / d).mkdir(parents=True, exist_ok=True)
            im.resize((size, size), Image.LANCZOS).save(OUT / group / d / f'{name}.png')
        (OUT / group / 'cel' / f'{name}.txt').write_text(TEXT.format(text) + '\n')
        count.setdefault(group, []).append(name)

    for unit, texts in UNITS.items():
        stance, up, down = cut([Image.open(POSES / unit / f'{f}.png').convert('RGB') for f in ('kadr', 'zamach', 'cios')])
        if texts[0]:
            add('glowne', f'{unit}_zamach', stance, up, texts[0])
        add('glowne', f'{unit}_cios', stance, down, texts[1])
        if texts[0]:
            add('dodatkowe', f'{unit}_zamach_cios', up, down, texts[1])
            if unit not in THROWN:
                add('dodatkowe', f'{unit}_cios_zamach', down, up, texts[0])
        if unit not in THROWN and unit != 'cyclops_wrecz':
            add('dodatkowe', f'{unit}_cios_postawa', down, stance, BEAST if unit in NO_WEAPON else STAND)
    for clip, n, text in FRAMES:
        small = '/r2312/' in clip
        ref, target = cut(list(frames(clip, (0, n))))
        add('male' if small else 'klipy', f"{clip.split('/')[0]}_{n}", ref, target, text, 512 if small else SIZE)
    (OUT / 'test').mkdir()
    for unit, side in (('caveTroll', 720), ('hammerGuard', 720), ('tritonKing', 830), ('catFencer', 830)):
        im = Image.open(POSES / unit / 'kadr.png').convert('RGB')
        x0, _, x1, y1 = box([im])
        # room for the weapon: the figure stands left of the middle, further left for a thrust
        left, top = round((x0 + x1) / 2 - side * (.42 if side < 800 else .33)), round(y1 + side * .04 - side)
        out = Image.new('RGB', (side, side), im.getpixel((2, 2)))
        out.paste(im, (-left, -top))
        out.resize((SIZE, SIZE), Image.LANCZOS).save(OUT / 'test' / f'{unit}.png')
    for group, names in count.items():
        sheet = Image.new('RGB', (8 * 250, -(-len(names) // 8) * 126), 'white')
        for i, name in enumerate(names):
            for k, d in enumerate(('wzorzec', 'cel')):
                sheet.paste(Image.open(OUT / group / d / f'{name}.png').resize((123, 123)), (i % 8 * 250 + k * 123, i // 8 * 126))
        sheet.save(OUT / f'arkusz_{group}.jpg', quality=88)
        print(group, len(names))


main()
