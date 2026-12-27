"""Navy panel texture for every screen without a faction (menu, setup, online), recoloured from ui/slate.jpg (0 CU):
ui/slate_menu.jpg, and ui/slate_menu_szklo.webp at 70% opacity for the glass frame of the first page.
Usage: python3 scripts/assets/slate_menu.py
"""
from PIL import Image, ImageStat

UI = 'public/assets/ui'
NAVY = (22, 37, 66)  # the mean colour; no faction has navy (docs/frakcje/BARWY.md)
OPACITY = 0.70

grey = Image.open(f'{UI}/slate.jpg').convert('L')
mean = ImageStat.Stat(grey).mean[0]
navy = Image.merge('RGB', [grey.point([min(255, round(v / mean * c)) for v in range(256)]) for c in NAVY])
navy.save(f'{UI}/slate_menu.jpg', quality=86, optimize=True)
navy.putalpha(round(255 * OPACITY))
navy.save(f'{UI}/slate_menu_szklo.webp', quality=82, method=6)
