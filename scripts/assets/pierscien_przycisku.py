"""The carved ring of the button medals (public/assets/ui/pierscien.webp): the rim of ui/wyjscie.webp with its painted middle cut out."""
from PIL import Image, ImageChops, ImageDraw
im = Image.open('public/assets/ui/wyjscie.webp').convert('RGBA')
n, r = im.width, 99 * 4
mask = Image.new('L', (n * 4, n * 4), 255)
ImageDraw.Draw(mask).ellipse((n * 2 - r, n * 2 - r, n * 2 + r, n * 2 + r), fill=0)
im.putalpha(ImageChops.multiply(im.getchannel('A'), mask.resize((n, n), Image.LANCZOS)))
im.resize((144, 144), Image.LANCZOS).save('public/assets/ui/pierscien.webp', quality=92)
