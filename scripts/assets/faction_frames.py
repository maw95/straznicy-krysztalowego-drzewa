"""(The card frames now come from barwy_ui.py, 23.12.2026: do not run the frame part of this script.)
Crests and card frames of the Barrow Kingdom, Court of Everfrost, Desert Empire and Forest Swarm (16.12.2026).
Crest: the generated banner (.tmp/zrodla/crests_1612/<faction>.png) cut to its opaque box and fitted into 425x420 like the other crests.
Frames: the Covenant's frames with the green recoloured into the faction's colour, the two corner banners replaced by the crest.
Usage: python3 scripts/assets/faction_frames.py"""
from PIL import Image, ImageChops
from free_frames import CREST_BOX, GREEN, OUT
from crests_barwy import NEW, fix, new_crest

# target hue (PIL 0-255), saturation factor, brightness factor, brightness added
COLOURS = {
    'undead': (70, .16, .85, 12),   # ash grey with a mossy tint
    'frost': (238, .14, 1.35, 42),  # pearl silver with a touch of rose, never blue
    'sands': (11, 1.0, 1.45, 10),   # terracotta
    'swarm': (47, .95, 1.12, 4),    # olive moss
}


def crest(faction: str) -> Image.Image:
    if faction in NEW:  # drawn anew on 17.12 (the Barrow Kingdom)
        return new_crest(faction)
    im = Image.open(f'.tmp/zrodla/crests_1612/{faction}.png').convert('RGBA')
    im = im.crop(im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox())
    k = min(CREST_BOX[0] / im.width, CREST_BOX[1] / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', CREST_BOX, (0, 0, 0, 0))
    out.paste(im, ((CREST_BOX[0] - im.width) // 2, (CREST_BOX[1] - im.height) // 2), im)
    return fix(faction, out)  # one guide colour: the gem and the cloth (crests_barwy.py)


def recolour(im: Image.Image, hue: int, sk: float, vk: float, va: int):
    a = im.split()[3]
    h, s, v = im.convert('RGB').convert('HSV').split()
    green = ImageChops.multiply(h.point(lambda x: 255 if GREEN[0] <= x <= GREEN[1] else 0), s.point(lambda x: 255 if x > 60 else 0))
    h2 = Image.composite(Image.new('L', h.size, hue), h, green)
    s2 = Image.composite(s.point(lambda x: min(255, round(x * sk))), s, green)
    v2 = Image.composite(v.point(lambda x: min(255, round(x * vk + va))), v, green)
    r, g, b = Image.merge('HSV', (h2, s2, v2)).convert('RGB').split()
    return Image.merge('RGBA', (r, g, b, a)), green


if __name__ == '__main__':
    for faction, colour in COLOURS.items():
        c = crest(faction)
        c.save(f'{OUT}/crests/{faction}.png')
        for kind in ('hero', 'support'):
            src = Image.open(f'{OUT}/frames/dawn_{kind}.png').convert('RGBA')
            fr, green = recolour(src, *colour)
            w, h = src.size
            for x0, x1 in ((0, w // 4), (3 * w // 4, w)):
                box = green.crop((x0, 0, x1, h // 7)).getbbox()
                if not box:
                    continue
                bx0, by0, bx1, by1 = box[0] + x0, box[1], box[2] + x0, box[3]
                k = min((bx1 - bx0) / CREST_BOX[0], (by1 - by0) / CREST_BOX[1])
                ci = c.resize((max(1, round(CREST_BOX[0] * k)), max(1, round(CREST_BOX[1] * k))), Image.LANCZOS)
                fr.alpha_composite(ci, ((bx0 + bx1) // 2 - ci.width // 2, (by0 + by1) // 2 - ci.height // 2))
            fr.save(f'{OUT}/frames/{faction}_{kind}.png')
        print(faction)
