#!/usr/bin/env python3
"""Paints each faction's own emblem (cut from cards/crests/<id>.png) onto the banners of its level-2 settlement wall
(public/assets/osady/town/<id>/walls2.webp). Before this, the banners carried generic glyphs (the Free Company wall was a
copy of the Herds one). Reads the wall from git HEAD as the clean source: after this change is committed, take the original from the commit before it (edit the git show line).
Usage: python3 scripts/assets/mury_godla.py [id ...] [--debug]  (debug: writes .tmp/walls/dbg_<id>.png with boxes, changes nothing)"""
import subprocess, sys, io
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
# (cx, cy, w, h) in the 2048x400 wall picture: the cloth part of every banner. Tower and gate banners included.
B = {
 'herds': [(90,300,56,100),(396,300,56,100),(760,300,56,100),(1304,300,56,100),(1640,300,56,100),(1970,300,56,100),(890,330,40,80),(1184,330,40,80)],
 'free': [(90,296,56,100),(392,296,56,100),(772,296,56,100),(888,300,40,90),(1152,300,40,90),(1262,296,56,100),(1456,296,56,100),(1970,296,56,100)],
 'dawn': [(276,326,36,90),(572,326,36,90),(1504,326,36,90),(1808,326,36,90)],
 'horde': [(90,304,50,90),(344,322,50,94),(760,326,40,80),(1290,322,50,94),(1376,326,40,80),(1716,322,50,94),(1964,304,50,90)],
 'clans': [(70,280,36,80),(290,310,40,110),(590,312,60,130),(1460,312,60,130),(1756,310,40,110),(1970,280,36,80)],
 'tides': [(366,322,36,80),(626,322,36,80),(1430,322,36,80),(1710,322,36,80),(836,322,24,50),(1206,322,24,50)],
 'undead': [(294,304,44,130),(546,304,44,130),(786,304,44,130),(1260,304,44,130),(1496,304,44,130),(1754,304,44,130)],
 'frost': [(396,330,50,100),(756,330,50,100),(1304,330,50,100),(1646,330,50,100)],
 'sands': [(76,285,40,100),(400,290,40,100),(750,290,40,100),(904,290,40,100),(1144,290,40,100),(1302,290,40,100),(1656,290,40,100),(1970,285,40,100)],
 'swarm': [(330,315,60,150),(686,315,60,150),(1360,315,60,150),(1716,315,60,150)],
}

def emblem(fid):
    c = Image.open(ROOT / f'public/assets/cards/crests/{fid}.png').convert('RGBA').crop((105, 105, 320, 330))
    a = np.asarray(c).astype(float)
    cloth = np.median(a[..., :3].reshape(-1, 3), axis=0)
    d = np.sqrt(((a[..., :3] - cloth) ** 2).sum(-1))
    m = np.clip((d - 55) / 40, 0, 1) * (a[..., 3] / 255)
    yy, xx = np.mgrid[0:m.shape[0], 0:m.shape[1]]  # keep only the middle of the cloth: no frame corners, no cloth fringe
    rx, cy, ry = (.5, .5, .5) if fid == 'undead' else (.42, .52, .46)  # the barrow with its hanging lantern needs the whole height
    m *= (((xx - m.shape[1] / 2) / (m.shape[1] * rx)) ** 2 + ((yy - m.shape[0] * cy) / (m.shape[0] * ry)) ** 2 < 1)
    out = np.dstack([a[..., :3], m * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    return im.crop(im.getchannel('A').getbbox())

def paint(fid, debug=False):
    p = ROOT / f'public/assets/osady/town/{fid}/walls2.webp'
    src = Image.open(io.BytesIO(subprocess.run(['git', 'show', f'HEAD~1:public/assets/osady/town/{fid}/walls2.webp'], cwd=ROOT, capture_output=True, check=True).stdout)).convert('RGBA')
    im = src.copy(); em = emblem(fid)
    if debug:
        d = ImageDraw.Draw(im)
        for cx, cy, w, h in B[fid]: d.rectangle([cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2], outline=(255, 0, 255, 255), width=3)
        im.save(ROOT / f'.tmp/walls/dbg_{fid}.png'); return
    for cx, cy, w, h in B[fid]:
        x0, y0, x1, y1 = cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2
        box = np.asarray(src.crop((x0, y0, x1, y1))).astype(float)
        cloth = np.median(box[..., :3].reshape(-1, 3), axis=0)
        # wipe the old glyph in the middle of the cloth, keep the border and the fold shading
        d = np.sqrt(((box[..., :3] - cloth) ** 2).sum(-1))
        yy, xx = np.mgrid[0:box.shape[0], 0:box.shape[1]]
        inner = (abs(xx - box.shape[1] / 2) < box.shape[1] * .36) & (abs(yy - box.shape[0] * .46) < box.shape[0] * .36)
        glyph = Image.fromarray(((d > 28) & inner).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))
        g = np.asarray(glyph)[..., None] / 255.0
        shade = 1 + (box[..., :3].mean(-1, keepdims=True) - cloth.mean()) * 0 / 255
        fill = box.copy(); fill[..., :3] = cloth * shade
        box[..., :3] = box[..., :3] * (1 - g) + fill[..., :3] * g
        patch = Image.fromarray(box.astype(np.uint8), 'RGBA')
        s = min(w * .86 / em.width, h * .62 / em.height)
        e = em.resize((max(1, round(em.width * s)), max(1, round(em.height * s))), Image.LANCZOS)
        sh = Image.new('RGBA', e.size, (20, 8, 4, 255)); sh.putalpha(e.getchannel('A').filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
        patch.alpha_composite(sh, ((w - e.width) // 2, round(h * .46 - e.height / 2)))
        patch.alpha_composite(e, ((w - e.width) // 2, round(h * .46 - e.height / 2)))
        patch.putalpha(src.crop((x0, y0, x1, y1)).getchannel('A'))
        im.alpha_composite(patch, (x0, y0)) if False else im.paste(patch, (x0, y0))
    im.save(p, 'WEBP', quality=88, method=6)

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    for f in args or list(B): paint(f, '--debug' in sys.argv)
