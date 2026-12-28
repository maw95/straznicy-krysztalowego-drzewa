"""Cuts the six Scenario sheets of 28.12.2026 (.tmp/zrodla/ikony_2812: round pictures on black in a grid):
 - zdolnosci1-3.png -> painted ability icons in place of the old red outlines: one <id>.png per picture, put in the gold ring by ability_icons_painted.py,
 - znaczniki1-2.png -> status markers of the battle: public/assets/markers/<name>.png (128 px, the round medallion with alpha),
 - dziennik.png (4 x 3) -> the seals of the game log (public/assets/ikony/dziennik/<name>.webp, 96 px), the markers mirage and frost_chill,
   and the Brave Duck's ability icon (without the rim of the sheet: the ability ring goes around it).
Usage: python3 scripts/assets/ikony_2812.py   (then scripts/assets/lekkie_webp.py)"""
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFilter

SRC = '.tmp/zrodla/ikony_2812'
ABILITIES = {
    'zdolnosci1': (4, 'burrow backstab bogRegrowth dive grab runeGolem shardBurst stormKing'),
    'zdolnosci2': (4, 'tentacles none u_caveTroll u_doomBehemoth u_dryadArcher u_gargoyle u_goblinSlinger u_shadowWyvern'),
    'zdolnosci3': (2, 'u_silverFox u_whiteStag web u_toadGunner'),
}
MARKERS = {
    'znaczniki1': (4, 'burning taunted stunned brittle cold_light veiled dug_in riddled'),
    'znaczniki2': (4, 'blinded dormant winged pearl shelled stone_skin snared buried'),
}
LOG_SHEET = 'duckFury duckFury_b mirage frost_chill info move battle death item crystal victory ability'
LOG_SEALS = 'info move battle death item crystal victory ability'.split()


def cells(name, cols, ids):
    """Each picture of the sheet, cut to its bounding box on the black."""
    im = Image.open(f'{SRC}/{name}.png').convert('RGB')
    c = im.width // cols
    for n, i in enumerate(ids.split()):
        cell = im.crop((n % cols * c, n // cols * c, (n % cols + 1) * c, (n // cols + 1) * c))
        box = cell.convert('L').filter(ImageFilter.MedianFilter(5)).point(lambda v: 255 if v > 14 else 0).getbbox()
        print(i, box, box[2] - box[0], box[3] - box[1])
        yield i, cell.crop(box)


tmp = f'{SRC}/ciecie'
os.makedirs(tmp, exist_ok=True)
for name, (cols, ids) in ABILITIES.items():
    for i, pic in cells(name, cols, ids):
        # A margin of black: the ring script looks for the picture on it.
        out = Image.new('RGB', (pic.width + 20, pic.height + 20))
        out.paste(pic, (10, 10))
        out.save(f'{tmp}/{i}.png')
subprocess.run([sys.executable, 'scripts/assets/ability_icons_painted.py', tmp], check=True)



def medallion(pic, size):
    """The black outside the medallion goes away by a flood fill from the corners; the soft edge hides the steps."""
    side = max(pic.size) + 8
    sq = Image.new('RGB', (side, side))
    sq.paste(pic, ((side - pic.width) // 2, (side - pic.height) // 2))
    mark = sq.convert('L').point(lambda v: 0 if v <= 24 else 255)
    for corner in ((0, 0), (side - 1, 0), (0, side - 1), (side - 1, side - 1)):
        if mark.getpixel(corner) == 0:
            ImageDraw.floodfill(mark, corner, 128)
    alpha = mark.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = sq.convert('RGBA')
    out.putalpha(alpha)
    return out.crop(out.getchannel('A').getbbox()).resize((size, size), Image.LANCZOS)


for name, (cols, ids) in MARKERS.items():
    for i, pic in cells(name, cols, ids):
        medallion(pic, 128).save(f'public/assets/markers/{i}.png', optimize=True)

ducks = f'{SRC}/kaczki'
os.makedirs(ducks, exist_ok=True)
os.makedirs('public/assets/ikony/dziennik', exist_ok=True)
for i, pic in cells('dziennik', 4, LOG_SHEET):
    if i.startswith('duckFury'):
        # Only the enamel disc: the rim of the sheet takes the outer fifth of the radius.
        r = min(pic.size) / 2 * 0.77
        cx, cy = pic.width / 2, pic.height / 2
        disc = pic.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
        mask = Image.new('L', disc.size, 0)
        ImageDraw.Draw(mask).ellipse((0, 0, disc.width - 1, disc.height - 1), fill=255)
        out = Image.new('RGB', (disc.width + 20, disc.height + 20))
        out.paste(disc, (10, 10), mask)
        out.save(f'{ducks}/{i}.png')
    elif i in LOG_SEALS:
        medallion(pic, 96).save(f'public/assets/ikony/dziennik/{i}.webp', quality=88, method=6)
    else:
        medallion(pic, 128).save(f'public/assets/markers/{i}.png', optimize=True)
subprocess.run([sys.executable, 'scripts/assets/ability_icons_painted.py', ducks, 'duckFury'], check=True)
