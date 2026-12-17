"""Arena, obstacles and map tiles of the Forest Swarm from the generated pictures in .tmp/zrodla/swarm_map (17.12.2026); the same way as the Free Company's (free_map.py):
 - arena/cyfrowa/swarm.webp: the cavern under the roots with the clean plate under the board; arena/cyfrowa/<obstacle>.webp: the transparent sprites;
 - tiles/swarm_<terrain>_<n>.jpg: the pictures put into the frame of meadow_1.jpg (the Swarm shares the Covenant's terrain names: meadow, baseDawn, treasureDawn, hill, ...);
 - tiles/swarm_obj_<name>.jpg, swarm_osada_1.jpg: objects and the settlement, cropped to 260x300 without the frame.
The list of what exists is FACTION_TILE_ART in src/ui/common.tsx. Usage: python3 scripts/assets/swarm_map.py"""
import os
import sys

from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from arena_cyfrowa import clean_plate, sprite  # noqa: E402
from herds_map import BORDER, hex_mask, tile  # noqa: E402
from herds_tiles import crop_tile  # noqa: E402

SRC = '.tmp/zrodla/swarm_map'
OUT = 'public/assets'
OBSTACLES = ['rootwall', 'mushtrunk', 'capridge', 'toadstool', 'sporepods', 'beetleshell', 'anthill']
FRAMED = ['meadow_1', 'meadow_2', 'baseDawn_1', 'treasureDawn_1', 'hill_1', 'river_1', 'bridge_1', 'mountain_1', 'chasm_1', 'barren_1']
OBJECTS = ['obj_shrine', 'obj_camp', 'obj_chest', 'obj_studnia', 'obj_tartak', 'obj_kopalnia', 'obj_kopalnia_ruda', 'obj_zrodlo_pylu', 'obj_chatka',
           'obj_skladnica', 'obj_odlamek', 'obj_mlyn']

if __name__ == '__main__':
    clean_plate(Image.open(f'{SRC}/arena_raw.png').convert('RGB')).save(f'{OUT}/arena/cyfrowa/swarm.webp', quality=82, method=6)
    for n in OBSTACLES:
        sprite(Image.open(f'{SRC}/{n}.png').convert('RGBA')).save(f'{OUT}/arena/cyfrowa/{n}.webp', quality=85, method=6)
    tpl = Image.open(f'{OUT}/tiles/meadow_1.jpg').convert('RGB')
    inner = hex_mask(tpl).filter(ImageFilter.MinFilter(2 * BORDER + 1)).filter(ImageFilter.GaussianBlur(1.5))
    for n in FRAMED:
        tile(Image.open(f'{SRC}/{n}.png').convert('RGB'), tpl, inner).save(f'{OUT}/tiles/swarm_{n}.jpg', quality=88)
    for n in OBJECTS:
        crop_tile(Image.open(f'{SRC}/{n}.png').convert('RGB')).save(f'{OUT}/tiles/swarm_{n}.jpg', quality=88)
    crop_tile(Image.open(f'{SRC}/osada.png').convert('RGB')).save(f'{OUT}/tiles/swarm_osada_1.jpg', quality=88)
    print('done')
