"""Make KEY-cut-hd.webp (full resolution cut-out for the TV) from KEY-card.jpg + KEY-foil-mask.png.
usage: hd_cut.py FOLDER KEY [KEY ...]"""
import sys
import numpy as np
from PIL import Image, ImageFilter
d = sys.argv[1]
CUT_SRC_H = 1184
for key in sys.argv[2:]:
    photo = Image.open(f'{d}/{key}-card.jpg').convert('RGB')
    a = Image.open(f'{d}/{key}-foil-mask.png').split()[-1]            # 255 = background
    a = a.resize(photo.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))
    pl = np.clip((255 - np.array(a, dtype=np.float32) - 40) * (255 / 175), 0, 255).astype(np.uint8)   # firm up the soft upscaled edge
    player = Image.fromarray(pl)
    rows = np.where((pl >= 128).any(1))[0]; top = int(rows.min()) if len(rows) else 0
    y0 = max(0, min(top - 14, photo.height - CUT_SRC_H))
    rgba = photo.convert('RGBA'); rgba.putalpha(player)
    rgba.crop((0, y0, photo.width, y0 + CUT_SRC_H)).save(f'{d}/{key}-cut-hd.webp', quality=88, method=6)
    print(key, 'hd cut from y', y0)
