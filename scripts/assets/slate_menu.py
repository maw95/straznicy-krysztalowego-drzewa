"""ui/cloth_menu.jpg, the cloth of the main buttons on every screen without a faction (menu, setup, online), recoloured from ui/cloth_g.jpg (0 CU) in the tone
of the ribbon wstazka_b.webp. The navy panels behind them (ui/slate_menu*.*) are made by tla_okien.py.
Usage: python3 scripts/assets/slate_menu.py
"""
from PIL import Image, ImageStat

UI = 'public/assets/ui'
CLOTH = (22, 50, 112)  # brighter than the panels, so that a button stands out


def tint(name, colour):
    grey = Image.open(f'{UI}/{name}').convert('L')
    mean = ImageStat.Stat(grey).mean[0]
    return Image.merge('RGB', [grey.point([min(255, round(v / mean * c)) for v in range(256)]) for c in colour])


tint('cloth_g.jpg', CLOTH).save(f'{UI}/cloth_menu.jpg', quality=90)
