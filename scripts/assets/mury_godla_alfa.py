"""Settlement wall banners with each faction's own emblem (17.12.2026), made in Scenario, not in code.
Per faction: GPT Image 2.6 Flare (medium, 10 CU) edits the old level-2 wall (flattened on the brown (60,45,30), 2048x400) with a mask over the
emblem on every banner and the faction crest (cards/crests/<id>.png) as the second reference. The result comes back letterboxed on a taller canvas
and slightly redrawn, so it replaces the whole wall; this script cuts it out and rebuilds the alpha from the brown background.
Usage: python3 scripts/assets/mury_godla_alfa.py <id> <model_output.png> <dest.webp> [col]   (col: dark stone walls, also fills columns)"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops
S='/tmp/claude-1000/s/229354047019/scratchpad/pilot/'
fid,outp,dest=sys.argv[1:4]
bgc=np.array([60,45,30])
o=Image.open(outp).convert('RGB'); rows=np.where(np.asarray(o.convert('L')).astype(float).mean(1)>8)[0]
y0=(rows.min()+rows.max()+1)//2-200
new=o.crop((0,y0,2048,y0+400))
a=np.asarray(new).astype(float)
d=np.sqrt(((a-bgc)**2).sum(-1))
m=(d>38).astype(np.uint8)*255
mi=Image.fromarray(m).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
from PIL import ImageDraw
fl=mi.copy()
for x in range(0,2048,16):
    if fl.getpixel((x,0))==0: ImageDraw.floodfill(fl,(x,0),128)
sol=fl.point(lambda v:0 if v==128 else 255)   # everything the background fill could not reach is wall
if len(sys.argv)>4 and sys.argv[4]=='col':
    # dark stone walls: also fill every column from the first solid pixel of a heavily cleaned mask down
    op=Image.fromarray(m).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(11))
    cum=np.maximum.accumulate(np.asarray(op)>0,axis=0)
    sol=Image.fromarray(np.maximum(np.asarray(sol),(cum*255).astype(np.uint8)))
mi2=sol.filter(ImageFilter.GaussianBlur(1.2))
res=new.convert('RGBA'); res.putalpha(mi2)
res.save(dest,'WEBP',quality=88,method=6)
b=Image.new('RGB',res.size,(70,70,70)); b.paste(res,(0,0),res); b.save(S+'whole_prev.png')
print('alpha mean',np.asarray(mi2).mean())
