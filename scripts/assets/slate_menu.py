"""Navy panel texture for every screen without a faction (menu, setup, online), recoloured from ui/slate.jpg (0 CU):
ui/slate_menu.jpg, and ui/slate_menu_szklo.webp at 85% opacity for the glass frames.
Also ui/cloth_menu.jpg, the cloth of the main buttons there (from ui/cloth_g.jpg), in the tone of the ribbon wstazka_b.webp.
Usage: python3 scripts/assets/slate_menu.py
"""
from PIL import Image, ImageStat

UI = 'public/assets/ui'
NAVY = (22, 37, 66)  # the mean colour; no faction has navy (docs/frakcje/BARWY.md)
OPACITY = 0.85
CLOTH = (22, 50, 112)  # brighter than the panels, so that a button stands out


def tint(name, colour):
    grey = Image.open(f'{UI}/{name}').convert('L')
    mean = ImageStat.Stat(grey).mean[0]
    return Image.merge('RGB', [grey.point([min(255, round(v / mean * c)) for v in range(256)]) for c in colour])


tint('cloth_g.jpg', CLOTH).save(f'{UI}/cloth_menu.jpg', quality=90)
navy = tint('slate.jpg', NAVY)
navy.save(f'{UI}/slate_menu.jpg', quality=86, optimize=True)
navy.putalpha(round(255 * OPACITY))
navy.save(f'{UI}/slate_menu_szklo.webp', quality=82, method=6)
