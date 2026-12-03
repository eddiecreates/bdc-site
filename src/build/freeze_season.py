"""Freeze a finished season so the site loads it from GitHub and it can never change.
usage: freeze_season.py BACKUP_JSON ASSETS_DIR SEASON_NO
BACKUP_JSON: bdc-inbox/backups/master.json (the nightly sheet backup).
Writes/updates ASSETS_DIR/seasons/frozen.json with that season's Seasons row, Weeks, Game log and Results rows."""
import sys, json, os
backup, assets, no = sys.argv[1], sys.argv[2], str(int(sys.argv[3]))
tabs = json.load(open(backup, encoding='utf-8'))['tabs']

def rows(name):
    v = tabs.get(name) or []
    if not v: return []
    head = [h.strip() for h in v[0]]
    out = []
    for r in v[1:]:
        if not any(str(c).strip() for c in r): continue
        o = {h: (str(r[i]).strip() if i < len(r) else '') for i, h in enumerate(head) if h}
        out.append(o)
    return out

pick = lambda name: [r for r in rows(name) if r.get('Season', '').strip() == no]
seas = pick('Seasons')
if not seas: sys.exit(f'season {no} not found in the backup')
entry = {'season': seas[0], 'weeks': pick('Weeks'), 'games': pick('Game log'), 'results': pick('Results')}
if not entry['results']: sys.exit(f'season {no} has no results in the backup')
p = f'{assets}/seasons/frozen.json'
data = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {'seasons': {}}
data['seasons'][no] = entry
os.makedirs(os.path.dirname(p), exist_ok=True)
json.dump(data, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f"season {no} frozen: {len(entry['weeks'])} weeks, {len(entry['results'])} results, {len(entry['games'])} games")
