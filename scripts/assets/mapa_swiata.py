#!/usr/bin/env python3
"""World map of Gleamroot: one source of geometry for three pictures.

  python3 scripts/assets/mapa_swiata.py ref      -> .tmp/mapa_ref.png (reference for the painter model, no text)
  python3 scripts/assets/mapa_swiata.py svg      -> docs/grafika/mapa_swiata.svg (schematic with names)
  python3 scripts/assets/mapa_swiata.py baza P   -> docs/grafika/mapa_swiata.webp from the painter's PNG (Horde lands to ash)
  python3 scripts/assets/mapa_swiata.py herby    -> docs/grafika/mapa_swiata_herby.webp
                                                    (painted map + borders + crests + names)

Canon: docs/UNIWERSUM.md, section 10. Canvas 1536x1152 (the painter's output size).
"""
import math
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
W, H = 1536, 1152

# ---------------------------------------------------------------- geometry

COAST = [  # coarse outline, clockwise from the north-west; the far north runs off the top edge
    (150, -20), (1190, -20), (1235, 60), (1110, 85), (1245, 130), (1180, 200), (1085, 215),
    (1020, 245), (1005, 290), (1075, 300), (1185, 285), (1265, 320), (1300, 385), (1225, 425),
    (1180, 455), (1250, 482), (1330, 500), (1310, 570), (1365, 615), (1445, 655), (1495, 735),
    (1440, 780), (1370, 768), (1330, 830), (1280, 905), (1215, 965), (1190, 1010), (1110, 1000),
    (1060, 1060), (985, 1100), (945, 1150), (880, 1105), (830, 1080), (720, 1095), (690, 1025),
    (640, 995), (600, 1045), (540, 1090), (470, 1115), (430, 1160), (360, 1150), (330, 1080),
    (250, 1060), (160, 1010), (105, 920), (160, 850), (260, 820), (320, 760), (300, 712),
    (200, 690), (110, 690), (55, 640), (20, 560), (25, 475), (80, 445), (140, 430), (120, 380),
    (165, 320), (95, 280), (130, 220), (45, 165), (95, 105), (170, 90),
]

ISLANDS = [  # (cx, cy, rx, ry) - the Brotherhood's archipelago and a few western rocks
    (1395, 300, 55, 30), (1470, 230, 30, 18), (1440, 400, 38, 24), (1500, 470, 26, 16),
    (1405, 540, 70, 40), (1495, 610, 30, 20), (1470, 700, 22, 14), (1340, 255, 18, 11),
    (1505, 330, 20, 14), (1385, 960, 34, 20), (1460, 900, 22, 14), (60, 700, 22, 14),
    (40, 420, 18, 12), (1290, 1060, 26, 16),
]

LAKES = [(1060, 760, 34, 20), (470, 980, 26, 16), (880, 960, 30, 16)]  # unnamed waters

SUMMIT = (760, 440)  # the Crown: Tree, Source, Circle of the Oath, Stone Table

RIVERS = {  # name -> points from the Source
    'Popielna': [(745, 455), (650, 470), (540, 500), (420, 560), (330, 640), (305, 705)],
    'Rzeka Świtu': [(775, 455), (880, 445), (1000, 470), (1120, 470), (1255, 460)],
    'Zimny Potok': [(760, 425), (790, 380), (850, 330), (930, 300), (1010, 268)],
    'Wielka Rzeka': [(752, 470), (700, 540), (655, 620), (640, 700), (660, 800), (720, 900),
                     (830, 950), (960, 960), (1090, 975), (1195, 995)],
}

HERD_ROUTE = [(760, 1010), (735, 940), (770, 880), (880, 820), (960, 700), (930, 600),
              (850, 530), (775, 470)]

MOUNTAINS = [  # the Clan range south of the Crown
    (735, 540), (780, 585), (740, 630), (790, 675), (745, 720), (800, 760), (760, 810), (815, 850),
]
VOLCANO = (215, 500)

