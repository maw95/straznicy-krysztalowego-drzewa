#!/usr/bin/env python3
"""Touch-ups of the painted world map (22.12), after the masked repaint (.tmp/mapa_v5.png):
1. the Clan and Brotherhood crests, cut from the previous painting (.tmp/mapa_v4.png), pasted at their new places
   (the masked repaint removed them); 2. borders the painter lost, inked along the painted edges: the Free Company's
   land on all sides and the lower arc of the Crown's ring. Output: .tmp/mapa_v5c.png, then
   `mapa_swiata.py baza .tmp/mapa_v5c.png` and `mapa_swiata.py napisy`.
"""
import math
import sys
sys.argv = ['x']
sys.path.insert(0, 'scripts/assets')
import mapa_swiata as m
from PIL import Image, ImageChops, ImageDraw, ImageFilter
src = Image.open('.tmp/mapa_v4.png').convert('RGBA')
dst = Image.open('.tmp/mapa_v5.png').convert('RGBA')
for cid, old, new in (('clans', (900, 715), (790, 735)), ('tides', (1400, 165), (1410, 330))):
    c = m.crest_img(cid)
    a = Image.new('L', (c.width + 16, c.height + 16), 0)
    a.paste(c.split()[3], (8, 8))
    a = a.point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    ox, oy = m.T(old); nx, ny = m.T(new)
    box = (round(ox - a.width / 2), round(oy - a.height / 2))
    piece = src.crop((box[0], box[1], box[0] + a.width, box[1] + a.height))
    # a faint shadow like ink soaking around the banner
    sh = Image.new('RGBA', a.size, (40, 25, 15, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * 0.35))
    pos = (round(nx - a.width / 2), round(ny - a.height / 2))
    dst.alpha_composite(sh, (pos[0] + 2, pos[1] + 3))
    dst.paste(piece, pos, a)
img = dst.convert('RGB')
W, H = img.size
ink = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(ink)
sx, sy = m.SUMMIT
R = m.CROWN_R
arc = [(sx + R * math.cos(math.radians(a)), sy + R * math.sin(math.radians(a))) for a in range(5, 176, 2)]
# the painter put the Company's eastern edge on the river, west of the planned line: follow the painted edge
east = m.rough([(697, 482), (672, 522), (662, 580), (664, 625), (675, 660), (687, 692)], closed=False, depth=3, amp=0.08, seed=901)
south = m.rough([(493, 573), (545, 595), (595, 612), (640, 618), (664, 625)], closed=False, depth=3, amp=0.08, seed=902)
north = m.rough([(690, 462), (640, 476), (590, 484), (548, 505), (507, 527), (488, 556), (493, 573)], closed=False, depth=3, amp=0.08, seed=903)
for ln in (arc, east, south, north):
    m.dashed(d, ln, 255, dash=12, gap=7, width=3)
ink = ink.filter(ImageFilter.GaussianBlur(0.7)).point(lambda v: int(v * 0.9))
inkc = Image.new('RGB', (W, H), (40, 22, 12))
mult = ImageChops.multiply(img, inkc)
out = Image.composite(mult, img, ink)
out.save('.tmp/mapa_v5c.png')
