"""The standing units move (the author, 31.12.2026): one loop `zyje` for each, from the stance back to the stance, made by Wan 2.2 like the other clips
(docs/grafika/POTOK_ANIMACJI.md, "Stojące jednostki"). The game plays it while the unit stands (SpriteLayer.tsx, `living`).

  ~/lokalne-wideo/venv/bin/python scripts/animacje/stojace.py start [id ...]     orders for the units named, else for all that have no loop; then lokalne.py queue makes them
  ... stojace.py check [id ...]    the numbers of every finished clip (drift of the feet, change of the size, how much moves) and contact sheets .tmp/stojace/<n>.jpg
  ... stojace.py pack [id ...]     into the game; the clips the check calls bad are left out unless named"""
import argparse
import json
import re
import shutil

import numpy as np
from PIL import Image, ImageDraw

import lokalne as L

OUT = L.ROOT / '.tmp/stojace'
LENGTH, KEEP, LOOP_MS = 33, 12, 3200        # frames of the clip, frames kept in the sheet (the game fades one into the next), time of one round
KEEP_AIR, AIR_MS = 20, 3000                 # wings beating in the air need more frames
HOVER = {'rarog', 'braveDuck', 'firefly', 'rootButterfly', 'dustMoth', 'frostImp', 'frostSprite', 'dragonfly'}     # stand in the air, beating their wings
FLOAT = {'willOWisp', 'lanternWraith', 'penitentShade', 'auroraSpirit', 'djinnVizier'}                             # ghosts and spirits
MACHINE = {'brassSpider', 'bronzeMole', 'bronzeSentinel', 'clanColossus', 'stoneGolem', 'hauntedArmor', 'ushabti'}  # nothing in them breathes
BEAST = set('''goldDragon pegasus unicornKing caveSpider shadowBat blackDragon hedgehog boar hellhound salamander basilisk bies lavaSnail lightEater hydra griffin moonWolf duskManticore ancientBear burrower
 skyEagle pincer dawnPhoenix silverFox dawnOwl whiteStag gargoyle shadowWyvern greatAurochs windAntelope thunderRam aurochsScout eagleHunter youngAurochs kulan forestBison steppeLamignat warRhino muskOx arkar
 drumElephant bullMoose indrik shellTurtle inkOctopus albatross leviathan seaSerpent sefiran armoredBear ramGoat towerMonitor boneDragon snowLynx glacierYak frostMammoth sphinxWarden pharaohMongoose sandScorpion
 cobra lamassu oasisCrocodile roc sandWyrm bastia goliathBeetle rootCaterpillar bombardier centipede armoredSnail emperorCicada tentacle kraken centaur camelPrince steppeArcher headlessKnight scorpionQueen'''.split())
NONE = {'dwarfCannon'}                      # stands still for good
CALM = ('The character stands calmly in the same place and breathes slowly: the chest rises and falls once or twice, the head moves a little, hair, fur, feathers and cloth sway gently in a light breeze. '
        'The feet stay on the same spot, the hands and the weapon stay where they are. Very small, slow, smooth movements, no steps, no attack, no turning. At the end it is exactly in the first pose again. The figure is alone, nothing else appears.')
ALIVE = ('The creature stands in the same place, alive: it breathes, slowly lowers its head a little and lifts it again, the tail, the ears, the fur or the feelers sway, the body rises and sinks. '
         'The feet stay on the same spots. Slow, smooth movements, no steps, no attack, no turning, it always faces right. At the end it is exactly in the first pose again. The figure is alone, nothing else appears.')
AIR = ('The creature hovers in the same place in the air and beats its wings slowly and evenly, up and down, the tail and the feathers sway. It always faces right and does not fly away. '
       'At the end it is exactly in the first pose again. The figure is alone, nothing else appears.')
