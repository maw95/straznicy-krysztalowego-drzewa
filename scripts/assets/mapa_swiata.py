#!/usr/bin/env python3
"""World map of Gleamroot: one source of geometry for every picture of it.

  python3 scripts/assets/mapa_swiata.py ref        -> .tmp/mapa_ref.png: reference for the painter model
                                                     (lands, meandering rivers, borders, real crests, place rings; no text)
  python3 scripts/assets/mapa_swiata.py baza P     -> docs/grafika/mapa_swiata.webp from the painter's PNG
  python3 scripts/assets/mapa_swiata.py napisy     -> docs/grafika/mapa_swiata_herby.webp: the painted map
                                                     with faction names and places lettered in ink
  python3 scripts/assets/mapa_swiata.py napisy-en  -> docs/grafika/mapa_swiata_herby_en.webp: the same in English (for the English novel)
  python3 scripts/assets/mapa_swiata.py svg        -> docs/grafika/mapa_swiata.svg (schematic)

Canon: docs/swiat/UNIWERSUM.md, section 10. Canvas 1536x1152 (the painter's output size). Coordinates below are
"design" coordinates; fit() scales them so the whole continent sits inside the painted frame.
Font: scripts/assets/fonts/EagleLake-Regular.ttf (SIL OFL).
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONTS = ROOT / 'scripts/assets/fonts'
W, H = 1536, 1152

# ---------------------------------------------------------------- geometry (design coordinates)

COAST = [  # clockwise from the north-west; the north coast is closed, with fjords
    (150, 60), (260, 30), (380, 70), (430, 145), (470, 60), (620, 35), (760, 60), (860, 25),
    (960, 105), (1000, 35), (1130, 45), (1190, 30), (1235, 60), (1110, 85), (1245, 130),
    (1180, 200), (1085, 215), (1020, 245), (1005, 290), (1075, 300), (1185, 285), (1265, 320),
    (1300, 385), (1225, 425), (1180, 455), (1250, 482), (1330, 500), (1310, 570), (1365, 615),
    (1445, 655), (1495, 735), (1440, 780), (1370, 768), (1330, 830), (1280, 905), (1215, 965),
    (1190, 1010), (1110, 1000), (1060, 1060), (985, 1100), (945, 1150), (880, 1105), (830, 1080),
    (720, 1095), (690, 1025), (640, 995), (600, 1045), (540, 1090), (470, 1115), (430, 1160),
    (360, 1150), (330, 1080), (250, 1060), (160, 1010), (105, 920), (160, 850), (260, 820),
    (320, 760), (300, 712), (200, 690), (110, 690), (55, 640), (20, 560), (25, 475), (80, 445),
    (140, 430), (120, 380), (165, 320), (95, 280), (130, 220), (45, 165), (95, 105),
]

ISLANDS = [  # (cx, cy, rx, ry): the Brotherhood's archipelago, northern ice rocks, western rocks
    (1395, 300, 55, 30), (1470, 230, 30, 18), (1440, 400, 38, 24), (1500, 470, 26, 16),
    (1405, 540, 70, 40), (1495, 610, 30, 20), (1470, 700, 22, 14), (1340, 255, 18, 11),
    (1505, 330, 20, 14), (1385, 960, 34, 20), (1460, 900, 22, 14), (60, 700, 22, 14),
    (40, 420, 18, 12), (1290, 1060, 26, 16), (700, 0, 30, 14), (1080, -5, 24, 12),
]

LAKES = [(1060, 760, 34, 20), (470, 980, 26, 16), (880, 960, 30, 16), (330, 140, 22, 12)]

SUMMIT = (760, 440)  # the Crown: Tree, Source, Circle of the Oath, Stone Table

RIVERS = {  # name -> (points from the Source to the sea, meander amplitude)
    'Popielna': ([(745, 455), (650, 470), (540, 500), (420, 560), (330, 640), (305, 705)], 14),
    'Rzeka Świtu': ([(775, 455), (880, 445), (1000, 470), (1120, 470), (1215, 445)], 14),
    'Zimny Potok': ([(760, 425), (790, 380), (850, 330), (930, 300), (1010, 268)], 9),
    'Wielka Rzeka': ([(752, 470), (700, 540), (655, 620), (640, 700), (660, 800), (720, 900),
                      (830, 950), (960, 960), (1090, 975), (1195, 995)], 20),
}
TRIBUTARIES = [  # smaller rivers flowing into the big ones (or the sea)
    ([(470, 300), (450, 400), (430, 470), (440, 535)], 8),          # from the Horde's hills into Popielna
    ([(1050, 640), (1000, 700), (960, 800), (965, 955)], 9),        # through the Forest into the Great River
    ([(560, 860), (600, 900), (640, 980)], 7),                      # desert wadi to the southern gulf
    ([(1150, 560), (1180, 520), (1205, 470)], 6),                   # Dawn valley stream into the Dawn River
    ([(600, 180), (640, 240), (700, 260), (770, 300), (800, 360)], 7),  # glacier melt into the Cold Brook
    ([(1300, 650), (1250, 720), (1230, 820), (1270, 890)], 8),      # Forest river to the eastern sea
]

HERD_ROUTE = [(760, 1010), (735, 940), (770, 880), (880, 820), (960, 700), (930, 600),
              (850, 530), (775, 470)]

MOUNTAINS = [(750, 585), (790, 625), (745, 665), (795, 705), (750, 750), (805, 790), (765, 830), (815, 860)]  # a saddle
# separates the range from the Crown
VOLCANO = (215, 500)

# id (crest file), name, reference colour, crest position, land polygon
LANDS = [
    ('frost', 'Dwór Wiecznego Szronu', '#D3DEE8', (590, 130),
     [(150, 20), (1250, 20), (1235, 60), (1110, 85), (1245, 130), (1180, 200), (1040, 225),
      (880, 230), (700, 250), (520, 255), (330, 250), (170, 240), (95, 105)]),
    ('undead', 'Kurhany Umarłych', '#7F9C7A', (960, 268),
     [(560, 255), (880, 230), (1040, 225), (1020, 245), (1005, 290), (1075, 300), (960, 360),
      (840, 390), (790, 400), (720, 395), (650, 330)]),
    ('horde', 'Mroczna Horda', '#6E625A', (395, 370),  # ash, once a forest
     [(170, 240), (330, 250), (560, 255), (650, 330), (720, 395), (700, 482), (630, 520),
      (545, 555), (420, 600), (300, 640), (235, 690), (175, 655), (105, 640), (60, 560),
      (70, 500), (135, 470), (105, 400), (150, 330), (120, 270)]),
    ('dawn', 'Przymierze Świtu', '#2F8F4E', (1110, 395),
     [(1075, 300), (1185, 285), (1260, 320), (1295, 390), (1250, 440), (1265, 475), (1320, 505),
      (1300, 580), (1180, 600), (1040, 610), (900, 590), (845, 520), (800, 470), (840, 390), (960, 360)]),
    ('clans', 'Żelazny Klan', '#7C8896', (790, 735),  # in the range
     [(690, 490), (800, 470), (845, 520), (900, 590), (880, 700), (870, 820), (850, 880),
      (760, 870), (700, 820), (675, 690), (690, 580)]),
    ('sands', 'Pustynne Cesarstwo', '#D9A93C', (400, 880),
     [(235, 690), (300, 640), (420, 600), (545, 555), (565, 660), (630, 705), (675, 690), (700, 820),
      (720, 900), (640, 960), (560, 1080), (470, 1100), (420, 1150), (330, 1140), (300, 1075),
      (215, 1050), (140, 985), (95, 900), (150, 835), (105, 775), (185, 735)]),
    ('herds', 'Step Dzikiego Stada', '#D08A2E', (935, 1010),
     [(720, 900), (760, 870), (850, 880), (980, 870), (1110, 920), (1190, 1010), (1110, 1000),
      (1050, 1060), (960, 1085), (900, 1040), (840, 1035), (800, 1090), (690, 1100), (560, 1080), (640, 960)]),
    ('swarm', 'Rój Puszczy', '#8A8330', (1230, 710),
     [(900, 590), (1040, 610), (1180, 600), (1300, 580), (1345, 640), (1420, 700), (1450, 790),
      (1390, 850), (1330, 830), (1280, 905), (1215, 965), (1190, 1010), (1110, 920), (980, 870),
      (870, 820), (880, 700)]),
    ('free', 'Wolna Kompania', '#6B1A33', (585, 575),  # the Crossroads at the south-west foot of the Crown
     [(545, 555), (630, 520), (690, 490), (690, 580), (675, 690), (630, 705), (565, 660)]),
]
TIDES = ('tides', 'Bractwo\nPrzypływu', '#20927C', (1410, 330))  # among the islands
# the Brotherhood's waters: the archipelago and the beaches of the Dawn coast, not the Forest nor the southern sea
TIDES_SEA = [(1310, 225), (1525, 215), (1530, 625), (1485, 640), (1435, 598), (1365, 568),
             (1330, 545), (1345, 495), (1295, 448), (1325, 385), (1290, 315)]

BORDERS = [  # polylines between lands; the summit belongs to nobody, so they stop short of it
    [(120, 245), (330, 250), (560, 255), (700, 250), (880, 230), (1040, 225), (1060, 210)],  # Frost
    [(560, 255), (650, 330), (705, 385)],                                            # Undead / Horde
    [(820, 395), (960, 360), (1075, 300)],                                           # Undead / Dawn
    [(700, 482), (630, 520), (545, 555), (420, 600), (300, 640), (240, 688)],        # Horde / Company, Sands
    [(805, 485), (845, 520), (900, 590), (1040, 610), (1180, 600), (1300, 580)],     # Dawn / Swarm
    [(745, 495), (690, 580), (675, 690), (700, 820), (720, 900)],                   # Clan / Company, Sands
    [(545, 555), (565, 660), (630, 705), (675, 690)],                                # Company / Sands
    [(900, 590), (880, 700), (870, 820), (850, 880)],                                # Clan / Swarm
    [(720, 900), (760, 870), (850, 880), (980, 870), (1110, 920), (1190, 1005)],     # Herd north
    [(720, 900), (670, 960), (645, 1000)],                                           # Sands / Herd
]

PLACES = [  # (x, y, label, anchor side: r/l/b/t)
    (750, 408, 'Drzewo i Źródło', 'l'),
    (VOLCANO[0], VOLCANO[1] + 10, 'Wulkan Żaru', 'b'),
    (215, 700, 'Port', 'l'),
    (330, 235, 'Przełęcz Szronu', 'b'),
    (820, 120, 'Lodowy Tron', 'r'),
    (1045, 300, 'Kaplica Gości', 'r'),
    (790, 360, 'Wielka Latarnia', 'l'),
    (880, 395, 'Lodowiec z Sercem', 'r'),
    (1040, 530, 'Gaje młodych Drzew', 'r'),
    (790, 640, 'Wielka Kuźnia', 'r'),
    (945, 610, 'Ostoja', 'r'),
    (655, 675, 'Karczma Pod Sową', 'b'),
    (760, 1010, 'Kamień Deszczu', 'b'),
    (290, 960, 'Piramida z Lampą', 'b'),
    (520, 780, 'Wielka Wydma', 'b'),
    (1185, 990, 'Delta', 'l'),
    (1300, 470, 'Zatopione miasto', 'b'),
    (965, 860, 'Uśpiony olbrzym', 'r'),
    (1150, 800, 'Matecznik', 'b'),
]

ENGLISH = {
    'Dwór Wiecznego Szronu': 'Court of Everfrost', 'Kurhany Umarłych': 'Barrow Kingdom', 'Mroczna Horda': 'Dark Horde', 'Przymierze Świtu': 'Dawn Covenant',
    'Żelazny Klan': 'Iron Clan', 'Pustynne Cesarstwo': 'Desert Empire', 'Step Dzikiego Stada': 'Steppe of the Wild Herd', 'Rój Puszczy': 'Forest Swarm',
    'Wolna Kompania': 'Free Company', 'Bractwo\nPrzypływu': 'Brotherhood\nof the Tide', 'Korona Świata': 'Crown of the World',
    'Drzewo i Źródło': 'The Tree and the Source', 'Wulkan Żaru': 'Volcano of the Ember', 'Port': 'Port', 'Przełęcz Szronu': 'Frost Pass', 'Lodowy Tron': 'Ice Throne',
    'Kaplica Gości': "Guests' Chapel", 'Wielka Latarnia': 'Great Lantern', 'Lodowiec z Sercem': 'Glacier of the Heart', 'Gaje młodych Drzew': 'Groves of young Trees',
    'Wielka Kuźnia': 'Great Forge', 'Ostoja': 'Refuge', 'Karczma Pod Sową': 'Owl Tavern', 'Kamień Deszczu': 'Rain Stone', 'Piramida z Lampą': 'Pyramid of the Lamp',
    'Wielka Wydma': 'Great Dune', 'Delta': 'Delta', 'Zatopione miasto': 'Sunken city', 'Uśpiony olbrzym': 'Sleeping giant', 'Matecznik': 'Brood Chamber',
}

# ---------------------------------------------------------------- fit to the frame

S = 0.894
def T(p):
    return ((p[0] - 757) * S + 768, (p[1] - 592) * S + 577)


def fit():
    global COAST, ISLANDS, LAKES, SUMMIT, RIVERS, TRIBUTARIES, HERD_ROUTE, MOUNTAINS, VOLCANO
    global LANDS, TIDES, TIDES_SEA, BORDERS, PLACES
    COAST = [T(p) for p in COAST]
    ISLANDS = [(*T((x, y)), rx * S, ry * S) for x, y, rx, ry in ISLANDS]
    LAKES = [(*T((x, y)), rx * S, ry * S) for x, y, rx, ry in LAKES]
    SUMMIT, VOLCANO = T(SUMMIT), T(VOLCANO)
    RIVERS = {k: ([T(p) for p in pts], a) for k, (pts, a) in RIVERS.items()}
    TRIBUTARIES = [([T(p) for p in pts], a) for pts, a in TRIBUTARIES]
    HERD_ROUTE = [T(p) for p in HERD_ROUTE]
    MOUNTAINS = [T(p) for p in MOUNTAINS]
    LANDS = [(i, n, c, T(pos), [T(p) for p in poly]) for i, n, c, pos, poly in LANDS]
    TIDES = (*TIDES[:3], T(TIDES[3]))
    TIDES_SEA = [T(p) for p in TIDES_SEA]
    BORDERS = [[T(p) for p in b] for b in BORDERS]
    PLACES = [(*T((x, y)), t, side) for x, y, t, side in PLACES]


fit()

# ---------------------------------------------------------------- shapes


def rough(points, closed=True, depth=4, amp=0.18, seed=7):
    """Midpoint displacement: a hand-drawn line from a coarse one."""
    rnd = random.Random(seed)
    pts = list(points)
    for _ in range(depth):
        out = []
        n = len(pts) if closed else len(pts) - 1
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy)
            off = (rnd.random() - 0.5) * 2 * amp * d
            out += [a, ((a[0] + b[0]) / 2 - dy / (d or 1) * off, (a[1] + b[1]) / 2 + dx / (d or 1) * off)]
        if not closed:
            out.append(pts[-1])
        pts = out
        amp *= 0.62
    return pts


def blob(cx, cy, rx, ry, seed):
    rnd = random.Random(seed)
    base = [(cx + rx * math.cos(t) * (0.8 + 0.4 * rnd.random()), cy + ry * math.sin(t) * (0.8 + 0.4 * rnd.random()))
            for t in [i * math.tau / 9 for i in range(9)]]
    return rough(base, depth=3, amp=0.15, seed=seed)


def smooth_line(points, steps=8):
    """Catmull-Rom through the points."""
    p = [points[0]] + list(points) + [points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(steps):
            t = s / steps
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
                                    + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
    out.append(points[-1])
    return out


def meander(points, amp, seed):
    """A river course: dense smooth line + bends whose size and length grow downstream, never a regular wave."""
    rnd = random.Random(seed)
    line = smooth_line(points, steps=24)
    out, phase, s_prev = [], rnd.random() * math.tau, 0.0
    total = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(line, line[1:]))
    acc, wobble = 0.0, 0.0
    for i, (x, y) in enumerate(line):
        a, b = line[max(i - 1, 0)], line[min(i + 1, len(line) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        d = math.hypot(dx, dy) or 1
        if i:
            step = math.hypot(x - line[i - 1][0], y - line[i - 1][1])
            acc += step
            f = acc / total
            wavelength = 38 + 50 * f
            phase += step / wavelength * math.tau * (0.75 + 0.5 * rnd.random())
            wobble += (rnd.random() - 0.5) * 0.35
            wobble *= 0.97
        f = acc / total if total else 0
        taper = min(1.0, f * 6, (1 - f) * 10)
        off = amp * (0.45 + 0.9 * f) * taper * (math.sin(phase) + 0.35 * math.sin(2.3 * phase + 1) + wobble)
        out.append((x - dy / d * off, y + dx / d * off))
    return out


COAST_R = rough(COAST, depth=5, amp=0.24, seed=11)
ISLANDS_R = [blob(*isl, seed=100 + i) for i, isl in enumerate(ISLANDS)]
LAKES_R = [blob(*lk, seed=200 + i) for i, lk in enumerate(LAKES)]
RIVERS_R = {k: meander(p, a, 500 + i) for i, (k, (p, a)) in enumerate(RIVERS.items())}
TRIBS_R = [meander(p, a, 600 + i) for i, (p, a) in enumerate(TRIBUTARIES)]
CROWN_R = 82  # the summit ring belongs to nobody; borders that come near it end on it


def to_ring(b):
    sx, sy = SUMMIT
    out = list(b)
    for k in (0, -1):
        x, y = out[k]
        d = math.hypot(x - sx, y - sy)
        if d < 130:
            out[k] = (sx + (x - sx) / d * CROWN_R, sy + (y - sy) / d * CROWN_R)
    return out


BORDERS_R = [rough(to_ring(b), closed=False, depth=3, amp=0.12, seed=300 + i) for i, b in enumerate(BORDERS)]
CROWN_RING = [(SUMMIT[0] + CROWN_R * math.cos(t * math.tau / 72), SUMMIT[1] + CROWN_R * math.sin(t * math.tau / 72))
              for t in range(73)]
SEA_R = rough(TIDES_SEA, depth=3, amp=0.08, seed=400)


def hexrgb(h, a=255):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), a)


def dashed(d, line, colour, dash=13, gap=8, width=4):
    """A hand-inked dashed line (dashes follow the curve)."""
    period, acc, run = dash + gap, 0.0, []
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        seg = math.hypot(x1 - x0, y1 - y0)
        for k in range(max(1, int(seg / 2))):
            t = k / max(1, int(seg / 2))
            p = (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)
            if (acc + seg * t) % period < dash:
                run.append(p)
            elif run:
                if len(run) > 1:
                    d.line(run, fill=colour, width=width, joint='curve')
                run = []
        acc += seg
    if len(run) > 1:
        d.line(run, fill=colour, width=width, joint='curve')


def dotted(d, line, colour, r=2.6, gap=13):
    acc = 0.0
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        seg = math.hypot(x1 - x0, y1 - y0)
        t = (gap - acc % gap) % gap
        while t < seg:
            px, py = x0 + (x1 - x0) * t / seg, y0 + (y1 - y0) * t / seg
            d.ellipse([px - r, py - r, px + r, py + r], fill=colour)
            t += gap
        acc += seg


CREST_SIZE = 92


def crest_img(cid, size=CREST_SIZE):
    c = Image.open(ROOT / 'public/assets/cards/crests' / f'{cid}.png').convert('RGBA')
    c.thumbnail((size, size), Image.LANCZOS)
    return c


def all_crests():
    return [(i, pos) for i, _n, _c, pos, _p in LANDS] + [(TIDES[0], TIDES[3])]


# ---------------------------------------------------------------- reference for the painter

def make_ref(path):
    img = Image.new('RGBA', (W, H), hexrgb('#5f9fbf'))
    d = ImageDraw.Draw(img)
    d.polygon(COAST_R, fill=hexrgb('#e3d3a6'))
    for isl in ISLANDS_R:
        d.polygon(isl, fill=hexrgb('#e3d3a6'))
    fields = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fields)
    for _i, _n, col, _pos, poly in LANDS:
        fd.polygon(poly, fill=hexrgb(col, 215))
    fields = fields.filter(ImageFilter.GaussianBlur(16))
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(COAST_R, fill=255)
    img.paste(fields, (0, 0), ImageChops.multiply(fields.split()[3], mask))
    d = ImageDraw.Draw(img)
    for lk in LAKES_R:
        d.polygon(lk, fill=hexrgb('#5f9fbf'))
    for ln in TRIBS_R:
        d.line(ln, fill=hexrgb('#3f7fa8'), width=3, joint='curve')
    for ln in RIVERS_R.values():
        d.line(ln, fill=hexrgb('#3f7fa8'), width=6, joint='curve')
    for x, y in MOUNTAINS:
        d.polygon([(x - 27, y + 22), (x, y - 24), (x + 27, y + 22)], fill=hexrgb('#8d8478'))
    sx, sy = SUMMIT
    d.polygon([(sx - 58, sy + 52), (sx, sy - 70), (sx + 58, sy + 52)], fill=hexrgb('#9c917f'))  # tall, lone peak
    d.polygon([(sx - 26, sy - 15), (sx, sy - 70), (sx + 26, sy - 15), (sx + 10, sy - 24), (sx - 4, sy - 12),
               (sx - 14, sy - 22)], fill=hexrgb('#ffffff'))                                        # snow cap
    d.ellipse([sx - 16, sy - 96, sx + 16, sy - 64], fill=hexrgb('#9fe6f0'))
    vx, vy = VOLCANO
    d.polygon([(vx - 54, vy + 40), (vx - 9, vy - 36), (vx + 9, vy - 36), (vx + 54, vy + 40)], fill=hexrgb('#3a2a26'))
    d.ellipse([vx - 8, vy - 42, vx + 8, vy - 30], fill=hexrgb('#e2531c'))
    for ln in BORDERS_R:
        dashed(d, ln, hexrgb('#3a1d14'))
    dashed(d, CROWN_RING, hexrgb('#3a1d14'))
    dashed(d, SEA_R + [SEA_R[0]], hexrgb('#123f38'))
    for x, y, _t, _s in PLACES:
        d.ellipse([x - 6, y - 6, x + 6, y + 6], outline=hexrgb('#2a1a10'), width=3, fill=hexrgb('#b8342a'))
    for cid, (x, y) in all_crests():
        c = crest_img(cid)
        img.alpha_composite(c, (int(x - c.width / 2), int(y - c.height / 2)))
    img.convert('RGB').save(path)


# ---------------------------------------------------------------- lettering on the painted map

INK = (58, 34, 18)


def ink_text(layer_ink, layer_halo, xy, text, f, anchor, s=1):
    x, y = xy[0] * s, xy[1] * s
    for k, line in enumerate(text.split('\n')):  # one line at a time: old Pillow has no anchors for multiline
        p = (x, y + k * f.size * 1.05)
        ImageDraw.Draw(layer_halo).text(p, line, font=f, anchor=anchor, fill=(246, 234, 204, 255), stroke_width=round(5 * s),
                                        stroke_fill=(246, 234, 204, 255))
        ImageDraw.Draw(layer_ink).text(p, line, font=f, anchor=anchor, fill=INK + (255,))


def make_base(src, dst):
    Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS).save(dst, 'WEBP', quality=82, method=6)


def make_napisy(src, dst, words=None, s=1):
    """Letter the painted map. s > 1: the same layout on an enlarged painting, the lettering drawn at full
    sharpness (for the book PDF)."""
    say = lambda t: words[t] if words else t  # a missing translation stops the script
    img = Image.open(src).convert('RGBA').resize((W * s, H * s), Image.LANCZOS)
    ink = Image.new('RGBA', (W * s, H * s), (0, 0, 0, 0))
    halo = Image.new('RGBA', (W * s, H * s), (0, 0, 0, 0))
    big = ImageFont.truetype(str(FONTS / 'EagleLake-Regular.ttf'), 25 * s)
    crown = ImageFont.truetype(str(FONTS / 'EagleLake-Regular.ttf'), 19 * s)
    small = ImageFont.truetype(str(FONTS / 'EagleLake-Regular.ttf'), 14 * s)
    names = {i: n for i, n, _c, _p, _poly in LANDS}
    names[TIDES[0]] = TIDES[1]
    for cid, (x, y) in all_crests():
        ink_text(ink, halo, (x, y + CREST_SIZE / 2 + 4), say(names[cid]), big, 'mt', s)
    sx, sy = SUMMIT
    ink_text(ink, halo, (sx, sy + 36), say('Korona Świata'), crown, 'mt', s)  # inside the ring
    off = {'r': ((11, 0), 'lm'), 'l': ((-11, 0), 'rm'), 'b': ((0, 10), 'mt'), 't': ((0, -10), 'mb')}
    for x, y, t, side in PLACES:
        (dx, dy), anchor = off[side]
        ink_text(ink, halo, (x + dx, y + dy), say(t), small, anchor, s)
    # the halo is a faint wash of parchment, the ink sinks into the paper (multiply), slightly soft
    halo = halo.filter(ImageFilter.GaussianBlur(4 * s))
    halo.putalpha(halo.split()[3].point(lambda a: int(a * 0.55)))
    img.alpha_composite(halo)
    ink = ink.filter(ImageFilter.GaussianBlur(0.5 * s))
    a = ink.split()[3].point(lambda v: int(v * 0.92))
    mult = ImageChops.multiply(img.convert('RGB'), Image.new('RGB', (W * s, H * s), INK))
    img = Image.composite(mult.convert('RGBA'), img, a)
    if s > 1:
        img.convert('RGB').save(dst, 'JPEG', quality=86, optimize=True, progressive=True)
    else:
        img.convert('RGB').save(dst, 'WEBP', quality=84, method=6)


# ---------------------------------------------------------------- schematic SVG

def pts_attr(pts):
    return ' '.join(f'{x:.0f},{y:.0f}' for x, y in pts)


def make_svg(path):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
         'font-family="Georgia, \'Times New Roman\', serif">',
         '  <!-- Schematic world map of Gleamroot (canon: docs/swiat/UNIWERSUM.md, section 10). '
         'Generated by scripts/assets/mapa_swiata.py: edit the script, not this file. -->',
         '  <defs><filter id="soft"><feGaussianBlur stdDeviation="16"/></filter>'
         f'<clipPath id="land"><polygon points="{pts_attr(COAST_R)}"/></clipPath>',
         '  <style>.land{font-size:21px;font-weight:bold;letter-spacing:1px;fill:#3b2f22;text-anchor:middle}'
         '.place{font-size:13px;fill:#2c241a}'
         '.river{fill:none;stroke:#4f8fb3;stroke-width:3.5;stroke-linejoin:round}'
         '.trib{fill:none;stroke:#4f8fb3;stroke-width:2}'
         '.route{fill:none;stroke:#8a5a1f;stroke-width:2.5;stroke-dasharray:8 6}'
         '.border{fill:none;stroke:#5a1f1f;stroke-width:2.5;stroke-dasharray:10 6}</style></defs>',
         f'  <rect width="{W}" height="{H}" fill="#a9cbd6"/>',
         f'  <polygon points="{pts_attr(COAST_R)}" fill="#e8dbb6" stroke="#6e5b3e" stroke-width="3"/>']
    o += [f'  <polygon points="{pts_attr(i)}" fill="#e8dbb6" stroke="#6e5b3e" stroke-width="2"/>' for i in ISLANDS_R]
    o.append('  <g clip-path="url(#land)"><g filter="url(#soft)" opacity="0.5">')
    o += [f'    <polygon points="{pts_attr(poly)}" fill="{col}"/>' for _i, _n, col, _pos, poly in LANDS]
    o.append('  </g></g>')
    o += [f'  <polygon points="{pts_attr(lk)}" fill="#a9cbd6" stroke="#6e5b3e" stroke-width="1.5"/>' for lk in LAKES_R]
    o += [f'  <polyline class="border" points="{pts_attr(b)}"/>' for b in BORDERS_R]
    o.append(f'  <polygon class="border" points="{pts_attr(SEA_R)}" style="stroke:#1f6f60"/>')
    o.append(f'  <polyline class="border" points="{pts_attr(CROWN_RING)}"/>')
    o += [f'  <polyline class="trib" points="{pts_attr(p)}"/>' for p in TRIBS_R]
    o += [f'  <polyline class="river" points="{pts_attr(p)}"/>' for p in RIVERS_R.values()]
    o.append(f'  <polyline class="route" points="{pts_attr(smooth_line(HERD_ROUTE))}"/>')
    o.append('  <g fill="#b8a888" stroke="#4a3d2c" stroke-width="2">')
    o += [f'    <path d="M{x - 24:.0f} {y + 20:.0f} L{x:.0f} {y - 20:.0f} L{x + 24:.0f} {y + 20:.0f} Z"/>' for x, y in MOUNTAINS]
    sx, sy = SUMMIT
    o.append(f'    <path d="M{sx - 64:.0f} {sy + 54:.0f} L{sx:.0f} {sy - 54:.0f} L{sx + 64:.0f} {sy + 54:.0f} Z" fill="#cbbd9c"/></g>')
    vx, vy = VOLCANO
    o.append(f'  <path d="M{vx - 40:.0f} {vy + 32:.0f} L{vx - 7:.0f} {vy - 27:.0f} L{vx + 7:.0f} {vy - 27:.0f} L{vx + 40:.0f} {vy + 32:.0f} Z" '
             'fill="#5a4038" stroke="#2c241a" stroke-width="2"/>')
    for _i, name, _c, (x, y), _p in LANDS + [(TIDES[0], TIDES[1], TIDES[2], TIDES[3], None)]:
        o.append(f'  <text class="land" x="{x:.0f}" y="{y + 8:.0f}">{name.replace(chr(10), " ").upper()}</text>')
    o.append(f'  <text class="land" x="{sx:.0f}" y="{sy + 84:.0f}" style="font-size:17px">KORONA ŚWIATA</text>')
    o.append('  <g class="place">')
    for x, y, t, side in PLACES:
        tx = x + 9 if side == 'r' else x - 9 if side == 'l' else x
        ty = y + 4 if side in 'rl' else y + 20 if side == 'b' else y - 10
        anchor = 'start' if side == 'r' else 'end' if side == 'l' else 'middle'
        o.append(f'    <circle cx="{x:.0f}" cy="{y:.0f}" r="5" fill="#b8342a" stroke="#2c241a"/>'
                 f'<text x="{tx:.0f}" y="{ty:.0f}" text-anchor="{anchor}">{t}</text>')
    o.append('  </g>')
    o.append('</svg>')
    path.write_text('\n'.join(o) + '\n', encoding='utf-8')


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'ref'
    if what == 'ref':
        (ROOT / '.tmp').mkdir(exist_ok=True)
        make_ref(ROOT / '.tmp/mapa_ref.png')
    elif what == 'svg':
        make_svg(ROOT / 'docs/grafika/mapa_swiata.svg')
    elif what == 'baza':
        make_base(Path(sys.argv[2]), ROOT / 'docs/grafika/mapa_swiata.webp')
    elif what == 'napisy':
        src = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'docs/grafika/mapa_swiata.webp'
        make_napisy(src, ROOT / 'docs/grafika/mapa_swiata_herby.webp')
    elif what == 'napisy-en':
        make_napisy(ROOT / 'docs/grafika/mapa_swiata.webp', ROOT / 'docs/grafika/mapa_swiata_herby_en.webp', ENGLISH)
