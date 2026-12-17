"""Portraits of Horde supports cut from their card art (backlog 61g, variant A, 0 CU): the whole figure in the picture, far away.
The square takes `ZOOM` of the art's width (1.0 = the whole width) centred on `cx`; where the scaled strip is lower than the square, the empty top and bottom are
filled with the same picture blurred and darkened, and the strip's edges are feathered into it (no distortion, no black bars).
The dark ones get a little more light and colour ("slightly more vivid", only a bit).
Usage: python3 scripts/assets/horde_portraits.py [outdir] [unit ...]   (default: public/assets/cards/portraits, overwrites; with unit names only those are cut)"""
import sys
from PIL import Image, ImageEnhance, ImageFilter

# From the card art: unit: (zoom, cx, brightness, colour). zoom = share of the art's width; h/w (0.70) is the full-height square without bands.
UNITS = {
    'goblinShaman': (0.85, 0.5, 1.0, 1.0),
}
# Square crops of the new full-figure art of 21.11: unit: (side as a share of the art's height, cx, cy as shares of width / height, brightness, colour).
CROPS = {
    'gargoyle': (0.85, 0.5, 0.55, 1.0, 1.05),
    'goblinSlinger': (0.75, 0.45, 0.5, 1.0, 1.0),
    'caveTroll': (0.72, 0.46, 0.5, 1.0, 1.0),
    'caveSpider': (0.95, 0.45, 0.5, 1.0, 1.0),
    'shadowBat': (1.0, 0.57, 0.5, 1.0, 1.0),
    # 17.12: the Black Dragon, the Werewolf Lord and the Iron Fist Ogre redrawn in the Slinger's style, and the Ratman, Hellhound, Minotaur, Wyvern and Behemoth zoomed out a little (new 640x442 art).
    'blackDragon': (0.95, 0.5, 0.5, 1.0, 1.0),
    'werewolfLord': (0.85, 0.5, 0.45, 1.0, 1.0),
    'ironFistOgre': (0.85, 0.5, 0.5, 1.0, 1.0),
    'ratman': (0.85, 0.52, 0.5, 1.0, 1.0),
    'hellhound': (0.95, 0.5, 0.5, 1.0, 1.0),
    'minotaurChief': (0.85, 0.45, 0.5, 1.0, 1.0),
    'shadowWyvern': (0.95, 0.55, 0.5, 1.0, 1.0),
    'doomBehemoth': (0.85, 0.45, 0.52, 1.0, 1.0),
}
# Kept as in the first version of the portraits (commit before ff45b0e): the author liked that framing; only light and colour are lifted.
# unit: (brightness, colour)
FIRST_FRAMING: dict = {}  # (the Ratman, Hellhound and Minotaur have their own new art since 17.12)
FIRST_REV = 'ff45b0e^'
S = 256


def portrait(art: Image.Image, zoom: float, cx: float) -> Image.Image:
    w, h = art.size
    cw = min(w, round(zoom * w))
    left = min(max(round(cx * w - cw / 2), 0), w - cw)
    strip = art.crop((left, 0, left + cw, h))
    sh = round(h * S / cw)
    strip = strip.resize((S, sh), Image.LANCZOS)
    if sh >= S:  # tall enough: plain centred crop
        top = (sh - S) // 2
        return strip.crop((0, top, S, top + S))
    y = (S - sh) // 2
    canvas = Image.new('RGB', (S, S))
    canvas.paste(strip, (0, y))
    # The empty bands continue the picture: the edge rows mirrored outwards, softly blurred, a little darker towards the border.
    top = strip.crop((0, 0, S, min(y, sh))).transpose(Image.FLIP_TOP_BOTTOM)
    bot = strip.crop((0, sh - min(S - y - sh, sh), S, sh)).transpose(Image.FLIP_TOP_BOTTOM)
    canvas.paste(top, (0, y - top.height))
    canvas.paste(bot, (0, y + sh))
    blurred = canvas.filter(ImageFilter.GaussianBlur(4))
    mask = Image.new('L', (S, S), 255)
    mask.paste(0, (0, y + 3, S, y + sh - 3))
    mask = mask.filter(ImageFilter.GaussianBlur(3))
    canvas = Image.composite(blurred, canvas, mask)
    return canvas


def crop_square(art: Image.Image, side: float, cx: float, cy: float) -> Image.Image:
    w, h = art.size
    s = round(side * h)
    left = min(max(round(cx * w - s / 2), 0), w - s)
    top = min(max(round(cy * h - s / 2), 0), h - s)
    return art.crop((left, top, left + s, top + s)).resize((S, S), Image.LANCZOS)


if __name__ == '__main__':
    import io, subprocess
    out = sys.argv[1] if len(sys.argv) > 1 else 'public/assets/cards/portraits'
    only = set(sys.argv[2:])
    UNITS = {k: v for k, v in UNITS.items() if not only or k in only}
    CROPS = {k: v for k, v in CROPS.items() if not only or k in only}
    for name, (zoom, cx, bright, colour) in UNITS.items():
        art = Image.open(f'public/assets/cards/art/{name}.jpg').convert('RGB')
        img = ImageEnhance.Color(ImageEnhance.Brightness(portrait(art, zoom, cx)).enhance(bright)).enhance(colour)
        img.save(f'{out}/{name}.jpg', quality=86)
    for name, (side, cx, cy, bright, colour) in CROPS.items():
        art = Image.open(f'public/assets/cards/art/{name}.jpg').convert('RGB')
        ImageEnhance.Color(ImageEnhance.Brightness(crop_square(art, side, cx, cy)).enhance(bright)).enhance(colour).save(f'{out}/{name}.jpg', quality=86)
    for name, (bright, colour) in FIRST_FRAMING.items():
        src = subprocess.check_output(['git', 'show', f'{FIRST_REV}:public/assets/cards/portraits/{name}.jpg'])
        img = Image.open(io.BytesIO(src)).convert('RGB')
        ImageEnhance.Color(ImageEnhance.Brightness(img).enhance(bright)).enhance(colour).save(f'{out}/{name}.jpg', quality=86)