WHO = {'goldDragon': 'A golden dragon', 'pegasus': 'A white winged horse', 'elfDruid': 'An elf druid with a staff', 'nymph': 'A forest nymph', 'caveSpider': 'A giant cave spider', 'moonWolf': 'A silver wolf',
       'kraken': 'A kraken with tentacles', 'dawnHuntress': 'An elf huntress with a bow', 'dawnPhoenix': 'A golden phoenix', 'dryadArcher': 'A dryad archer', 'satyrPiper': 'A satyr with pipes',
       'steppeArcher': 'A steppe archer', 'steppeLamignat': 'A bearded vulture', 'pearlPriestess': 'A sea priestess', 'leviathan': 'A sea serpent', 'sirenSinger': 'A siren', 'tritonGuard': 'A merman guard with a shield',
       'armoredBear': 'A bear in armour', 'bronzeSentinel': 'A bronze mechanical sentinel', 'skarbnik': 'A ghostly old miner with a lantern', 'clanColossus': 'A huge iron and stone golem', 'foxCaptain': 'A fox captain with a rapier',
       'otterScout': 'An otter scout', 'raccoonDogSpy': 'A raccoon dog spy', 'bellKeeper': 'An old undead bell keeper', 'vampire': 'A vampire lord', 'wardCaptain': 'A skeleton captain in armour', 'blizzardWitch': 'A winter witch',
       'dziadMroz': 'An old man of the frost with a staff', 'ermineHuntress': 'An ermine huntress', 'frostWitch': 'A frost witch', 'sandWyrm': 'A giant sand worm', 'rootCaterpillar': 'A big caterpillar', 'fireflyArcher': 'A firefly archer'}
DRIFT = ('The spirit floats calmly in the same place: its pale robe, hair and mist flow and ripple slowly, it rises and sinks a tiny bit. It always faces right. Very slow, smooth movement, no attack, no turning. '
         'At the end it is exactly in the first pose again. The figure is alone, nothing else appears.')
WORKS = ('The figure stands heavily in the same place. Its body sinks and rises a little, as if something were working inside, the head turns slightly and comes back, small parts shift. '
         'The feet stay on the same spot. Very small, slow, smooth movements, no steps, no attack, no turning. At the end it is exactly in the first pose again. The figure is alone, nothing else appears.')
OWN = {}                                    # words for a unit whose first clip was bad: {'id': 'text'}
if (OUT / 'slowa.json').exists():
    OWN = json.loads((OUT / 'slowa.json').read_text())


def units():
    text = (L.ROOT / 'src/ui/sprites.ts').read_text()
    return dict(re.findall(r"^  (\w+): \{ dir: '([^']+)'", text, re.M))


def who(uid):
    """The words that described the unit in its earlier clips."""
    found = sorted((p for p in L.WORK.glob(f'{uid}*/opis.json') if p.parent.name.split('_')[0] == uid and not p.parent.name.endswith('_zyje')), key=lambda p: -p.stat().st_mtime)
    for p in found:
        w = json.loads(p.read_text()).get('who')
        if w:
            return w
    return WHO.get(uid, 'A fantasy creature')


def start(ids, seed):
    for uid in ids:
        v = L.WORK / f'{uid}_zyje'
        L.frame(argparse.Namespace(id=v.name, h=.5, x=.5, bg=None))
        for e in ('zamach', 'cios'):
            shutil.copy(v / 'kadr.png', v / f'{e}.png')
        text = OWN.get(uid) or (AIR if uid in HOVER else DRIFT if uid in FLOAT else WORKS if uid in MACHINE else ALIVE if uid in BEAST else CALM)
        (v / 'opis.json').write_text(json.dumps({'who': who(uid), 'A': '', 'B': '', 'C': text, 'seeds': {'A': [], 'B': [], 'C': [seed]}, 'length': {'C': LENGTH}}, indent=1))


def last_seed(v):
    s = sorted((v / 'C').glob('s*'), key=lambda p: p.stat().st_mtime)
    return s[-1].name[1:] if s else None


def frames(uid):
    w, u, d, ref = L.load(f'{uid}_zyje')
    seed = last_seed(w)
    return (w, u, d, L.clip(w, u, ref, 'C', seed), seed) if seed else None


