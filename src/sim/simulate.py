"""Builds a full fake master sheet (CSV per tab): S1 real (weeks 1-32 with test 30-32), S2 17 weeks, S3 3 weeks, new player Tom."""
import csv, random, json, os, sys
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
OUT = '/home/claude/sim/sheet'; os.makedirs(OUT, exist_ok=True)
M = '/tmp/mock'
def rd(n): return list(csv.reader(open(f'{M}/{n}')))
def wr(n, rows): csv.writer(open(f'{OUT}/{n}', 'w', newline='')).writerows(rows)

SKILL = dict(Eddie=52, Mike=50, Willy=45, Darren=46, Barry=43, Jai=47, Ed=36, Dunky=33, Anj=30, Alan=32, Tom=48)
ATT = dict(Eddie=.88, Mike=.85, Willy=.8, Darren=.8, Barry=.75, Jai=.8, Ed=.55, Dunky=.25, Anj=.15, Alan=.12, Tom=.85)
SIDES = ['Follow the leader', 'Halve it', 'Killer']
# --- tabs from the real sheet (S1) ---
seasons = rd('seasons.csv')
seasons.append([3, 'Panini Darts Season 3', 2027, '#4F7BFF', 'Fri 14 May 2027', 'Fri 3 Sep 2027', 17, '', 'Follow the leader, Halve it, Killer', 5, 3, 2, 1, 1, 1, '', ''])
players = rd('players.csv')
nick = {"Eddie":"The Cunt","Mike":"The Bull Boy","Willy":"The Bum Poo Gas","Darren":"The Dazzler","Barry":"The Prince of Wales","Jai":"The Bathtub","Ed":"The Hammer","Dunky":"The Doo","Anj":"The Spange","Alan":"The Rare Occasion"}
players = [players[0]] + [[r[0], nick.get(r[0], ''), r[2], r[3], r[4]] for r in players[1:]]
players.append(['Tom', 'The New Lad', 'tom', '', 'Active'])
wh = ["Season","Week","Date","Main game","Side game","Headline","Report","Best moment","Top score","Top score by","Top score by (2)","Highest average","Highest average by","Flair player","Flair reason"]
rh = ["Season","Week","Player","Finish","Place pts","Top score pt","Flair pt","Total pts","Game wins","Tiebreaks won","Best visit","180s","100+ visits","Checkout","Average","Bullseye finish","Verdict"]
gh = ["Season","Week","Type","Game","Winner","2nd","3rd","Tiebreak for"]
weeks = [wh] + [r + [''] * (15 - len(r)) for r in rd('weeks.bak')[1:]]
results = [rh] + [r + [''] * (17 - len(r)) for r in rd('results.bak')[1:]]
# S1 weeks 29-32 (29 real, 30-32 test) as in the live master sheet
S1X = [[1,29,"Mike",1,"","","",6],[1,29,"Jai",2,"","","",3],[1,29,"Ed",3,"","","",2],[1,29,"Anj",4,"","","",1],[1,29,"Barry",4,"","","",1],[1,29,"Willy",4,"","","",1],
[1,30,"Jai",1,"","","",6],[1,30,"Willy",2,"","","",3],[1,30,"Ed",3,"","","",2],[1,30,"Darren",4,"","","",1],[1,30,"Mike",4,"","","",1],[1,31,"Ed",1,"","","",5],[1,31,"Barry",2,"","","",4],[1,31,"Jai",3,"","","",2],[1,31,"Alan",4,"","","",1],[1,31,"Darren",4,"","","",1],[1,31,"Willy",4,"","","",1],[1,31,"Mike",4,"","","",1],[1,31,"Eddie",4,"","","",1],[1,32,"Eddie",1,"","","",5],[1,32,"Darren",2,"","","",3],[1,32,"Dunky",3,"","","",2],[1,32,"Mike",4,"","","",2],[1,32,"Jai",4,"","","",1],[1,32,"Barry",4,"","","",1]]
results += [r + [''] * 9 for r in S1X]
for w, h in [(29, 'Mike wins week 29'), (30, 'Jai wins week 30'), (31, 'Ed wins week 31'), (32, 'Eddie wins week 32')]:
    weeks.append([1, w, '', '', '', h] + [''] * 9)
