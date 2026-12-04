from PIL import Image, ImageDraw
from pathlib import Path
root=Path(__file__).resolve().parents[2]
gen=root/'assets/avatar/layers/source'
out=root/'assets/avatar/layers'; out.mkdir(parents=True,exist_ok=True)
size=(1024,1536)
body=Image.open(root/'assets/avatar/concepts/fabian-approved-body-reference.png').convert('RGBA')
hair=Image.open(gen/'hair-generated.png').convert('RGBA')
outfit=Image.open(gen/'outfit-generated.png').convert('RGBA')
boots=Image.open(gen/'boots-generated.png').convert('RGBA')
# Remove weak residual alpha from generator halos while preserving antialiased artwork.
def clean(im):
 a=im.getchannel('A').point(lambda x: 0 if x<100 else min(255,round((x-100)*255/155)))
 im.putalpha(a);return im
body=clean(body);outfit=clean(outfit);hair=clean(hair);boots=clean(boots)
# Register the hair's crown and face opening to the master head.
hair=hair.resize((614,922),Image.Resampling.LANCZOS)
front=Image.new('RGBA',size);front.alpha_composite(hair,(205,12))
back=Image.new('RGBA',size); back.alpha_composite(front)
# Behind the body, retain the lower lengths and remove the crown.
back_alpha=back.getchannel('A'); back_alpha.paste(0,(0,0,1024,180)); back.putalpha(back_alpha)
for name,im in [('body',body),('hair-front',front),('hair-back',back),('outfit',outfit),('boots',boots)]:im.save(out/(name+'.png'),optimize=True)
composite=Image.new('RGBA',size);composite.alpha_composite(body);composite.alpha_composite(outfit);composite.alpha_composite(boots);composite.alpha_composite(front)
thumbs=[]
for name,im in [('body',body),('hair front',front),('outfit',outfit),('composite',composite)]:
 bg=Image.new('RGBA',size,'#ded5ea');bg.alpha_composite(im);bg.thumbnail((256,384));thumbs.append((name,bg))
sheet=Image.new('RGB',(1024,420),'#f6effa');draw=ImageDraw.Draw(sheet)
for n,(name,im) in enumerate(thumbs):sheet.paste(im,(n*256,25));draw.text((n*256+8,5),name,fill='#292035')
sheet.save(root/'assets/avatar/concepts/layer-contact-sheet.png')
