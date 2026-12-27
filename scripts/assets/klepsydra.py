#!/usr/bin/env python3
"""The hourglass of the "Trwa tura gracza X" window, baked from the painted icon (sheet of the button icons, 24.12.2026).

Writes public/assets/ui/klepsydra.webp (the painted frame with empty bulbs) and klepsydra-piasek.webp (a strip of FRAMES pictures of the
glass with the sand running through). The page moves the strip and turns the whole thing over (`.hourglass` in styles.css).
Usage: python3 scripts/assets/klepsydra.py scripts/assets/klepsydra_zrodlo.png  (the icon cut out of the sheet, 172x289)
"""
import math
import random
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

FRAMES = 48
S = 4  # drawn this many times bigger, then scaled down
CX = 87.5
BOX = (38, 60, 137, 248)  # the glass on the picture
# Inner half-width of the glass at a height (measured on the painting).
PROFILE = [(62, 38), (68, 41), (76, 44), (84, 45), (94, 44), (104, 41), (114, 36), (124, 29), (134, 20), (142, 12), (148, 6), (152, 3.6),
           (156, 5), (162, 12), (170, 24), (178, 34), (188, 41), (198, 44.5), (208, 45.5), (218, 44), (226, 41), (234, 35), (240, 28), (244, 20)]
NECK = 152
TOP_FULL = 86  # surface of the sand in the full upper bulb


def half(y):
    if y <= PROFILE[0][0]: return PROFILE[0][1]
    for (y0, w0), (y1, w1) in zip(PROFILE, PROFILE[1:]):
        if y <= y1:
            t = (y - y0) / (y1 - y0)
            return w0 + (w1 - w0) * t
    return 0


def volume(y0, y1):
    n = max(1, int((y1 - y0) * 2))
    return sum(half(y0 + (i + 0.5) * (y1 - y0) / n) ** 2 for i in range(n)) * (y1 - y0) / n


TOTAL = volume(TOP_FULL, NECK)


def solve(f, lo, hi):
    for _ in range(40):
        mid = (lo + hi) / 2
        if f(mid): lo = mid
        else: hi = mid
    return lo


def bulbs(inset=0.0):
    ys = [62 + i * 0.5 for i in range(int((244 - 62) * 2) + 1)]
    return [(CX - max(1.5, half(y) - inset), y) for y in ys] + [(CX + max(1.5, half(y) - inset), y) for y in reversed(ys)]


def up(pts): return [((x - BOX[0]) * S, (y - BOX[1]) * S) for x, y in pts]


W, H = (BOX[2] - BOX[0]) * S, (BOX[3] - BOX[1]) * S


def mask(pts, blur=0.0):
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(up(pts), fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur * S)) if blur else m


def across(stops):
    """A picture coloured from the left to the right wall."""
    g = Image.new('RGBA', (W, 1))
    for x in range(W):
        t = x / (W - 1)
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= t <= b:
                k = (t - a) / (b - a)
                g.putpixel((x, 0), tuple(round(p + (q - p) * k) for p, q in zip(ca, cb)))
                break
    return g.resize((W, H))


