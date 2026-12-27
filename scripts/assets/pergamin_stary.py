# Aged parchment with a torn, burnt edge as a 9-slice image, made locally (PIL only) from the game's own parchment texture.
import random
from PIL import Image, ImageFilter, ImageChops, ImageDraw
random.seed(7); N=720
def noise(c): return Image.frombytes('L',(c,c),bytes(random.randrange(256) for _ in range(c*c))).resize((N,N),Image.BICUBIC)
base=Image.open('public/assets/ui/parchment.jpg').convert('RGB').resize((N,N))
# A blurred rectangle plus noise, cut at a threshold, gives a ragged outline.
m=Image.new('L',(N,N),0); ImageDraw.Draw(m).rectangle((13,13,N-14,N-14),fill=255)
m=m.filter(ImageFilter.GaussianBlur(9))
n=Image.blend(Image.blend(noise(18),noise(60),.5),noise(170),.3)
r=ImageChops.add(m,n,1,-128)
a=r.point(lambda v:255 if v>118 else 0).filter(ImageFilter.GaussianBlur(.8))
inner=a.filter(ImageFilter.GaussianBlur(15)).point(lambda v:max(0,min(255,int((v-118)*1.95))))
near=a.filter(ImageFilter.GaussianBlur(4)).point(lambda v:max(0,min(255,int((v-118)*1.95))))
im=ImageChops.multiply(base,Image.new('RGB',(N,N),(250,236,208)))
st=noise(9).point(lambda v:225+v*30//255); im=ImageChops.multiply(im,Image.merge('RGB',(st,st,st)))
im=Image.composite(im,ImageChops.multiply(im,Image.new('RGB',(N,N),(205,150,86))),inner)
im=Image.composite(im,Image.new('RGB',(N,N),(66,34,12)),near)
im.putalpha(a); im.save('public/assets/ui/pergamin_stary.webp',quality=90)