LANDS = [  # id, crest file, name, sub, colour, crest position, fill polygon (soft colour field)
    ('frost', 'frost', 'DWÓR WIECZNEGO SZRONU', 'daleka północ, lodowce', '#C9D6E2', (720, 95),
     [(250, -20), (1190, -20), (1215, 70), (1150, 110), (1235, 150), (1170, 205), (1040, 225),
      (880, 230), (700, 250), (520, 255), (330, 250), (170, 240), (160, 150), (225, 90)]),
    ('undead', 'undead', 'KURHANY UMARŁYCH', 'północne zbocze', '#7F9C7A', (880, 295),
     [(560, 255), (880, 230), (1040, 225), (1020, 245), (1005, 290), (1075, 300), (960, 360),
      (840, 390), (790, 400), (720, 395), (650, 330)]),
    ('horde', 'horde', 'MROCZNA HORDA', 'popiół, dawniej las', '#B22234', (395, 370),
     [(170, 240), (330, 250), (560, 255), (650, 330), (720, 395), (705, 470), (630, 520),
      (560, 560), (420, 600), (300, 640), (235, 690), (175, 655), (105, 640), (60, 560),
      (70, 500), (135, 470), (105, 400), (150, 330), (120, 270)]),
    ('dawn', 'dawn', 'PRZYMIERZE ŚWITU', 'wschodnie zbocze, gaje do morza', '#2F8F4E', (1110, 395),
     [(1075, 300), (1185, 285), (1260, 320), (1295, 390), (1250, 440), (1265, 475), (1320, 505),
      (1300, 580), (1180, 600), (1040, 610), (900, 590), (845, 520), (800, 470), (840, 390),
      (960, 360)]),
    ('clans', 'clans', 'ŻELAZNY KLAN', 'pasmo, Wielka Kuźnia', '#7C8896', (900, 700),
     [(705, 490), (800, 470), (845, 520), (900, 590), (880, 700), (870, 820), (850, 880),
      (760, 870), (700, 820), (690, 700), (700, 580)]),
    ('sands', 'sands', 'PUSTYNNE CESARSTWO', 'oazy, piramida z Lampą', '#D9A93C', (420, 870),
     [(235, 690), (300, 640), (420, 600), (560, 560), (640, 620), (690, 700), (700, 820),
      (720, 900), (640, 960), (560, 1080), (470, 1100), (420, 1150), (330, 1140), (300, 1075),
      (215, 1050), (140, 985), (95, 900), (150, 835), (105, 775), (185, 735)]),
    ('herds', 'herds', 'STEP DZIKIEGO STADA', 'Kamień Deszczu', '#D08A2E', (930, 1010),
     [(720, 900), (760, 870), (850, 880), (980, 870), (1110, 920), (1190, 1010), (1110, 1000),
      (1050, 1060), (960, 1085), (900, 1040), (840, 1035), (800, 1090), (690, 1100), (560, 1080),
      (640, 960)]),
    ('swarm', 'swarm', 'PUSZCZA', 'Rój, Matecznik', '#8A8330', (1200, 740),
     [(900, 590), (1040, 610), (1180, 600), (1300, 580), (1345, 640), (1420, 700), (1450, 790),
      (1390, 850), (1330, 830), (1280, 905), (1215, 965), (1190, 1010), (1110, 920), (980, 870),
      (870, 820), (880, 700)]),
]
TIDES = ('tides', 'BRACTWO PRZYPŁYWU', 'morze i archipelag', '#20927C', (1385, 140))
TIDES_SEA = [(1300, 255), (1495, 255), (1495, 860), (1430, 860), (1375, 700), (1350, 520),
             (1335, 400), (1310, 320)]
COMPANY = ('free', 'WOLNA KOMPANIA', 'Rozstaje, Karczma Pod Sową, bez ziemi', '#6B1A33', (610, 600))

# borders between lands (polylines), drawn over the painting; the summit ring belongs to nobody
BORDERS = [
    [(120, 245), (330, 250), (560, 255), (700, 250), (880, 230), (1040, 225), (1060, 210)],  # Frost
    [(560, 255), (650, 330), (705, 385)],                                           # Undead / Horde
    [(820, 395), (960, 360), (1075, 300)],                                          # Undead / Dawn
    [(700, 482), (630, 520), (560, 560), (420, 600), (300, 640), (240, 688)],       # Horde / Sands
    [(805, 485), (845, 520), (900, 590), (1040, 610), (1180, 600), (1300, 580)],    # Dawn / Swarm
    [(745, 495), (700, 580), (690, 700), (700, 820), (720, 900)],                  # Clan / Sands
    [(900, 590), (880, 700), (870, 820), (850, 880)],                               # Clan / Swarm
    [(720, 900), (760, 870), (850, 880), (980, 870), (1110, 920), (1190, 1005)],    # Herd north
    [(720, 900), (670, 960), (645, 1000)],                                          # Sands / Herd
]

