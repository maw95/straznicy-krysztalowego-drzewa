"""The bowstring of the Frost Page while it is drawn: a thin line gets lost when the background is cut out, so it is drawn here, behind the figure,
from the tips of the bow to the hand. Run once after `lokalne.py pack courtPage_a6 1 1 1 --drop B8,B9,B10,B11,B12 --clip atak`:
  ~/lokalne-wideo/venv/bin/python scripts/animacje/cieciwa.py"""
import json

from PIL import Image, ImageDraw

D = 'public/assets/jednostki/szronowy_paz/'
COLOUR, WIDTH, K = (196, 232, 226, 255), 1.7, 4
# frame: upper tip, hand (None = the string is straight), lower tip; in pixels of the clip's own frame
TOPS, LOW, CHIN = [250, 251, 252, 253, 254, 256, 257], (258, 247), (204, 117)
STRINGS = {4: ((243, 27), None, (290, 256)), 5: ((239, 21), (260, 124), (293, 246)), 6: ((237, 11), (252, 110), (291, 236)), 7: ((241, 9), (234, 111), (284, 237)),
           8: ((247, 11), (221, 114), (271, 240)), 9: ((251, 14), (209, 117), (263, 245)), **{10 + i: ((x, 14), CHIN, LOW) for i, x in enumerate(TOPS)}}
STRAY = {9: [(214, 20, 243, 108)], 10: [(214, 168, 250, 232), (240, 24, 248, 44)]}  # scraps of the painted string beside the new one

m = json.load(open(D + 'anim.json'))
w, h = m['boxes']['atak']['frame']
sheet = Image.open(D + 'atak.webp').convert('RGBA')
cols = sheet.width // w
for f, (a, hand, b) in STRINGS.items():
    x, y = f % cols * w, f // cols * h
    cell = sheet.crop((x, y, x + w, y + h))
    for box in STRAY.get(f, []):
        for px in range(box[0], box[2]):
            for py in range(box[1], box[3]):
                r, g, _, _ = cell.getpixel((px, py))
                if g > r + 4:  # the string is greenish, the sash beside it pink
                    cell.putpixel((px, py), (0, 0, 0, 0))
    big = Image.new('RGBA', (w * K, h * K), COLOUR[:3] + (0,))
    pts = [(px * K, py * K) for px, py in ([a, hand, b] if hand else [a, b])]
    ImageDraw.Draw(big).line(pts, COLOUR, round(WIDTH * K), joint='curve')
    line = big.resize((w, h), Image.LANCZOS)
    line.alpha_composite(cell)
    sheet.paste(line, (x, y))
sheet.save(D + 'atak.webp', quality=86, method=6)
