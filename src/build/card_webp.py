"""Fast web copies of card photos: KEY-card.webp (760x1100, full cards) and KEY-card-sm.webp (420x608, small avatars).
KEY-card.jpg stays the master. usage: card_webp.py PLAYERS_DIR [KEY ...]   (no keys = every *-card.jpg)"""
import sys, glob, os
from PIL import Image

def write(photo, base):
    """photo: PIL image of the card photo; base: path without the -card suffix (e.g. players/eddie)"""
    im = photo.convert('RGB')
    im.resize((760, 1100), Image.LANCZOS).save(f'{base}-card.webp', 'WEBP', quality=80, method=6)
    im.resize((420, 608), Image.LANCZOS).save(f'{base}-card-sm.webp', 'WEBP', quality=78, method=6)

if __name__ == '__main__':
    d = sys.argv[1]; keys = sys.argv[2:] or [os.path.basename(f)[:-9] for f in sorted(glob.glob(f'{d}/*-card.jpg'))]
    for k in keys:
        write(Image.open(f'{d}/{k}-card.jpg'), f'{d}/{k}'); print(k)
