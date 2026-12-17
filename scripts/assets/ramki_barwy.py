"""Card frames of the Iron Clans and the Desert Empire in their guide colours (17.12.2026): Klan steel (was brown), Cesarstwo sand gold (was terracotta).
The Covenant's frames (frames/dawn_*.png) are recoloured again and the faction's crest (cards/crests/<id>.png, already fixed by crests_barwy.py) is put into the two corners.
Usage: python3 scripts/assets/ramki_barwy.py"""
from PIL import Image

import clans_frames
import faction_frames
from faction_frames import CREST_BOX, GREEN, OUT

# target hue (PIL 0-255), saturation factor, brightness factor, brightness added (see faction_frames.recolour)
SANDS = (30, 0.85, 1.65, 22)  # gold sand (the Covenant's green is at about 130)
CLANS_HUE, CLANS_SAT = 150, 0.20  # steel: a cold grey with a hint of blue


def corners(fr, green, crest):
    w, h = fr.size
    for x0, x1 in ((0, w // 4), (3 * w // 4, w)):
        box = green.crop((x0, 0, x1, h // 7)).getbbox()
        bx0, by0, bx1, by1 = box[0] + x0, box[1], box[2] + x0, box[3]
        k = min((bx1 - bx0) / CREST_BOX[0], (by1 - by0) / CREST_BOX[1])
        ci = crest.resize((max(1, round(CREST_BOX[0] * k)), max(1, round(CREST_BOX[1] * k))), Image.LANCZOS)
        fr.alpha_composite(ci, ((bx0 + bx1) // 2 - ci.width // 2, (by0 + by1) // 2 - ci.height // 2))


def main():
    for kind in ('hero', 'support'):
        src = Image.open(f'{OUT}/frames/dawn_{kind}.png').convert('RGBA')
        crest = Image.open(f'{OUT}/crests/sands.png').convert('RGBA')
        fr, green = faction_frames.recolour(src, *SANDS)
        corners(fr, green, crest)
        fr.save(f'{OUT}/frames/sands_{kind}.png', optimize=True)
        clans_frames.TARGET_H, clans_frames.SAT = CLANS_HUE, CLANS_SAT
        crest = Image.open(f'{OUT}/crests/clans.png').convert('RGBA')
        fr, green = clans_frames.recolour(src)
        corners(fr, green, crest)
        fr.save(f'{OUT}/frames/clans_{kind}.png', optimize=True)
    print('frames: sands, clans')


if __name__ == '__main__':
    main()