def measure(fr):
    """The feet (centre and lowest point of the bottom eighth), the height and the area against the first frame, in shares of the figure's longer side; the part of the picture that moves."""
    a = [np.asarray(f)[..., 3] > 110 for f in fr]
    def legs(m):
        ys, xs = np.nonzero(m)
        low = np.percentile(ys, 99.7)
        h = low - np.percentile(ys, .3)
        k = ys > low - h / 8
        return xs[k].mean(), low, h, m.sum()
    z = np.array([legs(m) for m in a])
    h = max(z[0, 2], np.ptp(np.nonzero(a[0].any(0))[0]))
    sm = [L.small(f) for f in fr]
    move = max(np.abs(s - sm[0]).mean() for s in sm)
    return {'nogi': float(np.abs(z[:, 0] - z[0, 0]).max() / h), 'ziemia': float(np.abs(z[:, 1] - z[0, 1]).max() / h), 'wzrost': float(np.abs(z[:, 2] - z[0, 2]).max() / h),
            'pole': float(np.abs(z[:, 3] / z[0, 3] - 1).max()), 'ruch': float(move), 'petla': float(np.abs(sm[-1] - sm[0]).mean())}


def bad(uid, m):
    if uid in HOVER | FLOAT:
        return [k for k, v in {'petla': 2.5}.items() if m[k] > v]
    return [k for k, v in {'nogi': .05, 'ziemia': .02, 'wzrost': .08, 'pole': .12, 'petla': 1.6}.items() if m[k] > v] + (['stoi'] if m['ruch'] < .35 else [])


def check(ids):
    OUT.mkdir(parents=True, exist_ok=True)
    rows, res = [], {}
    for uid in ids:
        got = frames(uid)
        if not got:
            continue
        fr = got[3]
        m = measure(fr)
        res[uid] = {**{k: round(v, 3) for k, v in m.items()}, 'zle': bad(uid, m), 'ziarno': got[4]}
        r = Image.new('RGB', (9 * 170, 170), (70, 90, 60))
        for i in range(9):
            t = fr[round(i * (len(fr) - 1) / 8)].resize((170, 170))
            r.paste(t, (i * 170, 0), t)
        ImageDraw.Draw(r).text((3, 3), f'{uid} {" ".join(res[uid]["zle"])}', fill='yellow')
        rows.append(r)
        print(uid, res[uid], flush=True)
    for n in range(0, len(rows), 10):
        c = Image.new('RGB', (9 * 170, 170 * len(rows[n:n + 10])))
        for i, r in enumerate(rows[n:n + 10]):
            c.paste(r, (0, i * 170))
        c.save(OUT / f'{n // 10}.jpg', quality=84)
    (OUT / 'miary.json').write_text(json.dumps(res, indent=1))


def pack(ids, named):
    for uid in ids:
        got = frames(uid)
        if not got:
            continue
        w, u, d, fr, _ = got
        b = bad(uid, measure(fr))
        if b and not named:
            print('POMINIĘTA', uid, b)
            continue
        keep, ms = (KEEP_AIR, AIR_MS) if uid in HOVER else (KEEP, LOOP_MS)
        seq = [fr[round(i * (len(fr) - 1) / keep)] for i in range(keep)]
        L.put_in_game(argparse.Namespace(id=uid, clip='zyje', alone=False, body=False), w, u, d, seq, [ms / keep] * keep, 0, last=None)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('what', choices=('start', 'check', 'pack'))
    p.add_argument('ids', nargs='*')
    p.add_argument('--seed', type=int, default=1)
    o = p.parse_args()
    every = units()
    left = o.ids or [i for i in every if i not in NONE and 'zyje' not in json.loads((L.folder(i) / 'anim.json').read_text())['clips']]
    if o.what == 'start':
        left = [i for i in left if o.ids or not (L.WORK / f'{i}_zyje').exists()]
        start(left, o.seed)
    elif o.what == 'check':
        check(left)
    else:
        pack(left, bool(o.ids))