games = [gh]

DATES2 = ['Fri 8 Jan 2027'] + [None]*16
import datetime as dt
def fridays(start, n):
    d = dt.date(*start); return [(d + dt.timedelta(7*i)).strftime('%a %-d %b %Y') for i in range(n)]
QUIPS_W = ["Bossed it from the first dart and never looked back. Unbearable for at least a fortnight now.",
 "Won it, then explained how he won it, in detail, to anyone within ten feet.",
 "Took the week with the calm of a man who knows nobody else turned up properly.",
 "First place, first round, first to remind everyone about it."]
QUIPS_2 = ["So close he could taste it. It tasted of second place.", "Second again. Consistently nearly good.", "Pushed hard, fell short, blamed the oche."]
QUIPS_3 = ["Third, which is a podium, which he will frame.", "Squeezed onto the podium by the width of a wire.", "Bronze. The participation trophy with ambition."]
QUIPS_X = ["Turned up, threw darts, collected his point. The bare minimum, executed perfectly.",
 "Spent more time choosing his flights than hitting anything.", "A performance best described as present.",
 "Hit the board most of the time, which is an improvement.", "Threw like a man thinking about his tea.",
 "Never in it, but never out of the pub either.", "Brought the vibes. Left the scoring at home."]

def sim_week(season, wk, date, pool):
    att = [p for p in pool if random.random() < ATT[p]]
    while len(att) < 5:
        extra = random.choice([p for p in pool if p not in att]); att.append(extra)
    side = random.choice(SIDES); main = random.choice(['501', '501', '301'])
    def pick(excl=()):
        c = [p for p in att if p not in excl]; return random.choices(c, weights=[SKILL[p] ** 4 for p in c])[0]
    sw = pick(); s2 = pick((sw,)); mw = pick(); m2 = pick((mw,)); m3 = pick((mw, m2))
    g = [[season, wk, 'Side', side, sw, s2, '', ''], [season, wk, 'Main', main, mw, m2, m3, '']]
    wins = {p: 0 for p in att}; wins[sw] += 1; wins[mw] += 1
    tb = {p: 0 for p in att}
    order = []; groups = {}
    for p in att: groups.setdefault(wins[p], []).append(p)
    pos = 1
    for w in sorted(groups, reverse=True):
        grp = groups[w][:]; random.shuffle(grp)
        grp.sort(key=lambda p: -SKILL[p] * random.uniform(.7, 1.3))
        if pos <= 3 and len(grp) > 1:
            if w == 0 and pos == 1: pass
            n = min(len(grp), 4 - pos)
            for k in range(n):
                if len(grp) - k > 1 and pos + k <= 3:
                    winner = grp[k]; tb[winner] += 1
                    rest = grp[k+1:k+3]
                    g.append([season, wk, 'Tiebreak', 'Bull-off' if pos + k == 1 else 'Play-off', winner, rest[0] if rest else '', rest[1] if len(rest) > 1 else '', ['1st', '2nd', '3rd'][pos + k - 1]])
        order += grp; pos += len(grp)
    fin = {p: (i + 1 if i < 3 else 4) for i, p in enumerate(order)}
    # you must win a game to be 1st
    if wins[order[0]] == 0: pass
    st = {}
    for p in att:
        avg = round(random.gauss(SKILL[p], 5), 1)
        p180 = .05 if SKILL[p] >= 50 else .025 if SKILL[p] >= 45 else .008
        n180 = 1 if random.random() < p180 else 0
        best = 180 if n180 else min(177, int(random.gauss(avg * 1.9, 18)))
        tons = max(0, int(random.gauss((avg - 30) / 8, 1))) + n180
        if best >= 100: tons = max(tons, 1)
        else: tons = 0
        st[p] = dict(avg=avg, best=best, n180=n180, tons=tons)
    top = max(st[p]['best'] for p in att); topby = [p for p in att if st[p]['best'] == top]
    flair = random.choice(att) if random.random() < .14 else ''
    co = random.choice([32, 40, 16, 36, 20, 50, 61, 81, 100, 121, 24, 8]) if True else 0
    rows = []
    for p in order:
        f = fin[p]; place = {1: 5, 2: 3, 3: 2}.get(f, 1); tp = 1 if p in topby else 0; fp = 1 if p == flair else 0
        vd = random.choice(QUIPS_W if f == 1 else QUIPS_2 if f == 2 else QUIPS_3 if f == 3 else QUIPS_X)
        if st[p]['n180']: vd = 'Threw a 180 and has not shut up about it since. ' + vd
        rows.append([season, wk, p, f, place, tp, fp, place + tp + fp, wins[p], tb[p], st[p]['best'], st[p]['n180'], st[p]['tons'], co if p == mw else 0, st[p]['avg'], 'Yes' if p == mw and co == 50 else 'No', vd])
    ha = max(att, key=lambda p: st[p]['avg'])
    head = f'{order[0]} wins week {wk}'
    if any(st[p]['n180'] for p in att):
        x = [p for p in att if st[p]['n180']][0]; moment = f"{x}'s 180"
    else: moment = f"{order[0]} closing it out"
    rep = f"{order[0]} took the week. {sw} won {side}, {mw} won the {main}" + (f", and {flair} earned a flair point" if flair else '') + '.'
    W = [season, wk, date, main, side, head, rep, moment, top, topby[0], topby[1] if len(topby) > 1 else '', st[ha]['avg'], ha, flair, 'Group vote' if flair else '']
    return W, rows, g

