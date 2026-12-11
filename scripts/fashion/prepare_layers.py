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
hair=hair.resize((574,922),Image.Resampling.LANCZOS)
full_hair=Image.new('RGBA',size);full_hair.alpha_composite(hair,(225,12))
# Keep the crown, bangs and inner locks in front. Move only the outer lower
# locks behind the figure so they do not float over the shoulders or arms.
from PIL import ImageChops
split=Image.new('L',size); cut=ImageDraw.Draw(split)
cut.polygon([(0,260),(380,260),(386,350),(375,540),(0,620)],fill=255)
cut.polygon([(650,260),(1024,260),(1024,620),(650,540),(640,350)],fill=255)
original_alpha=full_hair.getchannel('A')
back_alpha=ImageChops.multiply(original_alpha,split)
front_alpha=ImageChops.subtract(original_alpha,back_alpha)
front=full_hair.copy();front.putalpha(front_alpha)
back=full_hair.copy();back.putalpha(back_alpha)
for name,im in [('body',body),('hair-front',front),('hair-back',back),('outfit',outfit),('boots',boots)]:im.save(out/(name+'.png'),optimize=True)
composite=Image.new('RGBA',size);composite.alpha_composite(back);composite.alpha_composite(body);composite.alpha_composite(outfit);composite.alpha_composite(boots);composite.alpha_composite(front)
thumbs=[]
for name,im in [('body',body),('hair front',front),('outfit',outfit),('composite',composite)]:
 bg=Image.new('RGBA',size,'#ded5ea');bg.alpha_composite(im);bg.thumbnail((256,384));thumbs.append((name,bg))
sheet=Image.new('RGB',(1024,420),'#f6effa');draw=ImageDraw.Draw(sheet)
for n,(name,im) in enumerate(thumbs):sheet.paste(im,(n*256,25));draw.text((n*256+8,5),name,fill='#292035')
sheet.save(root/'assets/avatar/concepts/layer-contact-sheet.png')
