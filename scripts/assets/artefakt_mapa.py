"""The Artifact's sign on the map: the crown cut out of the goal's picture (ui/menu/artefakt.webp), without the ruin behind it.
Usage: python3 scripts/assets/artefakt_mapa.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2] / 'public/assets'
BOX, SCALE = (60, 45, 200, 190), 8
# The crown's silhouette, in the pixels of BOX enlarged SCALE times.
OUTLINE = [
    (541, 145), (568, 195), (590, 232), (592, 275), (622, 280), (650, 305), (646, 328), (612, 325), (598, 345), (600, 385), (622, 415),
    (650, 435), (655, 465), (690, 470), (722, 480), (724, 512), (752, 525), (745, 552), (722, 572), (722, 612), (775, 598), (778, 630), (752, 655),
    (800, 652), (850, 668), (885, 640), (902, 590), (900, 555), (876, 525), (880, 505), (915, 490), (932, 445), (950, 410), (964, 450),
    (978, 505), (990, 535), (978, 560), (962, 590), (950, 660), (972, 672), (1008, 620), (1004, 672), (985, 730), (968, 790), (958, 860), (942, 890),
    (940, 940), (800, 946), (600, 944), (541, 952), (480, 944), (280, 946), (150, 950), (146, 890), (130, 855), (122, 790), (100, 715), (78, 660), (80, 618),
    (108, 648), (138, 680), (130, 610), (112, 570), (94, 530), (106, 490), (118, 445), (130, 410), (150, 445), (170, 490), (198, 512),
    (196, 535), (178, 560), (180, 600), (198, 645), (220, 668), (262, 655), (310, 652), (298, 625), (304, 600), (352, 612), (352, 572), (328, 552), (325, 528),
    (354, 512), (358, 475), (396, 480), (432, 462), (436, 432), (470, 405), (484, 380), (482, 340), (466, 325), (440, 330), (438, 300), (465, 280), (482, 280), (474, 255), (500, 245), (515, 195),
]
# The two openings of the openwork, where the ruin shows through.
HOLES = [(248, 676, 312, 738), (768, 676, 832, 738)]

src = Image.open(ROOT / 'ui/menu/artefakt.webp').convert('RGB').crop(BOX)
big = src.resize((src.width * SCALE, src.height * SCALE), Image.LANCZOS)
mask = Image.new('L', big.size, 0)
draw = ImageDraw.Draw(mask)
draw.polygon(OUTLINE, fill=255)
for hole in HOLES:
    draw.ellipse(hole, fill=0)
big.putalpha(mask.filter(ImageFilter.GaussianBlur(3)))
crown = big.crop(mask.getbbox())
side = max(crown.size) + 24
out = Image.new('RGBA', (side, side), (0, 0, 0, 0))
out.alpha_composite(crown, ((side - crown.width) // 2, (side - crown.height) // 2))
out.resize((128, 128), Image.LANCZOS).save(ROOT / 'ikony/mapa/artefakt.webp', quality=90)