PLACES = [  # (x, y, text, dx, dy)
    (760, 440, 'Drzewo, Źródło, Krąg Przysięgi, Kamienny Stół', 26, -6),
    (VOLCANO[0], VOLCANO[1], 'wulkan z Żarem', -60, 44),
    (225, 700, 'Port, latarnia na skale', -170, -30),
    (330, 230, 'przełęcz Szronu', -50, 34),
    (1015, 262, 'Zatoka Gości, Kaplica Gości', 18, -16),
    (780, 370, 'dzwon, Wielka Latarnia', -190, -2),
    (900, 250, 'lodowiec nad świątynnym lasem', 14, 34),
    (1010, 520, 'gaje z młodymi Drzewami', 14, 6),
    (790, 640, 'Góra, Wielka Kuźnia', 14, 6),
    (940, 610, 'Ostoja', 12, 18),
    (760, 1010, 'Kamień Deszczu', 14, 22),
    (300, 960, 'piramida z Lampą, oazy', -60, 30),
    (1200, 990, 'delta Wielkiej Rzeki', -170, 40),
    (1300, 470, 'zatopione miasto', 14, 32),
    (960, 860, 'olbrzym na skraju Puszczy', 14, 34),
]


def rough(points, closed=True, depth=4, amp=0.18, seed=7):
    """Midpoint displacement: a hand-drawn coastline from a coarse polygon."""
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
            mx, my = (a[0] + b[0]) / 2 - dy / (d or 1) * off, (a[1] + b[1]) / 2 + dx / (d or 1) * off
            out += [a, (mx, my)]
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
    """Catmull-Rom through the points (rivers, route)."""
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


COAST_R = rough(COAST, depth=5, amp=0.24, seed=11)
ISLANDS_R = [blob(*isl, seed=100 + i) for i, isl in enumerate(ISLANDS)]
LAKES_R = [blob(*lk, seed=200 + i) for i, lk in enumerate(LAKES)]


def hexrgb(h, a=255):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), a)


# ---------------------------------------------------------------- reference for the painter

def make_ref(path):
    img = Image.new('RGBA', (W, H), hexrgb('#5f9fbf'))
    d = ImageDraw.Draw(img)
    d.polygon(COAST_R, fill=hexrgb('#e3d3a6'))
    for isl in ISLANDS_R:
        d.polygon(isl, fill=hexrgb('#e3d3a6'))
    # soft land colours, clipped to the land
    fields = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fields)
    for _id, _c, _n, _s, col, _p, poly in LANDS:
        fd.polygon(poly, fill=hexrgb(col, 200))
    fields = fields.filter(ImageFilter.GaussianBlur(22))
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(COAST_R, fill=255)
    img.paste(fields, (0, 0), Image.composite(fields, Image.new('RGBA', (W, H)), mask).split()[3])
    d = ImageDraw.Draw(img)
    for lk in LAKES_R:
        d.polygon(lk, fill=hexrgb('#5f9fbf'))
    for pts in RIVERS.values():
        d.line(smooth_line(pts), fill=hexrgb('#3f7fa8'), width=7, joint='curve')
    for x, y in MOUNTAINS:
        d.polygon([(x - 30, y + 24), (x, y - 26), (x + 30, y + 24)], fill=hexrgb('#8d8478'))
    sx, sy = SUMMIT
    d.polygon([(sx - 85, sy + 70), (sx, sy - 70), (sx + 85, sy + 70)], fill=hexrgb('#a59a88'))
    d.ellipse([sx - 22, sy - 100, sx + 22, sy - 56], fill=hexrgb('#9fe6f0'))
    vx, vy = VOLCANO
    d.polygon([(vx - 60, vy + 45), (vx - 10, vy - 40), (vx + 10, vy - 40), (vx + 60, vy + 45)], fill=hexrgb('#4a3530'))
    img.convert('RGB').save(path)


# ---------------------------------------------------------------- schematic SVG

def pts_attr(pts):
    return ' '.join(f'{x:.0f},{y:.0f}' for x, y in pts)


