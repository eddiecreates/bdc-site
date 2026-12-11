"""Rebuild a player's card files from a hand-fixed cut-out.
usage: apply_cutout.py ASSETS_DIR KEY FIXED.png
FIXED.png: the player on a transparent background, same framing as KEY-card.jpg
(download it from the cut-outs page, fix it, send it back). Any size with the same shape works.
Keeps the card photo's background, takes the player's pixels and edge from FIXED.png, then remakes
the foil mask, outline, both cut-outs and the stored cut-out."""
import sys, os, subprocess, tempfile, shutil
from PIL import Image
assets, key, fixed = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
card = Image.open(f'{assets}/players/{key}-card.jpg').convert('RGB')
fx = Image.open(fixed).convert('RGBA')
if fx.size != card.size:
    r1, r2 = fx.width / fx.height, card.width / card.height
    if abs(r1 - r2) > 0.01: sys.exit(f'{fixed} is {fx.width}x{fx.height}; it needs the same shape as the card photo ({card.width}x{card.height})')
    fx = fx.resize(card.size, Image.LANCZOS)
a = fx.split()[-1]
if a.getextrema() == (255, 255): sys.exit(f'{fixed} has no transparency: save it as a PNG with the background removed')
photo = card.convert('RGBA'); photo.alpha_composite(fx)          # player pixels from the fix, background from the card
tmp = tempfile.mkdtemp()
photo.convert('RGB').save(f'{tmp}/photo.png')
Image.eval(a, lambda v: 255 - v).save(f'{tmp}/mask.png')       # make_player: white = background
subprocess.run([sys.executable, f'{HERE}/make_player.py', f'{tmp}/photo.png', f'{tmp}/mask.png', key, tmp], check=True)
for n in ['card.jpg', 'card.webp', 'card-sm.webp', 'cut.webp', 'cut-hd.webp', 'outline.png', 'foil-mask.png', 'player-mask.png']:
    shutil.copy(f'{tmp}/{key}-{n}', f'{assets}/players/{key}-{n}')
os.makedirs(f'{assets}/cutouts', exist_ok=True)
shutil.copy(f'{tmp}/{key}-cutout.png', f'{assets}/cutouts/{key}-cutout.png')
shutil.rmtree(tmp)
print(key, 'rebuilt from', fixed)
