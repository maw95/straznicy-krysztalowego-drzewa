"""WebP copies of the heavy PNG pictures the game shows (`LIGHT` in src/ui/common.tsx): card frames, crests, ability icons, the logo, the round track.
The PNG stays as the source for the scripts; after changing one run this script (tests/lightAssets.test.ts fails until then).
Usage: uv run --no-project --with pillow python scripts/assets/lekkie_webp.py   (only the changed ones; the hashes are in lekkie_webp.json)"""
import glob
import hashlib
import json
import os

from PIL import Image

ROOT = 'public/assets/'
LIST = 'scripts/assets/lekkie_webp.json'
FILES = sorted(f[len(ROOT):] for p in ('cards/abilities/*.png', 'cards/crests/*.png', 'cards/frames/*.png', 'ui/logo.png', 'ui/logo_en.png', 'ui/round_track.png') for f in glob.glob(ROOT + p))

done = json.load(open(LIST)) if os.path.exists(LIST) else {}
out, made = {}, 0
for f in FILES:
    src, dst = ROOT + f, ROOT + f[:-4] + '.webp'
    out[f] = hashlib.sha1(open(src, 'rb').read()).hexdigest()[:12]
    if done.get(f) != out[f] or not os.path.exists(dst):
        Image.open(src).convert('RGBA').save(dst, quality=90, alpha_quality=95, method=6)
        made += 1
json.dump(out, open(LIST, 'w'), indent=0)
size = lambda ext: sum(os.path.getsize(ROOT + f[:-4] + ext) for f in FILES) / 1e6
print(f'{made} made; {len(FILES)} pictures: {size(".png"):.1f} MB as PNG, {size(".webp"):.1f} MB as WebP')