POOL2 = ['Eddie', 'Mike', 'Willy', 'Darren', 'Barry', 'Jai', 'Ed', 'Dunky', 'Anj', 'Alan']
d2 = fridays((2027, 1, 8), 17); d3 = fridays((2027, 5, 14), 3)
for wk in range(1, 18):
    pool = POOL2 + (['Tom'] if wk >= 6 else [])
    W, R, G = sim_week(2, wk, d2[wk - 1], pool)
    if wk == 6:  # Tom's debut: make sure he plays
        if 'Tom' not in [r[2] for r in R]:
            W, R, G = sim_week(2, wk, d2[wk - 1], ['Tom'] * 0 + pool); 
    weeks.append(W); results += R; games += G
for wk in range(1, 4):
    W, R, G = sim_week(3, wk, d3[wk - 1], POOL2 + ['Tom']); weeks.append(W); results += R; games += G
# real-style S1 headlines from the results
for wrow in weeks[1:]:
    if str(wrow[0]) == '1':
        ws = [r[2] for r in results[1:] if str(r[0]) == '1' and str(r[1]) == str(wrow[1]) and str(r[3]) == '1']
        wrow[5] = (ws[0] + ' wins week ' + str(wrow[1])) if len(ws) == 1 else (' and '.join(ws) + ' share week ' + str(wrow[1]))
for n, rows in [('seasons.csv', seasons), ('players.csv', players), ('weeks.csv', weeks), ('results.csv', results), ('games.csv', games), ('rules.csv', rd('rules.csv'))]:
    wr(n, rows)
import shutil; shutil.copy(f'{M}/grid.bak', f'{OUT}/grid.csv')
tot = {}
for r in results[1:]:
    if str(r[0]) == '2': tot[r[2]] = tot.get(r[2], 0) + int(r[7])
print('S2 final:', sorted(tot.items(), key=lambda x: -x[1]))
print('Tom weeks S2:', sum(1 for r in results[1:] if str(r[0]) == '2' and r[2] == 'Tom'))
