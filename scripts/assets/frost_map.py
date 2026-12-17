"""Arena, obstacles and map tiles of the Court of Everfrost from the generated pictures in .tmp/zrodla/frost_map (17.12.2026); like free_map.py.
 - arena/cyfrowa/frost.webp: the frozen lake with the clean plate under the board; arena/cyfrowa/<obstacle>.webp: the transparent sprites;
 - tiles/frost_<terrain>_<n>.jpg: the pictures put into the hex frame of meadow_1.jpg (meadow, baseDawn, treasureDawn, hill, river, bridge, mountain, chasm, barren);
 - tiles/frost_obj_<name>.jpg and frost_osada_1.jpg: objects and the settlement cropped to 260x300 without the frame.
Raw pictures: .tmp/zrodla/frost_map/<obstacle>.png, arena_raw.png and t/<tile>.jpg. Usage: python3 scripts/assets/frost_map.py"""
import os
import sys

from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from arena_cyfrowa import clean_plate, sprite  # noqa: E402
from herds_map import BORDER, hex_mask, tile  # noqa: E402
from herds_tiles import crop_tile  # noqa: E402

SRC = '.tmp/zrodla/frost_map'
OUT = 'public/assets'
OBSTACLES = ['icewall', 'frozenlogs', 'driftridge', 'snowspruce', 'icespikes', 'frozenstatue', 'bellpost']
FRAMED = ['meadow_1', 'meadow_2', 'baseDawn_1', 'treasureDawn_1', 'hill_1', 'river_1', 'bridge_1', 'mountain_1', 'chasm_1', 'barren_1']
OBJECTS = ['obj_shrine', 'obj_camp', 'obj_chest', 'obj_studnia', 'obj_tartak', 'obj_kopalnia', 'obj_kopalnia_ruda', 'obj_zrodlo_pylu', 'obj_chatka',
           'obj_skladnica', 'obj_odlamek', 'obj_mlyn']

if __name__ == '__main__':
    clean_plate(Image.open(f'{SRC}/arena_raw.png').convert('RGB')).save(f'{OUT}/arena/cyfrowa/frost.webp', quality=82, method=6)
    for n in OBSTACLES:
        sprite(Image.open(f'{SRC}/{n}.png').convert('RGBA')).save(f'{OUT}/arena/cyfrowa/{n}.webp', quality=85, method=6)
    tpl = Image.open(f'{OUT}/tiles/meadow_1.jpg').convert('RGB')
    inner = hex_mask(tpl).filter(ImageFilter.MinFilter(2 * BORDER + 1)).filter(ImageFilter.GaussianBlur(1.5))
    for n in FRAMED:
        tile(Image.open(f'{SRC}/t/{n}.jpg').convert('RGB'), tpl, inner).save(f'{OUT}/tiles/frost_{n}.jpg', quality=88)
    for n in OBJECTS:
        crop_tile(Image.open(f'{SRC}/t/{n}.jpg').convert('RGB')).save(f'{OUT}/tiles/frost_{n}.jpg', quality=88)
    crop_tile(Image.open(f'{SRC}/t/osada.jpg').convert('RGB')).save(f'{OUT}/tiles/frost_osada_1.jpg', quality=88)
    print('done')
