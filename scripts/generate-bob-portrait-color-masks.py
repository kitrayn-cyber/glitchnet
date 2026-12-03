"""Rebuild masks against the fixed 320px bob portrait; requires Pillow and NumPy.

The annotated regions constrain which colors may be classified as skin or iris.
Review the generated overlays when changing the underlying portrait artwork.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np

root = Path(__file__).resolve().parents[1]
art = root / 'assets/avatar/art'
source = Image.open(art / 'portrait-bob-open.png').convert('RGBA').resize((320, 320), Image.Resampling.NEAREST)
a = np.asarray(source).astype(int)
r, g, b, alpha = a.transpose(2, 0, 1)
hair = np.asarray(Image.open(art / 'portrait-bob-hair-mask.png').convert('RGBA'))[:, :, 3].copy()
# The forehead/temple cut line must follow skin-colored pixels, not a straight
# polygon: preserve fine pink strands and move peach pixels out of the hair mask.
yy, xx = np.indices((320, 320))
hairline = (xx >= 129) & (xx <= 228) & (yy >= 90) & (yy <= 184)
skinlike = (r > 55) & (r > g * 1.08) & (g >= b - 1) & (r > b * 1.08)
hair[hairline & skinlike] = 0
# The right temple has a narrow strand against the face, below the lashes.
temple_strand = (xx >= 220) & (xx <= 228) & (yy >= 127) & (yy <= 178) & (r > 65) & (r > g * 1.15) & (b > g * 1.04) & (r > b * 1.04) & (alpha > 0)
hair[temple_strand] = 255

def save_alpha(name, data):
    out = Image.new('RGBA', (320, 320), (255, 255, 255, 0))
    out.putalpha(Image.fromarray(np.asarray(data, dtype='uint8')))
    out.save(art / name)

save_alpha('portrait-bob-hair-mask-v2.png', hair)
# Broad hand-annotated exposed skin areas; the source pixel test excludes
# neutral metal, dark outlines and cool-colored clothing within these areas.
region = Image.new('1', (320, 320)); d = ImageDraw.Draw(region)
d.polygon([(125, 90), (229, 90), (229, 144), (214, 166), (183, 186), (150, 178), (130, 165), (126, 135)], fill=1)
d.polygon([(98, 111), (122, 109), (132, 122), (132, 148), (113, 153), (99, 140), (94, 126)], fill=1)
d.polygon([(127, 168), (184, 169), (184, 220), (123, 220)], fill=1)
d.polygon([(48, 197), (260, 197), (260, 286), (48, 286)], fill=1)
# The lips are intentionally preserved, as are eyelashes and jewelry.
region = np.asarray(region, dtype=bool)
peach = (r > 55) & (r > g * 1.06) & (r > b * 1.04) & (b <= g * 1.12 + 2)
ear = (xx >= 102) & (xx <= 122) & (yy >= 116) & (yy <= 144)
ear_shade = ear & (r > 65) & (r > g * 1.08) & (r > b * 1.03) & (b <= g * 1.55 + 2)
# Tint the lip shading with the complexion while keeping dark outlines intact.
lip_shade = (xx >= 177) & (xx <= 199) & (yy >= 149) & (yy <= 165) & (r > 70) & (r > g * 1.2) & (r > b * 1.05)
skin = region & (peach | ear_shade | lip_shade) & (hair == 0) & (alpha > 0)
save_alpha('portrait-bob-skin-mask.png', np.where(skin, 255, 0))
closed = Image.open(art / 'portrait-bob-blink.png').convert('RGBA').resize((320, 320), Image.Resampling.NEAREST)
cr, cg, cb, ca = np.asarray(closed).astype(int).transpose(2, 0, 1)
closed_peach = (cr > 55) & (cr > cg * 1.06) & (cr > cb * 1.04) & (cb <= cg * 1.12 + 2)
closed_ear = ear & (cr > 65) & (cr > cg * 1.08) & (cr > cb * 1.03) & (cb <= cg * 1.55 + 2)
closed_eyelid = ((((xx >= 132) & (xx < 185)) | ((xx >= 198) & (xx < 237))) & (yy >= 108) & (yy < 133) & (cr > 65) & (cr > cg * 1.1) & (cr > cb * 1.02) & (cb <= cg * 1.5))
closed_lip = (xx >= 177) & (xx <= 199) & (yy >= 149) & (yy <= 165) & (cr > 70) & (cr > cg * 1.2) & (cr > cb * 1.05)
save_alpha('portrait-bob-skin-mask-blink.png', np.where(region & (closed_peach | closed_ear | closed_lip | closed_eyelid) & (hair == 0) & (ca > 0), 255, 0))
# Restrict iris coloring to the two eye areas, excluding lashes and jewelry.
eye_area = (((xx >= 140) & (xx < 179)) | ((xx >= 199) & (xx < 226))) & (yy >= 106) & (yy < 129)
blue = (b > r * 1.12) & (b > g * 1.06) & (b > 75) & (r < 175)
eye = eye_area & blue & (hair == 0) & (alpha > 0)
save_alpha('portrait-bob-eye-mask.png', np.where(eye, 255, 0))
