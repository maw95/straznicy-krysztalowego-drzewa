"""Colours of the three Horde commanders (Warlord, Captain, Shaman) matched to the Horde's heroes and helpers, 0 CU.
Their art of 15.11 is brighter, with a magenta sky; the rest of the Horde stands in dark, brown-orange volcanic light. Two steps, the same for the card
art and the portrait of a unit: purple and magenta hues turn towards ember red, then each RGB channel is matched (partly) to the histogram of the reference art.
The sources are read from git (the pictures before this change), so the script can be run again with other numbers.
Usage: python3 scripts/assets/barwy_dowodcow_hordy.py [outdir]   (default: public/assets/cards; outdir gets art/ and portraits/)"""
import io, os, subprocess, sys
from PIL import Image

CARDS = 'public/assets/cards'
SOURCE_REV = '307dd226'
REFERENCE = ['blackDragon', 'werewolfLord', 'ironFistOgre', 'duskManticore', 'goblinShaman', 'goblinSlinger', 'gargoyle', 'caveTroll']
# unit: (strength of the histogram match, how far purple turns to ember red; the Shaman keeps some violet in the spell)
UNITS = {'hordeWarlord': (0.8, 0.85), 'hordeCrossbow': (0.8, 0.85), 'hordeShadow': (0.8, 0.25)}
EMBER = 14  # target hue, PIL scale 0-255


def hue_table(turn: float) -> list[int]:
    out = []
    for h in range(256):
        away = 256 - h  # distance to red, going through magenta
        weight = min(1.0, max(0.0, (h - 180) / 20))  # nothing below blue-violet, full from violet on
        out.append(round(h + (away + EMBER) * weight * turn) % 256)
    return out


def cdf(hist: list[int]) -> list[float]:
    total, run, out = sum(hist), 0, []
    for n in hist:
        run += n
        out.append(run / total)
    return out


def match_table(src: list[int], ref: list[int], strength: float) -> list[int]:
    a, b, j, out = cdf(src), cdf(ref), 0, []
    for v in range(256):
        while j < 255 and b[j] < a[v]:
            j += 1
        out.append(round(v + (j - v) * strength))
    return out


def grade(img: Image.Image, turn: float, tables: list[int] | None) -> Image.Image:
    h, s, v = img.convert('HSV').split()
    img = Image.merge('HSV', (h.point(hue_table(turn)), s, v)).convert('RGB')
    return img.point(tables) if tables else img


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else CARDS
    ref = [0] * 768
    for unit in REFERENCE:
        hist = Image.open(f'{CARDS}/art/{unit}.jpg').convert('RGB').resize((320, 221)).histogram()
        ref = [x + y for x, y in zip(ref, hist)]
    for unit, (strength, turn) in UNITS.items():
        src = {k: Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{SOURCE_REV}:{CARDS}/{k}/{unit}.jpg']))).convert('RGB') for k in ('art', 'portraits')}
        hist = grade(src['art'], turn, None).histogram()
        tables = [t for c in range(0, 768, 256) for t in match_table(hist[c:c + 256], ref[c:c + 256], strength)]
        for kind, img in src.items():
            os.makedirs(f'{out}/{kind}', exist_ok=True)
            grade(img, turn, tables).save(f'{out}/{kind}/{unit}.jpg', quality=88)