def make_svg(path):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
         'font-family="Georgia, \'Times New Roman\', serif">',
         '  <!-- Schematic world map of Gleamroot (canon: docs/UNIWERSUM.md, section 10). '
         'Generated by scripts/assets/mapa_swiata.py: edit the script, not this file. -->',
         '  <defs><filter id="soft"><feGaussianBlur stdDeviation="20"/></filter>'
         f'<clipPath id="land"><polygon points="{pts_attr(COAST_R)}"/></clipPath>',
         '  <style>.land{font-size:22px;font-weight:bold;letter-spacing:2px;fill:#3b2f22;text-anchor:middle}'
         '.sub{font-size:14px;font-style:italic;fill:#4a3d2c;text-anchor:middle}.place{font-size:13px;fill:#2c241a}'
         '.river{fill:none;stroke:#4f8fb3;stroke-width:4;stroke-linecap:round}'
         '.route{fill:none;stroke:#8a5a1f;stroke-width:2.5;stroke-dasharray:8 6}'
         '.border{fill:none;stroke:#5a1f1f;stroke-width:2.5;stroke-dasharray:3 5;stroke-linecap:round}</style></defs>',
         f'  <rect width="{W}" height="{H}" fill="#a9cbd6"/>',
         f'  <polygon points="{pts_attr(COAST_R)}" fill="#e8dbb6" stroke="#6e5b3e" stroke-width="3"/>']
    o += [f'  <polygon points="{pts_attr(i)}" fill="#e8dbb6" stroke="#6e5b3e" stroke-width="2"/>' for i in ISLANDS_R]
    o.append('  <g clip-path="url(#land)"><g filter="url(#soft)" opacity="0.5">')
    o += [f'    <polygon points="{pts_attr(poly)}" fill="{col}"/>' for _i, _c, _n, _s, col, _p, poly in LANDS]
    o.append('  </g></g>')
    o.append(f'  <polygon points="{pts_attr(TIDES_SEA)}" fill="{TIDES[3]}" opacity="0.15"/>')
    o += [f'  <polygon points="{pts_attr(lk)}" fill="#a9cbd6" stroke="#6e5b3e" stroke-width="1.5"/>' for lk in LAKES_R]
    o += [f'  <polyline class="border" points="{pts_attr(rough(b, closed=False, depth=3, amp=0.12, seed=300 + i))}"/>'
          for i, b in enumerate(BORDERS)]
    o += [f'  <polyline class="river" points="{pts_attr(smooth_line(p))}"/>' for p in RIVERS.values()]
    o.append(f'  <polyline class="route" points="{pts_attr(smooth_line(HERD_ROUTE))}"/>')
    o.append('  <g fill="#b8a888" stroke="#4a3d2c" stroke-width="2">')
    o += [f'    <path d="M{x - 26} {y + 22} L{x} {y - 22} L{x + 26} {y + 22} Z"/>' for x, y in MOUNTAINS]
    sx, sy = SUMMIT
    o.append(f'    <path d="M{sx - 70} {sy + 60} L{sx} {sy - 60} L{sx + 70} {sy + 60} Z" fill="#cbbd9c"/></g>')
    vx, vy = VOLCANO
    o.append(f'  <path d="M{vx - 45} {vy + 35} L{vx - 8} {vy - 30} L{vx + 8} {vy - 30} L{vx + 45} {vy + 35} Z" '
             'fill="#5a4038" stroke="#2c241a" stroke-width="2"/>')
    o.append(f'  <circle cx="{sx}" cy="{sy - 70}" r="16" fill="#7fd6c4" stroke="#2c6e60" stroke-width="2"/>')
    for _i, _c, name, sub, _col, (x, y), _p in LANDS + [(TIDES[0], None, TIDES[1], TIDES[2], TIDES[3], TIDES[4], None),
                                                         (COMPANY[0], None, COMPANY[1], COMPANY[2], COMPANY[3], COMPANY[4], None)]:
        o.append(f'  <text class="land" x="{x}" y="{y + 60}">{name}</text><text class="sub" x="{x}" y="{y + 80}">{sub}</text>')
    o.append('  <g class="place">')
    for x, y, t, dx, dy in PLACES:
        o.append(f'    <circle cx="{x}" cy="{y}" r="5" fill="#2c241a"/><text x="{x + dx}" y="{y + dy}">{t}</text>')
    o.append('  </g>')
    o.append(f'  <text class="land" x="{sx}" y="{sy + 95}" style="font-size:17px">KORONA ŚWIATA</text>')
    o.append('</svg>')
    path.write_text('\n'.join(o) + '\n', encoding='utf-8')


# ---------------------------------------------------------------- painted map + borders + crests

def font(size, bold=True, italic=False):
    name = 'LiberationSerif-' + ('BoldItalic' if bold and italic else 'Bold' if bold else 'Italic' if italic else 'Regular')
    return ImageFont.truetype(f'/usr/share/fonts/truetype/liberation/{name}.ttf', size)


