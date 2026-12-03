"""Generate spatial skin and iris masks for room sheets (Pillow and NumPy)."""
from pathlib import Path
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parents[1]/'assets/avatar/art'; W,H=600,656
def read(name):return np.asarray(Image.open(root/name).convert('RGBA').resize((W,H),Image.Resampling.NEAREST)).astype(int)
def save(name,mask):
 im=Image.new('RGBA',(W,H),(255,255,255,0));im.putalpha(Image.fromarray(np.where(mask,255,0).astype('uint8')));im.save(root/name)
y,x=np.indices((H,W)); lx=x%150; ly=y%164; row=y//164
for kind,base,closed,reference in [('bob','walk-bob-open.png','walk-bob-blink.png','walk-bob-hair-mask.png'),('long','walk-sheet.png','walk-blink.png','walk-hair-mask.png')]:
 original=read(base);guide=read(reference);r,g,b,a=original.transpose(2,0,1)
 # Normalize the x-coordinate to each row's first upper-body silhouette.
 # The source sheet drifts by ~14 pixels per frame; artwork registration
 # later corrects this without moving the masks away from their source pixels.
 lx=(x%150).astype(float)
 for rr in range(4):
  centers=[]
  for cc in range(4):
   xs=np.where(a[rr*164+10:rr*164+72,cc*150:(cc+1)*150]>=128)[1]
   centers.append((xs.min()+xs.max()+1)/2 if xs.size else 75)
  for cc in range(4):lx[rr*164:(rr+1)*164,cc*150:(cc+1)*150]+=centers[0]-centers[cc]
 hair=guide[:,:,3]>0 if kind=='bob' else (guide[:,:,3]>=200)&(r>85)&(r>g*1.22)&(b>g+1)&(r>b*1.05)
 # Areas move with each pose but remain within these cell-relative bounds.
 face=(row!=2)&(lx>=54)&(lx<=115)&(ly>=38)&(ly<=75)
 neck=(lx>=70)&(lx<=105)&(ly>=60)&(ly<=80)
 hands=(lx>=50)&(lx<=120)&(ly>=94)&(ly<=109)
 legs=(lx>=55)&(lx<=118)&(ly>=107)&(ly<=131)
 region=face|neck|hands|legs
 def skin(pixels):
  r,g,b,a=pixels.transpose(2,0,1)
  peach=(r>65)&(r>g*1.055)&(r>b*1.04)&(b<=g*1.16+2)
  return region&peach&~hair&(a>20)
 save('walk-'+kind+'-skin-mask.png',skin(original));save('walk-'+kind+'-skin-mask-blink.png',skin(read(closed)))
 eyezone=(row!=2)&(lx>=60)&(lx<=114)&(ly>=40)&(ly<=57)
 blue=(b>r*1.12)&(b>g*1.06)&(b>75)&(r<175)
 save('walk-'+kind+'-eye-mask.png',eyezone&blue&~hair&(a>20))
