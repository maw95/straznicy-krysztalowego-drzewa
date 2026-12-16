"""Settlement screens of the Barrow Kingdom, Court of Everfrost, Desert Empire and Forest Swarm (16.12.2026) from the generated
pictures in .tmp/zrodla/<faction>_settlement (Scenario, GPT Image 2.5 Flare, medium, 3 CU each): same steps as free_settlement.py.
Usage: python3 scripts/assets/faction_settlement.py <faction>
       && python3 scripts/assets/settlement_walls_widen.py <faction>
       && python3 scripts/assets/settlement_ground_blend.py <faction> && ... <faction> dwelling_<unit>.webp ..."""
import sys
from PIL import Image, ImageFilter

ORIG = '.tmp/zrodla/osady_oryginaly'
H = 380
GENERAL = ['barracks1', 'barracks2', 'council1', 'forge1', 'forge2', 'hospital1', 'hospital2', 'magic1', 'magic2', 'market1', 'market2',
           'spark1', 'tavern1', 'treasury', 'treasury2', 'plot']
UNIQUE = {'undead': ['barrow1', 'ossuary1', 'bellTower1'], 'frost': ['frostPalace1', 'crystalGrotto1', 'blizzardTower1'],
          'sands': ['mirageHall1', 'caravanRoad1', 'sandGate1'], 'swarm': ['myceliumHeart1', 'mushroomGarden1', 'tunnels1']}
DWELLINGS = {
    'undead': ['skeletonArcher', 'scarecrow', 'hauntedArmor', 'vampire', 'viy', 'strzyga', 'lich', 'kostucha', 'boneDragon'],
    'frost': ['blizzardWitch', 'glacierYak', 'iceSentinel', 'frostSprite', 'youngGiant', 'dziadMroz', 'elderGiant', 'auroraSpirit', 'frostMammoth'],
    'sands': ['bedouinNomad', 'sandScorpion', 'cobra', 'mirageDancer', 'ushabti', 'lamassu', 'oasisCrocodile', 'roc', 'sandWyrm'],
    'swarm': ['rootCaterpillar', 'dustMoth', 'mushroomGuard', 'bombardier', 'dragonfly', 'mycoMother', 'centipede', 'armoredSnail', 'emperorCicada'],
}
NAMES = {f: ['land', *GENERAL, *UNIQUE[f], 'walls1', 'walls2', *[f'dw_{u}' for u in DWELLINGS[f]]] for f in UNIQUE}


def cut(im: Image.Image) -> Image.Image:
    a = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).filter(ImageFilter.MinFilter(3))
    bb = a.getbbox()
    im = im.crop((max(0, bb[0] - 3), max(0, bb[1] - 3), min(im.width, bb[2] + 3), min(im.height, bb[3] + 3)))
    return im.resize((max(1, round(im.width * H / im.height)), H), Image.LANCZOS)


if __name__ == '__main__':
    f = sys.argv[1]
    src = f'.tmp/zrodla/{f}_settlement'
    Image.open(f'{src}/land.png').convert('RGB').resize((1280, 600), Image.LANCZOS).save(f'public/assets/osady/land_{f}.jpg', quality=86)
    for b in [*GENERAL, *UNIQUE[f]]:
        cut(Image.open(f'{src}/{b}.png').convert('RGBA')).save(f'{ORIG}/{f}_{b}.webp', quality=85, method=6)
    for u in DWELLINGS[f]:
        cut(Image.open(f'{src}/dw_{u}.png').convert('RGBA')).save(f'{ORIG}/dwelling_{u}.webp', quality=85, method=6)
    for lvl in '12':
        Image.open(f'{src}/walls{lvl}.png').convert('RGBA').save(f'.tmp/zrodla/mury/{f}_walls{lvl}.png')
    print('done')
