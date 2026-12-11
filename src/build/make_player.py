"""Make a player's four card files from a photo and a mask.
usage: make_player.py PHOTO MASK KEY OUTDIR
mask: white = background (foil), black = player (gloss). Same size as the photo.
writes KEY-card.jpg, KEY-cut.webp, KEY-cut-hd.webp (full size, for the TV), KEY-outline.png, KEY-foil-mask.png, KEY-player-mask.png, KEY-cutout.png (full-size cut-out to touch up)"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops

photo_p, mask_p, key, out = sys.argv[1:5]
CW, CH = 1128, 1632          # card photo size
MW = 760                     # mask/outline width
CUT_W, CUT_H, CUT_SRC_H = 419, 440, 1184   # cut-out: full card width, from just above the head

def fit(im, w, h):
    """scale to cover w x h, crop centre"""
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((l, t, l + w, t + h))

photo = fit(Image.open(photo_p).convert('RGB'), CW, CH)
m = Image.open(mask_p)
if m.mode in ('RGBA', 'LA'):   # transparent areas count as background
    bg = Image.new('RGBA', m.size, (255, 255, 255, 255)); bg.alpha_composite(m.convert('RGBA')); m = bg
mask = fit(m.convert('L'), CW, CH)          # 255 = background, 0 = player
player = ImageChops.invert(mask)            # 255 = player

# the card's masks fill the player in below the name line: whatever is under the name counts as the player
# down to the bottom, so nothing looks cut off low on the card (the cut-outs themselves stay true)
FILL_Y, FADE_Y0, FADE_Y1 = 0.58, 0.50, 0.66   # fractions of the photo height
pa = np.array(player); y = int(CH * FILL_Y)
hit = pa[y:] >= 128
first = np.where(hit.any(0), hit.argmax(0), CH)   # first player row at or below the line, per column
rows = np.arange(CH - y)[:, None]
pa[y:] = np.where(rows >= first[None, :], 255, pa[y:])
cardp = Image.fromarray(pa)                 # 255 = player, for the masks and outline
mask = ImageChops.invert(cardp)

# 1. card photo
photo.save(f'{out}/{key}-card.jpg', quality=88, optimize=True, progressive=True)
import card_webp; card_webp.write(photo, f'{out}/{key}')   # fast copies the site loads

# 2. foil mask (white with alpha = background), 760 wide, quantised like the originals
mh = round(CH * MW / CW)
fa = mask.resize((MW, mh), Image.LANCZOS).point(lambda v: min(255, (v // 8) * 8 + (7 if v >= 248 else 0)))
Image.merge('LA', (Image.new('L', (MW, mh), 255), fa)).save(f'{out}/{key}-foil-mask.png', optimize=True)
Image.merge('LA', (Image.new('L', (MW, mh), 255), fa.point(lambda v: 255 - v))).save(f'{out}/{key}-player-mask.png', optimize=True)  # the player's shape, for the emboss shadow

# 3. outline: the player's edge against the background (not the photo border)
pb = cardp.resize((MW, mh), Image.LANCZOS).point(lambda v: 255 if v >= 128 else 0)
edge = ImageChops.subtract(pb.filter(ImageFilter.MaxFilter(7)), pb.filter(ImageFilter.MinFilter(5)))
e = np.array(edge); e[:, :3] = 0; e[:, -3:] = 0; e[-3:, :] = 0; e[:3, :] = 0
# fade the outline out towards the bottom, behind the name and stats
ys = np.arange(mh) / mh
e = (e * np.clip((FADE_Y1 - ys) / (FADE_Y1 - FADE_Y0), 0, 1)[:, None]).astype(np.uint8)
edge = Image.fromarray(e).filter(ImageFilter.GaussianBlur(0.6)).point(lambda v: min(255, (v // 8) * 8 + (7 if v >= 248 else 0)))
Image.merge('LA', (Image.new('L', (MW, mh), 255), edge)).save(f'{out}/{key}-outline.png', optimize=True)

# 4. cut-out: player only, from just above the top of the head
rows = np.where((np.array(player) >= 128).any(1))[0]
top = int(rows.min()) if len(rows) else 0
y0 = max(0, min(top - 10, CH - CUT_SRC_H))
rgba = photo.convert('RGBA'); rgba.putalpha(player)
cut = rgba.crop((0, y0, CW, y0 + CUT_SRC_H))
cut.resize((CUT_W, CUT_H), Image.LANCZOS).save(f'{out}/{key}-cut.webp', quality=86, method=6)
cut.save(f'{out}/{key}-cut-hd.webp', quality=88, method=6)
# 5. the full-size cut-out, for touching up by hand (see apply_cutout.py)
rgba.save(f'{out}/{key}-cutout.png', optimize=True)
print(key, 'done: top of head at', top, 'cut from y', y0)
