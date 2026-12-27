"""Card art (640x442) and portraits (256x256) of the Barrow Kingdom, Court of Everfrost, Desert Empire and Forest Swarm
from the generated 1008x704 pictures (16.12.2026).
Source: .tmp/zrodla/<faction>_cards/<id>.png (Scenario, GPT Image 2.5 Flare, medium, 3 CU each).
The portraits approved at gate G3 (except the two redone on 16.12) stay as they are (their card art was generated with the portrait as reference).
Portrait = a square crop given as (centre x, centre y, side) in shares of the picture's width, height and height.
card_crops.py takes these boxes over for src/ui/cardCrops.ts.
Usage: python3 scripts/assets/faction_cards.py [outdir=public/assets/cards] [ids...]"""
import sys
from PIL import Image

KEEP_PORTRAIT = {'frostImp', 'frostMammoth', 'emperorCicada', 'sporeling',
                 'sandWyrm'}
# Pictures taken closer than they were painted: left, top, right, bottom in shares of the picture (27.12.2026, the author: the dragon stood too far away).
CLOSER = {'boneDragon': (0.235, 0.275, 0.725, 0.765)}
CROPS = {
    'undead': {
        'barrowKing': (.47, .22, .46), 'bellKeeper': (.38, .20, .44), 'boneDragon': (0.61, 0.36, 0.66),
        'headlessKnight': (.45, .26, .54), 'hauntedArmor': (.47, .21, .45), 'kostucha': (0.370, 0.500, 1.000),
        'lanternWraith': (.52, .24, .48), 'lich': (0.450, 0.300, 0.560), 'penitentMonk': (0.500, 0.250, 0.500),
        'penitentShade': (0.500, 0.280, 0.560), 'scarecrow': (.47, .19, .44), 'skeletonArcher': (.42, .20, .48),
        'skeletonSpear': (0.565, 0.280, 0.560), 'spectralArcher': (.42, .23, .50), 'strzyga': (.43, .20, .44),
        'vampire': (.43, .19, .44), 'viy': (0.530, 0.320, 0.660), 'wardCaptain': (0.430, 0.220, 0.460), 'willOWisp': (0.500, 0.370, 0.720),
    },
    'frost': {
        'auroraSpirit': (.50, .20, .48), 'blizzardWitch': (.55, .19, .46), 'courtPage': (.46, .18, .40),
        'dziadMroz': (.37, .23, .48), 'elderGiant': (.42, .25, .56), 'ermine': (.47, .21, .42),
        'ermineHuntress': (.40, .26, .46), 'frostImp': (.43, .26, .52), 'frostJarl': (.43, .25, .56),
        'frostMammoth': (.68, .38, .66), 'frostSprite': (.52, .19, .44), 'frostWitch': (.45, .22, .46),
        'glacierYak': (.73, .33, .60), 'iceKnight': (.49, .21, .44), 'iceSentinel': (.41, .21, .46),
        'marzanna': (.45, .20, .44), 'oldHailer': (.41, .25, .50), 'snowLynx': (.69, .35, .60),
        'youngGiant': (.46, .21, .48),
    },
    'sands': {
        'bastia': (.70, .26, .58), 'bedouinNomad': (.34, .20, .44), 'camelPrince': (.43, .20, .48),
        'caravanArcher': (.37, .18, .44), 'cobra': (.62, .22, .50), 'desertAstrologer': (.37, .19, .42),
        'djinnVizier': (.46, .40, .85), 'duneArcher': (.37, .22, .46), 'jackalGuard': (.42, .21, .46),
        'lamassu': (.66, .23, .55), 'mirageDancer': (.40, .19, .44), 'oasisCrocodile': (.80, .38, .56),
        'pharaohMongoose': (.54, .50, 1.0), 'roc': (.56, .32, .65), 'sandScorpion': (.52, .55, .76),
        'sandWyrm': (.55, .27, .60), 'scorpionQueen': (.52, .45, 1.0), 'sphinxWarden': (.52, .42, 1.0),
        'ushabti': (.44, .19, .44),
    },
    'swarm': {
        'armoredSnail': (.78, .42, .58), 'beeQueen': (.50, .21, .48), 'beetleGuard': (.44, .22, .50),
        'bombardier': (.63, .50, .62), 'centipede': (.70, .24, .55), 'dragonfly': (.71, .25, .55),
        'dustMoth': (.50, .35, .66), 'elderMycelium': (.45, .22, .52), 'emperorCicada': (.66, .28, .55),
        'firefly': (.44, .33, .62), 'fireflyArcher': (.39, .24, .50), 'goliathBeetle': (.60, .30, .65),
        'mantisQueen': (.57, .22, .48), 'mushroomGuard': (.40, .23, .52), 'mushroomSeer': (.40, .26, .52),
        'mycoMother': (.38, .22, .48), 'rootCaterpillar': (.80, .52, .56), 'soldierAnt': (.42, .22, .46),
        'sporeling': (.44, .46, .70),
    },
}


def cool_blue(im):
    """The ice sentinel's gate got navy banners; the Court has no blue: turn blue pixels grey."""
    hsv = im.convert('HSV')
    h, s, v = hsv.split()
    mask = Image.merge('RGB', (h.point(lambda x: 255 if 135 <= x <= 185 else 0),
                               s.point(lambda x: 255 if x >= 60 else 0), h.point(lambda x: 255))).split()
    from PIL import ImageChops
    both = ImageChops.darker(mask[0], mask[1])
    return Image.composite(Image.merge('HSV', (h, s.point(lambda x: x // 6), v)).convert('RGB'), im, both)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'public/assets/cards'
    only = sys.argv[2:]  # just these units, when given
    for faction, crops in CROPS.items():
        for name, (cx, cy, side) in crops.items():
            if only and name not in only:
                continue
            im = Image.open(f'.tmp/zrodla/{faction}_cards/{name}.png').convert('RGB')
            if name == 'iceSentinel':
                im = cool_blue(im)
            if name in CLOSER:
                im = im.crop(tuple(round(k * im.size[i % 2]) for i, k in enumerate(CLOSER[name])))
            im.resize((640, 442), Image.LANCZOS).save(f'{out}/art/{name}.jpg', quality=88)
            if name in KEEP_PORTRAIT:
                continue
            w, h = im.size
            sp = round(side * h)
            left = min(max(round(cx * w - sp / 2), 0), w - sp)
            top = min(max(round(cy * h - sp / 2), 0), h - sp)
            im.crop((left, top, left + sp, top + sp)).resize((256, 256), Image.LANCZOS).save(f'{out}/portraits/{name}.jpg', quality=86)
    print('done')
