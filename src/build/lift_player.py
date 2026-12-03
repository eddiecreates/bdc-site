"""Lift an existing player so the gap above the head is halved (one-off re-frame of old cards).
usage: lift_player.py ASSETS_DIR KEY [KEY ...]
Scales the photo and its cut-out up around the top of the head just enough that the head top moves
from T to T/2 and the photo still reaches the bottom, then rebuilds every card file (via apply_cutout)."""
import sys, os, subprocess, tempfile
import numpy as np
from PIL import Image
assets = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
for key in sys.argv[2:]:
    card = Image.open(f'{assets}/players/{key}-card.jpg').convert('RGB'); W, H = card.size
    cut = Image.open(f'{assets}/cutouts/{key}-cutout.png').convert('RGBA')
    a = np.array(cut.split()[-1]); rows = np.where((a >= 128).any(1))[0]; top = int(rows.min())
    new_top = top / 2; s = (H - new_top) / (H - top)
    # y' = (y - top) * s + new_top ; x' = (x - W/2) * s + W/2   ->  inverse affine for PIL
    inv = (1 / s, 0, W / 2 - (W / 2) / s, 0, 1 / s, top - new_top / s)
    tf = lambda im: im.transform((W, H), Image.AFFINE, inv, resample=Image.BICUBIC)
    tmp = tempfile.mkdtemp()
    tf(card).save(f'{assets}/players/{key}-card.jpg', quality=92)
    tf(cut).save(f'{tmp}/fixed.png')
    subprocess.run([sys.executable, f'{HERE}/apply_cutout.py', assets, key, f'{tmp}/fixed.png'], check=True, capture_output=True)
    print(f'{key}: head top {top} -> {round(new_top)}, scale {s:.3f}')