random.seed(7)
NOISE = Image.effect_noise((W // 3, H // 3), 60).resize((W, H), Image.BICUBIC)


def grained(img, amount=0.16):
    dark = ImageChops.multiply(img.convert('RGB'), Image.merge('RGB', [NOISE.point(lambda v: 225 + (v - 128) // 3)] * 3))
    return Image.blend(img.convert('RGB'), dark, min(1, amount * 5)).convert('RGBA')


BODY = grained(across([(0, (176, 118, 40, 255)), (0.28, (240, 198, 108, 255)), (0.5, (226, 176, 84, 255)), (1, (134, 82, 24, 255))]))
FACE = grained(across([(0, (222, 172, 84, 255)), (0.35, (255, 230, 158, 255)), (1, (196, 140, 58, 255))]))
GLASS = bulbs(0.6)
GLASS_MASK = mask(GLASS, 0.35)


def paste(img, what, m):
    layer = what.copy()
    layer.putalpha(ImageChops.multiply(what.getchannel('A'), ImageChops.multiply(m, GLASS_MASK)))
    img.alpha_composite(layer)


def ellipse_pts(y, w, h, a0=0, a1=360, n=60): return [(CX + w * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + h * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def frame(i):
    t = i / (FRAMES - 1)
    img = Image.new('RGBA', (W, H))
    # Empty glass: a cool, see-through tint, darker by the walls.
    paste(img, across([(0, (120, 150, 165, 190)), (0.2, (176, 196, 200, 120)), (0.55, (150, 172, 180, 110)), (1, (88, 116, 134, 200))]), mask(GLASS))
    # The upper bulb.
    left = TOTAL * (1 - t)
    if t < 0.995:
        y = solve(lambda q: volume(q, NECK) > left, TOP_FULL, NECK)
        w = half(y) - 1.6
        tilt = w * 0.17
        rows = [y + k * (NECK - y) / 60 for k in range(61)]
        paste(img, BODY, mask([(CX - max(1.2, half(r) - 1.6), r) for r in rows] + [(CX + max(1.2, half(r) - 1.6), r) for r in reversed(rows)] + ellipse_pts(y, w, tilt, 0, -180), 0.2))
        paste(img, FACE, mask(ellipse_pts(y, w, tilt), 0.3))
        # The hollow the sand runs into.
        d = min(1, t * 6 + 0.15)
        shade = Image.new('RGBA', (W, H), (120, 70, 18, 150))
        paste(img, shade, mask(ellipse_pts(y + tilt * 0.15, w * 0.42 * d, tilt * 0.5 * d), 0.9))
    # The lower bulb: a level bed and a cone on it.
    got = TOTAL * t
    floor = 243.5
    if t > 0:
        def cone(level): return min(half(level) * 0.62, 26) * min(1, t * 5 + 0.1)
        def held(level): return volume(level, floor) + half(level) ** 2 * cone(level) / 3
        y = solve(lambda q: held(q) > got, NECK + 14, floor)
        w = max(2, half(y) - 1.4)
        peak = y - cone(y)
        rows = [y + k * (floor - y) / 50 for k in range(51)]
        paste(img, BODY, mask([(CX - max(1.2, half(r) - 1.4), r) for r in rows] + [(CX + max(1.2, half(r) - 1.4), r) for r in reversed(rows)] + ellipse_pts(y, w, w * 0.15, 0, 180), 0.2))
        slope = [(CX + w * s, y - cone(y) * (1 - abs(s)) ** 1.25) for s in [k / 30 - 1 for k in range(61)]]
        paste(img, FACE, mask(slope + ellipse_pts(y, w, w * 0.17, 0, 180), 0.35))
        paste(img, Image.new('RGBA', (W, H), (110, 62, 14, 90)), mask([(CX + 1, peak), (CX + w, y), *ellipse_pts(y, w, w * 0.17, 0, 80)], 1.6))
    else:
        peak = floor
    # The trickle, with loose grains round it.
    if t < 0.985:
        rnd = random.Random(i)
        d = ImageDraw.Draw(img)
        def at(x, y): return ((x - BOX[0]) * S, (y - BOX[1]) * S)
        y = NECK - 3
        while y < peak + 1:
            seg = rnd.uniform(4, 9)
            j, r = rnd.uniform(-0.25, 0.25), rnd.uniform(0.75, 1.25)
            d.line([at(CX + j, y), at(CX - j, min(peak + 1, y + seg))], fill=rnd.choice([(255, 226, 146, 255), (244, 202, 112, 255), (226, 176, 84, 255)]), width=round(2 * r * S))
            y += seg
        for _ in range(9):
            y = rnd.uniform(NECK + 6, max(NECK + 7, peak))
            x = CX + rnd.uniform(-1, 1) * (1.5 + (y - NECK) * 0.05)
            r = rnd.uniform(0.4, 0.75)
            d.ellipse([*at(x - r, y - r), *at(x + r, y + r)], fill=(255, 232, 160, 230))
        for _ in range(7):  # grains that bounce off the heap
            x, r = CX + rnd.uniform(-7, 7), rnd.uniform(0.4, 0.8)
            y = peak - rnd.uniform(-1, 5) + abs(x - CX) * 0.4
            d.ellipse([*at(x - r, y - r), *at(x + r, y + r)], fill=(255, 232, 160, 235))
    # The bulbs are round: shade by the walls of the sand and the glass alike.
    paste(img, Image.new('RGBA', (W, H), (40, 26, 8, 110)), ImageChops.subtract(mask(GLASS), mask(bulbs(9), 5)))
    # Light on the glass, over the sand.
    shine = Image.new('RGBA', (W, H), (255, 255, 255, 255))
    for x, y, rx, ry, a in ((63, 81, 7, 9, 150), (112, 88, 3, 7, 90), (62, 190, 7, 8, 140), (114, 196, 3, 8, 80)):
        paste(img, shine, mask([(x + rx * math.cos(k / 8), y + ry * math.sin(k / 8)) for k in range(51)], 1.8).point(lambda v, a=a: v * a // 255))
    # Walls: a bright inner line on the left, shade on the right.
    rim = ImageChops.subtract(mask(GLASS), mask(bulbs(3.2), 1.0))
    paste(img, across([(0, (225, 240, 246, 170)), (0.5, (225, 240, 246, 60)), (1, (50, 76, 92, 170))]), rim)
    return img.resize((W // S, H // S), Image.LANCZOS)


def main():
    src = Image.open(sys.argv[1]).convert('RGBA')
    w, h = W // S, H // S
    # The frame: the painting with the inside of the glass taken out (its painted walls stay).
    hole = Image.new('L', src.size, 0)
    hole.paste(mask(bulbs(0.2)).resize((w, h), Image.LANCZOS), BOX[:2])
    frame_img = src.copy()
    frame_img.putalpha(ImageChops.subtract(src.getchannel('A'), hole))
    frame_img.save('public/assets/ui/klepsydra.webp', quality=90, method=6)
    strip = Image.new('RGBA', (w * FRAMES, h))
    for i in range(FRAMES): strip.paste(frame(i), (i * w, 0))
    strip.save('public/assets/ui/klepsydra-piasek.webp', quality=82, method=6)
    print('frame', src.size, 'glass', BOX, 'strip', strip.size)


main()