def label(d, x, y, text, f, fill=(52, 36, 20, 255)):
    d.text((x, y), text, font=f, fill=fill, anchor='mt', stroke_width=3, stroke_fill=(244, 232, 200, 235))


def crest(img, d, cid, name, sub, col, pos, size=84):
    x, y = pos
    c = Image.open(ROOT / 'public/assets/cards/crests' / f'{cid}.png').convert('RGBA')
    c.thumbnail((size, size), Image.LANCZOS)
    shadow = Image.new('RGBA', c.size, (0, 0, 0, 0))
    shadow.putalpha(c.split()[3].point(lambda a: a * 0.5))
    shadow = shadow.filter(ImageFilter.GaussianBlur(4))
    img.alpha_composite(shadow, (int(x - c.width / 2 + 3), int(y - c.height / 2 + 4)))
    img.alpha_composite(c, (int(x - c.width / 2), int(y - c.height / 2)))
    label(d, x, y + c.height / 2 + 2, name, font(19), fill=hexrgb(col) if col in ('#6B1A33', '#B22234') else (52, 36, 20, 255))
    label(d, x, y + c.height / 2 + 24, sub, font(14, bold=False, italic=True))


def make_base(src, dst):
    """Painted map -> docs webp; the Horde's lands are ash (canon), not red earth: desaturate them."""
    img = Image.open(src).convert('RGB').resize((W, H), Image.LANCZOS)
    poly = next(l[6] for l in LANDS if l[0] == 'horde')
    mask = Image.new('L', (W, H), 0)
    ImageDraw.Draw(mask).polygon(poly, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(30))
    from PIL import ImageEnhance
    ash = ImageEnhance.Color(img).enhance(0.28)
    ash = Image.blend(ash, Image.new('RGB', (W, H), (110, 98, 88)), 0.12)
    img.paste(ash, (0, 0), mask)
    img.save(dst, 'WEBP', quality=82, method=6)


def make_herby(src, dst):
    img = Image.open(src).convert('RGBA').resize((W, H), Image.LANCZOS)
    # borders: a soft dark band under a dotted ink line, like an old atlas
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(band)
    lines = [rough(b, closed=False, depth=3, amp=0.12, seed=300 + i) for i, b in enumerate(BORDERS)]
    for ln in lines:
        bd.line(ln, fill=(90, 25, 25, 110), width=9, joint='curve')
    sea = rough(TIDES_SEA, depth=3, amp=0.08, seed=400)
    bd.line(sea + [sea[0]], fill=(20, 110, 95, 120), width=7, joint='curve')
    img.alpha_composite(band.filter(ImageFilter.GaussianBlur(3)))
    d = ImageDraw.Draw(img)
    for ln in lines + [sea + [sea[0]]]:
        acc = 0.0
        for (x0, y0), (x1, y1) in zip(ln, ln[1:]):
            seg = math.hypot(x1 - x0, y1 - y0)
            t = 0.0
            while t < seg:
                if (acc + t) % 14 < 7:
                    px, py = x0 + (x1 - x0) * t / seg, y0 + (y1 - y0) * t / seg
                    d.ellipse([px - 2.2, py - 2.2, px + 2.2, py + 2.2], fill=(60, 20, 15, 235))
                t += 3.5
            acc += seg
    for cid, cf, name, sub, col, pos, _p in LANDS:
        crest(img, d, cf, name, sub, col, pos)
    crest(img, d, TIDES[0], *TIDES[1:])
    crest(img, d, COMPANY[0], *COMPANY[1:], size=64)
    sx, sy = SUMMIT
    label(d, sx, sy + 78, 'KORONA ŚWIATA', font(18))
    label(d, sx, sy + 98, 'szczyt niczyj', font(14, bold=False, italic=True))
    img.convert('RGB').save(dst, 'WEBP', quality=82, method=6)


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'ref'
    if what == 'ref':
        (ROOT / '.tmp').mkdir(exist_ok=True)
        make_ref(ROOT / '.tmp/mapa_ref.png')
    elif what == 'svg':
        make_svg(ROOT / 'docs/grafika/mapa_swiata.svg')
    elif what == 'baza':
        make_base(Path(sys.argv[2]), ROOT / 'docs/grafika/mapa_swiata.webp')
    elif what == 'herby':
        src = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'docs/grafika/mapa_swiata.webp'
        make_herby(src, ROOT / 'docs/grafika/mapa_swiata_herby.webp')
