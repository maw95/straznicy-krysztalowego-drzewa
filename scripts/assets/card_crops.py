"""Finds where each unit's square portrait (cards/portraits) lies in its card art (cards/art) and writes src/ui/cardCrops.ts, so that the card shows the same
framing as the portrait (backlog 62e). Crop = [cx, cy, side]: centre as shares of the art's width / height, side as a share of the art's height.
Brute-force match of small greyscale copies (no numpy/OpenCV here); portraits that do not match well (blurred bands, heavy colour work) are left out and the card keeps its old framing.
Usage: python3 scripts/assets/card_crops.py"""
import os

from PIL import Image, ImageChops, ImageOps, ImageStat

from faction_cards import CROPS as FACTION_CROPS

ART, POR = 'public/assets/cards/art', 'public/assets/cards/portraits'
SMALL = 96  # height of the art copy used for matching
# Hand-set crops (backlog 63a) for portraits the matcher cannot find: they were brightened or redrawn, so they are not an exact crop of the art.
# Same meaning as the matched ones: [centre x, centre y, side]. The card window is wider than the art (1.525 vs 1.45), so a side of 1.0 shows the whole art:
# units whose portrait is simply the whole art (boar, dawnOwl, dawnPhoenix, doomBehemoth, dryadArcher, goblinShaman, hellhound, minotaurChief, ratman) need no entry. Units whose card art is still the grey 'ZASTĘPCZA GRAFIKA' plate (backlog 2a) have none:
# re-run this script (and fill this table) when their real art arrives.
MANUAL = {
    'hedgehog': (.68, .55, .86), 'silverFox': (.6, .5, .88),
    # The card alone is framed wider and higher than the portrait: the head touched the top edge of the window (the author, 28.12).
    'ironFistOgre': (0.496, 0.46, 0.92),
    # Tides portraits re-framed by hand on 25.11 (the author: closer, centred); portraits cut from the art with these boxes.
    'sirenSinger': (0.45, 0.3, 0.552),
    'seaSerpent': (0.53, 0.4, 0.65),
    'sefiran': (0.44, 0.55, 0.42),
    'crabShield': (0.47, 0.37, 0.56),
    'inkOctopus': (0.48, 0.47, 0.42),
    'sharkman': (0.42, 0.28, 0.46),
    'pearlPriestess': (0.43, 0.245, 0.45),
    'lobsterKnight': (0.41, 0.3, 0.58),
    # Free Company: the portraits are cut from the art with the boxes of scripts/assets/free_cards.py (CROP); the card takes the same ones
    # (the matcher missed the re-centred portraits of 26.11 and framed the Tower Monitor's leg).
    'foxCaptain': (0.46, 0.21, 0.42),
    # The wild neutrals (30.12): framed by hand.
    'basilisk': (0.56, 0.33, 0.62),
    'bies': (0.64, 0.4, 0.72),
    'drownedMaid': (0.5, 0.27, 0.52),
    'drowner': (0.57, 0.3, 0.56),
    'kikimora': (0.57, 0.34, 0.62),
    'lavaSnail': (0.55, 0.45, 0.84),
    'leshy': (0.53, 0.32, 0.62),
    'lightEater': (0.6, 0.42, 0.76),
    'rarog': (0.56, 0.42, 0.8),
    'badgerSapper': (0.5, 0.23, 0.44),
    'ravenSeer': (0.47, 0.28, 0.5),
    'otterSmuggler': (0.36, 0.21, 0.42),
    'otterScout': (0.42, 0.369, 0.42),
    'magpieThief': (0.4, 0.32, 0.44),
    'weaselKnife': (0.45, 0.339, 0.42),
    'polecatPoisoner': (0.38, 0.31, 0.42),
    'catFencer': (0.46, 0.27, 0.44),
    'wolverine': (0.48, 0.29, 0.42),
    'marmotPetard': (0.45, 0.32, 0.54),
    'toadGunner': (0.37, 0.29, 0.44),
    'beaverEngineer': (0.42, 0.33, 0.42),
    'raccoonDogSpy': (0.33, 0.355, 0.52),
    'towerMonitor': (0.55, 0.37, 0.74),
    'martenSlasher': (0.45, 0.3, 0.44),
    'wildcatBajka': (0.48, 0.24, 0.44),
    'hareHerbalist': (0.53, 0.24, 0.48),
}
MAX_ERR = 33  # mean abs difference (0-255) above which a match is not trusted (correct matches of re-graded portraits reach ~30)


def prep(im: Image.Image) -> Image.Image:
    return ImageOps.autocontrast(im.convert('L'), cutoff=1)


def match(art: Image.Image, por: Image.Image):
    w, h = art.size
    sh = SMALL
    sw = round(w * sh / h)
    a = prep(art.resize((sw, sh), Image.BILINEAR))
    best = (1e9, None)
    for side in range(round(sh * 0.4), sh + 1, 2):
        sw_ = min(side, sw)
        if side > sw:
            continue
        p = prep(por.resize((side, side), Image.BILINEAR))
        for t in range(0, sh - side + 1, 2):
            for l in range(0, sw - side + 1, 2):
                err = ImageStat.Stat(ImageChops.difference(a.crop((l, t, l + side, t + side)), p)).mean[0]
                if err < best[0]:
                    best = (err, (l, t, side))
    # refine at pixel steps around the best
    err, (l0, t0, s0) = best
    for side in range(max(8, s0 - 3), min(sh, s0 + 3) + 1):
        if side > sw:
            continue
        p = prep(por.resize((side, side), Image.BILINEAR))
        for t in range(max(0, t0 - 2), min(sh - side, t0 + 2) + 1):
            for l in range(max(0, l0 - 2), min(sw - side, l0 + 2) + 1):
                e = ImageStat.Stat(ImageChops.difference(a.crop((l, t, l + side, t + side)), p)).mean[0]
                if e < best[0]:
                    best = (e, (l, t, side))
    err, (l, t, side) = best
    return err, ((l + side / 2) / sw, (t + side / 2) / sh, side / sh)


# The boxes the portraits of four later factions were cut with (scripts/assets/faction_cards.py).
for _crops in FACTION_CROPS.values():
    MANUAL.update(_crops)


def main() -> None:
    out, bad = {}, []
    for f in sorted(os.listdir(POR)):
        n = f[:-4]
        if not os.path.exists(f'{ART}/{n}.jpg'):
            continue
        if n in MANUAL:
            out[n] = MANUAL[n]
            continue
        err, (cx, cy, s) = match(Image.open(f'{ART}/{n}.jpg'), Image.open(f'{POR}/{f}'))
        if err > MAX_ERR:
            bad.append((n, round(err, 1)))
            continue
        out[n] = (round(cx, 3), round(cy, 3), round(s, 3))
    lines = ',\n'.join(f"  {n}: [{c[0]}, {c[1]}, {c[2]}]" for n, c in out.items())
    open('src/ui/cardCrops.ts', 'w').write(
        "// Where the square portrait of each unit lies in its card art: [centre x, centre y, side], as shares of the art's width / height / height.\n"
        "// Made by scripts/assets/card_crops.py; the card shows the same framing as the portrait. Units not listed keep the plain framing.\n"
        f"export const CARD_CROPS: Record<string, [number, number, number]> = {{\n{lines},\n}};\n")
    print(len(out), 'matched; not trusted:', bad)


if __name__ == '__main__':
    main()
