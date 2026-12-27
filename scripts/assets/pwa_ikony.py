# Builds the browser and PWA icons (public/pwa/) and the ornament of the START button (public/assets/ui/krysztal_oprawa.webp) from the crystal
# in its golden setting (scripts/assets/pwa_ikona_zrodlo.webp). Usage: python3 scripts/assets/pwa_ikony.py
from PIL import Image

src = Image.open('scripts/assets/pwa_ikona_zrodlo.webp').convert('RGBA')
# Only what is really visible (faint haze at the edge of the glow does not count).
emblem = src.crop(src.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())


def fitted(height):
    return emblem.resize((round(emblem.width * height / emblem.height), round(height)), Image.LANCZOS)


def night(size):
    """The dark blue ground with a glow in the middle, for the systems that want a full square."""
    glow = Image.radial_gradient('L').resize((size, size), Image.BICUBIC)
    return Image.composite(Image.new('RGBA', (size, size), '#071018'), Image.new('RGBA', (size, size), '#1d4a80'), glow.point(lambda v: min(255, round(v * 1.35))))


def icon(size, share, ground=False):
    out = night(size) if ground else Image.new('RGBA', (size, size), (0, 0, 0, 0))
    art = fitted(size * share)
    out.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return out.convert('RGB') if ground else out


# iOS paints transparent icons black, and a maskable icon may be cut to a circle of 80% of its size: these two stand on the ground.
for name, size, share, ground in [
    ('icon-32', 32, 1, False),
    ('icon-192', 192, 0.98, False),
    ('icon-512', 512, 0.98, False),
    ('apple-touch-icon', 180, 0.86, True),
    ('icon-maskable-512', 512, 0.74, True),
]:
    icon(size, share, ground).save(f'public/pwa/{name}.png', optimize=True)
fitted(200).save('public/assets/ui/krysztal_oprawa.webp', quality=88, method=6)
