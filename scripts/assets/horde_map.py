"""Object tiles of the Horde from the generated pictures in .tmp/zrodla/horde_map (18.12.2026); the same way as swarm_map.py, only the objects:
tiles/horde_obj_<name>.jpg: cropped to 260x300 without the frame. Usage: python3 scripts/assets/horde_map.py"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from herds_tiles import crop_tile  # noqa: E402

SRC = '.tmp/zrodla/horde_map'
OUT = 'public/assets'
OBJECTS = ['obj_shrine', 'obj_camp', 'obj_chest', 'obj_studnia', 'obj_tartak', 'obj_kopalnia', 'obj_kopalnia_ruda', 'obj_zrodlo_pylu', 'obj_chatka',
           'obj_skladnica', 'obj_odlamek', 'obj_mlyn']

if __name__ == '__main__':
    for n in OBJECTS:
        if os.path.exists(f'{SRC}/{n}.png'):
            crop_tile(Image.open(f'{SRC}/{n}.png').convert('RGB')).save(f'{OUT}/tiles/horde_{n}.jpg', quality=88)
    print('done')
