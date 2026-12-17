"""Arena, obstacles and map tiles of the Desert Empire from the generated pictures in .tmp/zrodla/sands_map (17.12.2026), the same way as free_map.py:
 - arena/cyfrowa/sands.webp: the oasis with ruined columns and dunes, the clean plate under the board; arena/cyfrowa/<obstacle>.webp: the transparent sprites;
 - tiles/sands_<terrain>_<n>.jpg: the pictures put into the frame of meadow_1.jpg (meadow, baseDawn, treasureDawn, hill, river, bridge, mountain, chasm, barren);
 - tiles/sands_obj_<name>.jpg and sands_osada_1.jpg: the objects and the settlement, cropped to 260x300 without a frame (the map clips them to a hex).
The back tiles/back_sands.jpg is not touched. The list of what exists is FACTION_TILE_ART in src/ui/common.tsx. Usage: python3 scripts/assets/sands_map.py"""
import os
import sys

from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from arena_cyfrowa import clean_plate, sprite  # noqa: E402
from herds_map import BORDER, hex_mask, tile  # noqa: E402
from herds_tiles import crop_tile  # noqa: E402

SRC = '.tmp/zrodla/sands_map'
OUT = 'public/assets'
# wide: columnrow, hieroglyphwall, dune; single: palm, obelisk, pharaohhead, claywater
OBSTACLES = ['columnrow', 'hieroglyphwall', 'dune', 'palm', 'obelisk', 'pharaohhead', 'claywater']
FRAMED = {'glade_1': 'meadow_1', 'glade_2': 'meadow_2', 'baseDawn_1': 'baseDawn_1', 'treasureDawn_1': 'treasureDawn_1', 'hill_1': 'hill_1',
          'river_1': 'river_1', 'bridge_1': 'bridge_1', 'mountain_1': 'mountain_1', 'chasm_1': 'chasm_1', 'barren_1': 'barren_1'}
OBJECTS = ['obj_shrine', 'obj_camp', 'obj_chest', 'obj_studnia', 'obj_tartak', 'obj_kopalnia', 'obj_kopalnia_ruda', 'obj_zrodlo_pylu', 'obj_chatka',
           'obj_skladnica', 'obj_odlamek', 'obj_mlyn']

if __name__ == '__main__':
    clean_plate(Image.open(f'{SRC}/arena_raw.png').convert('RGB')).save(f'{OUT}/arena/cyfrowa/sands.webp', quality=82, method=6)
    for n in OBSTACLES:
        sprite(Image.open(f'{SRC}/{n}.png').convert('RGBA')).save(f'{OUT}/arena/cyfrowa/{n}.webp', quality=85, method=6)
    tpl = Image.open(f'{OUT}/tiles/meadow_1.jpg').convert('RGB')
    inner = hex_mask(tpl).filter(ImageFilter.MinFilter(2 * BORDER + 1)).filter(ImageFilter.GaussianBlur(1.5))
    for src, name in FRAMED.items():
        tile(Image.open(f'{SRC}/{src}.png').convert('RGB'), tpl, inner).save(f'{OUT}/tiles/sands_{name}.jpg', quality=88)
    for n in OBJECTS:
        crop_tile(Image.open(f'{SRC}/{n}.png').convert('RGB')).save(f'{OUT}/tiles/sands_{n}.jpg', quality=88)
    crop_tile(Image.open(f'{SRC}/osada.png').convert('RGB')).save(f'{OUT}/tiles/sands_osada_1.jpg', quality=88)
    print('done')
