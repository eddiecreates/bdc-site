"""Turn a submitted photo into a card-ready photo + mask, framed like the other cards.
usage: auto_photo.py PHOTO OUT_PHOTO OUT_MASK
Needs: pip install rembg onnxruntime  (model u2net_human_seg, ~170 MB, downloads on first use)
Mask: white = background (foil), black = player. Both outputs are 1128x1632."""
import sys
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw
from rembg import remove, new_session

src_p, out_photo, out_mask = sys.argv[1:4]
CW, CH = 1128, 1632
TOP, HEAD_W, CX = 100, 500, 590      # where the head sits on the cards (top of head 100px from the top since Dec 2026, width 200px below it, centre)

im = ImageOps.exif_transpose(Image.open(src_p)).convert('RGB')
player = remove(im, session=new_session('u2net_human_seg'), only_mask=True).convert('L')
a = np.array(player) >= 128
if a.sum() < 0.02 * a.size:
    sys.exit('no person found in the photo')
rows = np.where(a.any(1))[0]; top = int(rows.min())

def head(scale):
    y = min(a.shape[0] - 1, top + int(round(200 / scale)))
    xs = np.where(a[y])[0]
    return (xs.max() - xs.min() + 1, (xs.max() + xs.min()) / 2) if len(xs) else (a.shape[1] * .4, a.shape[1] / 2)

s = CW / im.width
for _ in range(4):
    w, c = head(s); s = HEAD_W / w
w, c = head(s)
# the photo must reach the bottom of the card (no floating torsos): grow if needed
if (im.height - top) * s < CH - TOP:
    s = (CH - TOP) / (im.height - top)
ox, oy = CX - c * s, TOP - top * s

big = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
bm = player.resize(big.size, Image.LANCZOS)
# background: the photo stretched to cover the card, blurred, so any gap at the sides is filled softly
bg = ImageOps.fit(im, (CW, CH), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
# feather the photo's own edges into the soft fill so there's no hard seam
fe = Image.new('L', big.size, 0); fd = 60
ImageDraw.Draw(fe).rectangle((fd, fd, big.width - fd, big.height - fd), fill=255)
fe = fe.filter(ImageFilter.GaussianBlur(fd / 2))
card = bg.copy(); card.paste(big, (round(ox), round(oy)), fe)
mk = Image.new('L', (CW, CH), 0); mk.paste(bm, (round(ox), round(oy)))
card.save(out_photo, quality=95)
Image.eval(mk, lambda v: 255 - v).save(out_mask)      # white = background
print(f'framed: scale {s:.3f}, head top {TOP}, head width {HEAD_W}, centre {CX}')
