"""Clean live build: no demo data, real Season 1 history only (weeks played so far).
Usage: clean.py <index.html in place> <weeks played>"""
import sys, json
p, upto = sys.argv[1], int(sys.argv[2])
s = open(p, encoding='utf-8').read()
# 1) no preview data
i = s.index('const SNAPSHOT = '); j = s.index('\n', i)
s = s[:i] + 'const SNAPSHOT = null;' + s[j:]
# 2) Season 1 history: real weeks only, everything recalculated
i = s.index('const HISTORY = ') + len('const HISTORY = '); j = s.index('\n', i)
H = json.loads(s[i:j].rstrip(';'))
g = H['GGPWDC']
nights = [n for n in g['nights'] if n['n'] <= upto]
weeks = [w for w in g['weeks'] if w['n'] <= upto]
T = {}
for n in nights:
    for r in n['r']:
        x = T.setdefault(r['p'], {'name': r['p'], 'pts': 0, 'played': 0, 'wins': 0, 'best': 0})
        x['pts'] += r['tot']; x['played'] += 1; x['wins'] += r['f'] == 1; x['best'] = max(x['best'], r['tot'])
table = sorted(T.values(), key=lambda x: (-x['pts'], -x['wins'], x['played']))
for x in table: x['ppn'] = round(x['pts'] / x['played'], 2)
bw = max((r['tot'], -n['n'], r['p']) for n in nights for r in n['r'])
reg = [x for x in table if x['played'] >= 10]
bp = max(reg, key=lambda x: x['ppn'])
mw = max(x['wins'] for x in table); mwho = [x['name'] for x in table if x['wins'] == mw]
best = (0, '', 0)
for x in table:
    c = 0
    for n in nights:
        r = next((r for r in n['r'] if r['p'] == x['name']), None)
        if not r: continue
        c = c + 1 if r['f'] == 1 else 0
        if c > best[0]: best = (c, x['name'], n['n'])
join = lambda a: a[0] if len(a) == 1 else ', '.join(a[:-1]) + ' & ' + a[-1]
records = [['Best single week', bw[0], f"{bw[2]} · Week {-bw[1]}"], ['Best points per week', bp['ppn'], f"{bp['name']} · 10+ played"], ['Most weeks won', mw, join(mwho)],
           ['Longest win streak', best[0], f"{best[1]} · weeks {best[2] - best[0] + 1}–{best[2]}"]]
records += [r for r in g['records'] if r[0] in ('180 club', 'Total flairs')]   # from the real season notes
H.pop('GGPWDC', None)
if False: H['GGPWDC'] = {'season': 'GGPWDC', 'seasonNo': 1, 'year': 2026, 'status': 'in progress', 'acc': g['acc'], 'collection': {}, 'weeks': weeks, 'table': table, 'records': records, 'nights': nights}
s = s[:i] + json.dumps(H, ensure_ascii=False) + ';' + s[j:]
assert '"simulated"' not in s
open(p, 'w', encoding='utf-8').write(s)
print('clean: weeks 1 to', upto, '| leader', table[0]['name'], table[0]['pts'], '| records', [r[0] for r in records])
