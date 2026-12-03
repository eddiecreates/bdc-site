"""Freeze a season champion's card for the Hall of champions (a time capsule that never changes).
usage: freeze_champion.py ASSETS_DIR SEASON_NO KEY "NICKNAME" [STYLE]
  KEY: the champion's image key (eddie, mike...). STYLE: their Background value at the win (e.g. bg:flames), or nothing.
Copies the champion's current card files to players/champ-sN-KEY-*, adds that key to players.json and prints the
text for the Seasons tab "Champion card" column."""
import sys, json, shutil, os
assets, no, key, nick = sys.argv[1:5]
style = sys.argv[5] if len(sys.argv) > 5 else ''
ck = f'champ-s{no}-{key}'
for n in ['card.jpg', 'card.webp', 'card-sm.webp', 'cut.webp', 'cut-hd.webp', 'outline.png', 'foil-mask.png']:
    src = f'{assets}/players/{key}-{n}'
    if os.path.exists(src): shutil.copy(src, f'{assets}/players/{ck}-{n}')
p = f'{assets}/players.json'; j = json.load(open(p))
if ck not in j['players']: j['players'].append(ck)
json.dump(j, open(p, 'w'), indent=2)
print(' | '.join(x for x in [f'nick: {nick}', f'style: {style}' if style else '', f'photo: {ck}'] if x))
