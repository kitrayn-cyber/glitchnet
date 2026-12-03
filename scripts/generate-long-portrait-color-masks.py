"""Generate feature masks for the existing long-hair portrait (Pillow, NumPy)."""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
art=Path(__file__).resolve().parents[1]/'assets/avatar/art'
def read(name):
    return np.asarray(Image.open(art/name).convert('RGBA').resize((320,320), Image.Resampling.NEAREST)).astype(int)
def save(name, mask):
    image=Image.new('RGBA',(320,320),(255,255,255,0))
    image.putalpha(Image.fromarray(np.where(mask,255,0).astype('uint8')))
    image.save(art/name)
source=read('portrait-open.png'); guide=read('portrait-hair-mask.png')
r,g,b,a=source.transpose(2,0,1); y,x=np.indices((320,320))
# Follow the established hair guide and tint predicate; never let a skin mask
# claim a hair pixel that the renderer already recognizes.
hair=(guide[:,:,3]>=200)&(r>85)&(r>g*1.22)&(b>g+1)&(r>b*1.05)
# Exposed face, ear, neck, shoulders and chest. Bounds include skin edges, but
# do not include the outer hair/background or deep clothing areas.
region=Image.new('1',(320,320)); d=ImageDraw.Draw(region)
d.polygon([(162,65),(207,65),(228,92),(229,144),(214,166),(183,186),(150,178),(130,165),(126,135),(139,91)],fill=1)
d.polygon([(98,111),(122,109),(132,122),(132,148),(113,153),(99,140),(94,126)],fill=1)
d.polygon([(127,168),(184,169),(184,220),(123,220)],fill=1)
d.polygon([(57,235),(59,222),(65,216),(73,212),(81,210),(91,210),(100,213),(108,220),(114,230),(119,242),(120,254),(115,261),(99,258),(81,262),(60,271),(56,263)],fill=1)
d.polygon([(140,211),(183,211),(212,224),(250,228),(255,239),(255,270),(202,285),(141,284),(137,262)],fill=1)
region=np.asarray(region,dtype=bool)
shoulder=Image.new('1',(320,320)); d=ImageDraw.Draw(shoulder)
d.polygon([(57,235),(59,222),(65,216),(73,212),(81,210),(91,210),(100,213),(108,220),(114,230),(119,242),(120,254),(115,261),(99,258),(81,262),(60,271),(56,263)],fill=1)
shoulder=np.asarray(shoulder,dtype=bool)
def skin(data,blink=False):
    r,g,b,a=data.transpose(2,0,1)
    peach=(r>55)&(r>g*1.06)&(r>b*1.04)&(b<=g*1.12+2)
    ear=(x>=102)&(x<=122)&(y>=116)&(y<=144)&(r>65)&(r>g*1.08)&(r>b*1.03)&(b<=g*1.55+2)
    lip=(x>=177)&(x<=199)&(y>=149)&(y<=165)&(r>70)&(r>g*1.2)&(r>b*1.05)
    lid=((((x>=132)&(x<185))|((x>=198)&(x<237)))&(y>=108)&(y<133)&(r>65)&(r>g*1.1)&(r>b*1.02)&(b<=g*1.5)) if blink else False
    return region&(peach|ear|lip|lid)&(~hair|shoulder)&(a>0)
save('portrait-long-skin-mask.png',skin(source))
save('portrait-long-skin-mask-blink.png',skin(read('portrait-blink.png'),True))
eye_area=(((x>=140)&(x<179))|((x>=199)&(x<226)))&(y>=106)&(y<129)
save('portrait-long-eye-mask.png',eye_area&(b>r*1.12)&(b>g*1.06)&(b>75)&(r<175)&~hair&(a>0))
