"""Card photo submissions: prepare, apply or reject.
Repos (cloned side by side): bdc-inbox (private: submissions/, pending/), bdc-assets (public: players/).
usage:
  inbox.py prepare  INBOX ASSETS        -> builds pending/<id>/ (4 card files + preview.jpg) for each new submission, prints JSON
  inbox.py apply    INBOX ASSETS <id>   -> copies the 4 files into ASSETS/players/, removes the submission + pending folder
  inbox.py reject   INBOX <id>          -> removes the submission + pending folder
<id> is the submission file name without .jpg, e.g. 20261203-101500-mike"""
import sys, os, json, glob, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = ['card.jpg', 'card.webp', 'card-sm.webp', 'cut.webp', 'cut-hd.webp', 'outline.png', 'foil-mask.png', 'player-mask.png']

def key_of(i): return i.split('-', 2)[2]

def preview(cur, new_dir, key, out):
    """current card | new card | new cut-out, labelled"""
    W, H = 360, 520
    tiles = []
    for label, p in [('Current', cur), ('New', f'{new_dir}/{key}-card.jpg'), ('New cut-out', f'{new_dir}/{key}-cut.webp')]:
        t = Image.new('RGB', (W, H + 40), (24, 27, 33))
        if p and os.path.exists(p):
            im = Image.open(p).convert('RGBA'); im.thumbnail((W, H))
            bg = Image.new('RGBA', im.size, (52, 56, 66, 255)); bg.alpha_composite(im)
            t.paste(bg.convert('RGB'), ((W - im.width) // 2, 40 + (H - im.height) // 2))
        else:
            ImageDraw.Draw(t).text((W // 2 - 40, H // 2), 'no photo yet', fill=(150, 150, 150))
        try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
        except Exception: f = ImageFont.load_default()
        ImageDraw.Draw(t).text((12, 8), label, fill=(235, 235, 235), font=f)
        tiles.append(t)
    out_im = Image.new('RGB', (len(tiles) * (W + 12) - 12, H + 40), (12, 14, 18))
    for i, t in enumerate(tiles): out_im.paste(t, (i * (W + 12), 0))
    out_im.save(out, quality=88)

def prepare(inbox, assets):
    done = []
    for f in sorted(glob.glob(f'{inbox}/submissions/*.jpg')):
        i = os.path.basename(f)[:-4]; key = key_of(i); d = f'{inbox}/pending/{i}'
        if os.path.exists(f'{d}/preview.jpg'):
            done.append({'id': i, 'key': key, 'preview': f'{d}/preview.jpg', 'status': 'already prepared'}); continue
        os.makedirs(d, exist_ok=True)
        r = subprocess.run([sys.executable, f'{HERE}/auto_photo.py', f, f'{d}/framed.jpg', f'{d}/mask.png'], capture_output=True, text=True)
        if r.returncode:
            done.append({'id': i, 'key': key, 'status': 'failed', 'error': (r.stderr or r.stdout).strip()[-300:]}); continue
        subprocess.run([sys.executable, f'{HERE}/make_player.py', f'{d}/framed.jpg', f'{d}/mask.png', key, d], check=True, capture_output=True)
        c = f'{d}/{key}-card.jpg'
        if os.path.getsize(c) > 400_000: Image.open(c).save(c, quality=82, optimize=True, progressive=True)
        preview(f'{assets}/players/{key}-card.jpg', d, key, f'{d}/preview.jpg')
        done.append({'id': i, 'key': key, 'preview': f'{d}/preview.jpg', 'status': 'ready'})
    print(json.dumps(done, indent=1))

def drop(inbox, i):
    for p in (f'{inbox}/submissions/{i}.jpg',):
        if os.path.exists(p): os.remove(p)
    shutil.rmtree(f'{inbox}/pending/{i}', ignore_errors=True)

def apply(inbox, assets, i):
    key, d = key_of(i), f'{inbox}/pending/{i}'
    for n in FILES: shutil.copy(f'{d}/{key}-{n}', f'{assets}/players/{key}-{n}')
    if os.path.exists(f'{d}/{key}-cutout.png'):
        os.makedirs(f'{assets}/cutouts', exist_ok=True); shutil.copy(f'{d}/{key}-cutout.png', f'{assets}/cutouts/{key}-cutout.png')
    pj = f'{assets}/players.json'; data = json.load(open(pj))
    if key not in data['players']:
        data['players'].append(key)
        open(pj, 'w').write('{\n  "players": ' + json.dumps(data['players']) + '\n}\n')
    drop(inbox, i); print('applied', key)

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'prepare': prepare(sys.argv[2], sys.argv[3])
    elif cmd == 'apply': apply(sys.argv[2], sys.argv[3], sys.argv[4])
    elif cmd == 'reject': drop(sys.argv[2], sys.argv[3]); print('rejected', sys.argv[3])
