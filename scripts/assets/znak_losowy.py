"""The ornate golden question mark of the "random" choices (faction, hero): the left one of the Scenario sheet (asset id in assets.json, "ui/losowy"),
without the pale haze round it. Usage: python3 scripts/assets/znak_losowy.py <sheet.png>  -> public/assets/ui/losowy.webp"""
import sys
from PIL import Image

sheet = Image.open(sys.argv[1]).convert('RGBA')
im = sheet.crop((0, 0, sheet.width // 2, sheet.height))
im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 120) * 255 / 130)))))
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
out = Image.new('RGBA', (im.height, im.height))
out.paste(im, ((im.height - im.width) // 2, 0))
out.resize((176, 176), Image.LANCZOS).save('public/assets/ui/losowy.webp', quality=90, method=6)
