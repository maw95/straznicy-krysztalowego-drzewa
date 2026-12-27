"""Main menu art: the cover (background) and the logo, from docs/grafika/okladka into public/assets/ui/.

Usage: python3 scripts/assets/menu.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'grafika', 'okladka')
OUT = os.path.join(ROOT, 'public', 'assets', 'ui')

if __name__ == '__main__':
    # The cover has no logo (the game lays its own over it), so one file serves both languages. The print keeps okladka.png (druk.py).
    cover = Image.open(os.path.join(SRC, 'okladka_2026-12-27.jpg')).convert('RGB')
    cover.save(os.path.join(OUT, 'cover.jpg'), quality=80, optimize=True, progressive=True)
    for src, dst in (('logo.png', 'logo.png'), ('logo_en.png', 'logo_en.png')):
        logo = Image.open(os.path.join(SRC, src)).convert('RGBA')
        logo = logo.crop(logo.split()[3].point(lambda v: 255 if v > 16 else 0).getbbox())
        logo.resize((720, round(720 * logo.height / logo.width)), Image.LANCZOS).save(os.path.join(OUT, dst), optimize=True)
    print('ok ->', OUT)
