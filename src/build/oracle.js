/* ===== The Oracle, the Bookie and Rivalries (build/oracle.js, injected by polish.py) =====
   One model drives the Oracle and the Bookie:
   - who turns up in a simulated week: each player's attendance over their last 8 weeks (smoothed)
   - finishing order among those who turn up: drawn from power ratings (Plackett-Luce, weight 10^(rating/400))
   - points: the season's own points table, plus the top score bonus to one player who turned up
   The random numbers are seeded, so the same data always gives the same odds (no flicker on reload). */
const ORC_PTS = () => { const d = [5, 3, 2, 1, 1, 1]; return d.map((v, i) => { const x = (L.points || [])[i]; return x == null || x === '' || isNaN(+x) ? v : +x; }); };
function orcRng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* every week ever played, oldest first, names merged (Will = Willy) */
const ORC_TL = (() => { const hs = Object.values(L.history || {}).filter(h => h && Array.isArray(h.nights) && h.nights.some(n => n.r)).sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const has = hs.some(h => h.seasonNo === L.seasonNo || h.name === SEASON); const out = [];
  hs.forEach(h => h.nights.slice().sort((a, b) => a.n - b.n).forEach(n => out.push({ s: h.seasonNo, n: n.n, r: (n.r || []).filter(r => r && r.p && r.f != null && r.f !== '').map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f })) })));
  if (!has) L.nights.forEach(n => out.push({ s: L.seasonNo, n: n.n, r: n.r.map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f })) }));
  return out; })();
const orcKey = p => PWR_AKA[p] || p;
/* the model at the end of week k of this season (k = N is now) */
function orcModel(k) { k = k == null ? N : k;
  let ps = k ? tableAt(k).map(s => s.name) : [];
  if (!ps.length) { const seen = {}; ORC_TL.slice(-8).forEach(w => w.r.forEach(r => seen[r.p] = 1)); ps = Object.keys(seen); }
  if (ps.length < 2) return null;
  const upto = k >= N ? ORC_TL.length : ORC_TL.length - (N - k), past = ORC_TL.slice(0, upto), win = past.slice(-8);
  const rate = k >= N || typeof PWR_WEEKS === 'undefined' || !PWR_WEEKS[k - 1] ? (p => PWR[p] ? PWR[p].r : 1000) : (p => { const v = PWR_WEEKS[k - 1][orcKey(p)]; return v == null ? 1000 : v; });
  const cur = {}; if (k) tableAt(k).forEach(s => cur[s.name] = s.pts);
  const M = { ps, k, left: Math.max(0, (L.total || k) - k), pts: ORC_PTS() };
  M.att = ps.map(p => { const c = win.filter(w => w.r.some(r => r.p === orcKey(p))).length; return Math.min(.97, Math.max(.06, (c + .6) / (win.length + 1.2))); });
  M.w = ps.map(p => Math.pow(10, rate(p) / 400)); M.r = ps.map(p => Math.round(rate(p))); M.cur = ps.map(p => cur[p] || 0);
  return M; }
/* run the simulation: weeks to play, forced week winners { weekIndex: playerIndex } */
function orcRun(M, weeks, forced, sims, seed) {
  const n = M.ps.length, rng = orcRng(seed), pt = M.pts, title = new Float64Array(n), pos = M.ps.map(() => new Float64Array(n)), last = new Float64Array(n), top3 = new Float64Array(n), win1 = new Float64Array(n), show = new Float64Array(n), exa = {};
  let leadOut = 0, leadOutSkip = 0, poff = 0; const lead = M.cur.indexOf(Math.max(...M.cur)), tot = new Float64Array(n), key = new Float64Array(n), idx = []; for (let i = 0; i < n; i++) idx.push(i);
  for (let s = 0; s < sims; s++) { for (let i = 0; i < n; i++) tot[i] = M.cur[i]; let leadSkip = false;
    for (let k = 0; k < weeks; k++) { const f = forced && forced[k] != null ? forced[k] : -1, here = [];
      for (let i = 0; i < n; i++) if (i === f || rng() < M.att[i]) { here.push(i); key[i] = i === f ? -1 : -Math.log(rng() || 1e-12) / M.w[i]; }
      if (k === 0) here.forEach(i => show[i]++);
      if (!here.includes(lead)) leadSkip = true;
      if (!here.length) continue;
      here.sort((a, b) => key[a] - key[b]);
      here.forEach((i, j) => tot[i] += j < 3 ? pt[j] : pt[3]);
      if (here.length > 1) { let tb = -1, tk = 1e18; for (const i of here) { const v = -Math.log(rng() || 1e-12) / M.w[i]; if (v < tk) { tk = v; tb = i; } } tot[tb] += pt[4]; }
      if (k === 0 && weeks >= 1) { win1[here[0]]++; here.slice(0, 3).forEach(i => top3[i]++); if (here.length > 2) last[here[here.length - 1]]++; if (here.length > 1) { const e = here[0] + '>' + here[1]; exa[e] = (exa[e] || 0) + 1; } } }
    /* final order; a tie at the top is a play-off, decided by strength */
    for (let i = 0; i < n; i++) key[i] = Math.log(rng() || 1e-12) / M.w[i];
    idx.sort((a, b) => tot[b] - tot[a] || key[b] - key[a]);
    if (n > 1 && tot[idx[0]] === tot[idx[1]]) poff++;
    title[idx[0]]++; idx.forEach((i, j) => pos[i][j]++);
    if (idx[0] !== lead) { leadOut++; if (leadSkip) leadOutSkip++; } }
  const d = v => Array.from(v, x => x / sims);
  return { title: d(title), pos: pos.map(d), last: d(last), top3: d(top3), win1: d(win1), show: d(show), exa, sims, lead, leadOut: leadOut / sims, leadOutSkip: leadOut ? leadOutSkip / leadOut : 0, poff: poff / sims }; }
const orcSims = (M, w) => Math.max(2000, Math.min(4000, Math.round(400000 / Math.max(1, w * M.ps.length) / 1000) * 1000));
const orcPct = v => v >= .995 && v < 1 ? '>99%' : v < .001 ? '<0.1%' : v < .1 && v > 0 ? (v * 100).toFixed(1).replace(/\.0$/, '') + '%' : Math.round(v * 100) + '%';
/* mathematically out: can't reach the leader even winning every remaining week with every bonus */
function orcOut(M) { const best = M.pts[0] + M.pts[4] + M.pts[5], top = Math.max(...M.cur); return M.cur.map(c => c + M.left * best < top); }

/* ---------- The Oracle (Home) ---------- */
let ORC_BASE = null;
/* ---------- The Bookie (Home) ---------- */
const ORC_LAD = [[1, 20], [1, 12], [1, 8], [1, 6], [1, 5], [1, 4], [2, 7], [1, 3], [2, 5], [4, 9], [1, 2], [4, 7], [8, 13], [4, 6], [8, 11], [4, 5], [5, 6], [10, 11], [1, 1], [11, 10], [6, 5], [5, 4], [11, 8], [6, 4], [13, 8], [7, 4], [15, 8], [2, 1], [9, 4], [5, 2], [11, 4], [3, 1], [10, 3], [7, 2], [4, 1], [9, 2], [5, 1], [11, 2], [6, 1], [13, 2], [7, 1], [15, 2], [8, 1], [9, 1], [10, 1], [12, 1], [14, 1], [16, 1], [20, 1], [25, 1], [33, 1], [40, 1], [50, 1], [66, 1], [80, 1], [100, 1], [150, 1], [250, 1], [500, 1]];
/* a probability -> bookie odds (with the house's cut, always rounded in the house's favour) */
function orcOdds(p) { const q = Math.min(.96, p * 1.16 + .004), dec = 1 / q; let best = ORC_LAD[0]; for (const f of ORC_LAD) { if (f[0] / f[1] + 1 <= dec) best = f; else break; } return best; }
const orcOf = f => f[0] === f[1] ? 'Evens' : f[0] + '/' + f[1], orcDec = f => f[0] / f[1] + 1;
/* the slip is the same all week (same data, same seed), so it's worked out once and kept */
function bookieHTML() {
  const key = 'bp4:' + SEASON + ':' + N + ':' + L.total + ':' + JSON.stringify(L.nights[N - 1] || {}).length + ':' + ((L.nights[N - 1] || {}).bets || []).length;
  if (bookieHTML.memo && bookieHTML.memo[0] === key) return bookieHTML.memo[1];
  try { const c = JSON.parse(localStorage.getItem('bdc_slip') || 'null'); if (c && c.k === key) { bookieHTML.memo = [key, c.h]; return c.h; } } catch (_) {}
  const h = bookieHTML0(); bookieHTML.memo = [key, h]; try { localStorage.setItem('bdc_slip', JSON.stringify({ k: key, h })); } catch (_) {}
  return h;
}
function bookieHTML0() {
  if (N >= (L.total || 99) && N) return '';
  const M = orcModel(); if (!M) return '';
  const R = orcRun(M, 1, null, 4000, 104729 * (N + 1) + 3), wkN = N + 1, rnd = orcRng(31337 * (N + 1));
  /* last week's prices, to show who's shortened and who's drifted */
  const P0 = N > 1 ? orcModel(N - 1) : null, R0 = P0 ? orcRun(P0, 1, null, 4000, 104729 * N + 3) : null;
  const ord = M.ps.map((p, i) => i).sort((a, b) => R.win1[b] - R.win1[a]).filter(i => R.win1[i] > .0005).slice(0, 7);
  const mv = i => { if (!R0) return ''; const j = P0.ps.indexOf(M.ps[i]); if (j < 0 || R0.win1[j] < .0005) return ''; const a = orcOdds(R0.win1[j]), b = orcOdds(R.win1[i]); if (orcOf(a) === orcOf(b)) return '';
    return orcDec(b) < orcDec(a) ? `<em class="bet-in" title="Shortened from ${orcOf(a)}">in from ${orcOf(a)}</em>` : `<em class="bet-out" title="Drifted from ${orcOf(a)}">out from ${orcOf(a)}</em>`; };
  const win = ord.map((i, j) => `<div class="bet-r${j === 0 ? ' fav' : ''}" data-mk="win:${esc(M.ps[i])}"><span class="bet-n">${esc(M.ps[i])}${j === 0 ? '<small>Favourite</small>' : ''}${mv(i)}</span><b class="bet-o">${orcOf(orcOdds(R.win1[i]))}</b></div>`).join('');
  /* more week markets: top 3, win both games, win with a 40+ checkout, win via a bull-off (rates from this season's game log when there's enough) */
  const W0 = L.nights.slice(0, N), wOf = w => (w.r.find(r => r.f === 1) || {}).p, clampR = v => Math.min(.95, Math.max(.05, v));
  const gm = W0.filter(w => (w.games || []).some(g => /main|side/i.test(g.t)));
  const rate = (f, d) => { const xs = gm.map(f).filter(v => v != null); return xs.length >= 4 ? clampR(xs.filter(Boolean).length / xs.length) : d; };
  const pBoth = rate(w => { const ws = wOf(w), gs = w.games.filter(g => /main|side/i.test(g.t)); return ws && gs.length ? gs.every(g => g.w === ws) : null; }, .4);
  const pTb = rate(w => w.games.some(g => /tie/i.test(g.t) && /1/.test(String(g.tb || ''))), .2);
  const coW = W0.map(w => w.r.find(r => r.f === 1)).filter(r => r && r.co > 0), pCo = coW.length >= 4 ? clampR(coW.filter(r => r.co >= 40).length / coW.length) : .45;
  const grp = (h, sub, rows) => rows ? `<div class="bet-grp" data-h="${esc(h)}" data-sub="${esc(sub)}">${rows}</div>` : '';
  const gRow = (i, code, lbl, p) => `<div class="bet-r" data-mk="${code}:${esc(M.ps[i])}" data-lbl="${esc(lbl)}"><span class="bet-n">${esc(M.ps[i])}</span><b class="bet-o">${orcOf(orcOdds(p))}</b></div>`;
  const top6 = M.ps.map((p, i) => i).sort((a, b) => R.top3[b] - R.top3[a]).filter(i => R.top3[i] > .01).slice(0, 6), top5 = ord.slice(0, 5);
  const groups = grp('Top 3 finish', `Finish 1st, 2nd or 3rd in week ${wkN}`, top6.map(i => gRow(i, 'top3', `${M.ps[i]} to finish top 3 in week ${wkN}`, R.top3[i])).join(''))
    + grp('Win both games', `Win the week by winning the main game and the side game`, top5.map(i => gRow(i, 'both', `${M.ps[i]} to win both games in week ${wkN}`, R.win1[i] * pBoth)).join(''))
    + grp('Win with a 40+ checkout', `Win the week and hit a checkout of 40 or more`, top5.map(i => gRow(i, 'co40', `${M.ps[i]} to win week ${wkN} with a 40+ checkout`, R.win1[i] * pCo)).join(''))
    + grp('Win via a bull-off', `Win the week in a tiebreak for 1st`, top5.map(i => gRow(i, 'tbw', `${M.ps[i]} to win week ${wkN} via a bull-off`, R.win1[i] * pTb)).join(''));
  /* specials, worked out from the data */
  const sp = [], pick = a => a[Math.floor(rnd() * a.length)];
  /* only outcomes that really exist in this league: a week has a 1st, 2nd and 3rd, everyone else just gets a point */
  const used = new Set(), pod = p => { for (let k = N - 1; k >= 0; k--) { const r = L.nights[k].r.find(x => x.p === p); if (r && r.f <= 3) return N - 1 - k; } return null; };
  const fav = ord[0];
  if (fav != null && 1 - R.top3[fav] > .03) { sp.push([`${M.ps[fav]} to miss the top 3`, 1 - R.top3[fav], 'Shock', `miss3:${M.ps[fav]}`]); used.add(M.ps[fav]); }
  const dry = M.ps.map((p, i) => ({ i, d: pod(p) })).filter(x => !used.has(M.ps[x.i]) && M.att[x.i] > .35 && (x.d === null ? N >= 4 : x.d >= 4) && R.top3[x.i] > .02).sort((a, b) => (b.d === null ? 999 : b.d) - (a.d === null ? 999 : a.d))[0];
  if (dry) { sp.push([`${M.ps[dry.i]} to finish top 3 ${dry.d === null ? 'for the first time this season' : `for the first time in ${dry.d} weeks`}`, R.top3[dry.i], 'Drought', `top3:${M.ps[dry.i]}`]); used.add(M.ps[dry.i]); }
  const streak = p => { let c = 0; for (let i = ORC_TL.length - 1; i >= 0; i--) { if (ORC_TL[i].r.some(r => r.p === orcKey(p))) c++; else break; } return c; };
  const iron = M.ps.map((p, i) => i).sort((a, b) => streak(M.ps[b]) - streak(M.ps[a])).find(i => !used.has(M.ps[i])); if (iron != null && streak(M.ps[iron]) >= 3) { sp.push([`${M.ps[iron]} to turn up again (${streak(M.ps[iron])} weeks in a row)`, R.show[iron], 'Iron man', `show:${M.ps[iron]}`]); used.add(M.ps[iron]); }
  const ghost = M.ps.map((p, i) => i).filter(i => !used.has(M.ps[i]) && M.att[i] < .45).sort((a, b) => M.att[a] - M.att[b])[0]; if (ghost != null) sp.push([`${M.ps[ghost]} to actually turn up`, R.show[ghost], 'Rare sighting', `show:${M.ps[ghost]}`]);
  const ex = Object.entries(R.exa).sort((a, b) => b[1] - a[1])[0]; if (ex) { const [a, b] = ex[0].split('>').map(Number); sp.push([`${M.ps[a]} 1st, ${M.ps[b]} 2nd`, ex[1] / R.sims, 'Exacta', `exa:${M.ps[a]}>${M.ps[b]}`]); }
  /* more real markets, all settled by the script (so they can go in accas) */
  Object.entries(R.exa).sort((a, b) => b[1] - a[1]).slice(1, 3).forEach(([k2, v]) => { const [a, b] = k2.split('>').map(Number); if (v / R.sims > .01) sp.push([`${M.ps[a]} 1st, ${M.ps[b]} 2nd`, v / R.sims, 'Exacta', `exa:${M.ps[a]}>${M.ps[b]}`]); });
  { const f2 = ord[1]; if (f2 != null && !used.has(M.ps[f2]) && 1 - R.top3[f2] > .03) { sp.push([`${M.ps[f2]} to miss the top 3`, 1 - R.top3[f2], 'Shock', `miss3:${M.ps[f2]}`]); used.add(M.ps[f2]); } }
  M.ps.map((p, i) => ({ i, q: R.show[i] * (1 - R.top3[i]) })).filter(x => !used.has(M.ps[x.i]) && x.q > .15 && x.q < .9).sort((a, b) => b.q - a.q).slice(0, 2).forEach(x => { sp.push([`${M.ps[x.i]} to score just one point`, x.q, 'One-pointer', `onept:${M.ps[x.i]}`]); used.add(M.ps[x.i]); });
  M.ps.map((p, i) => i).filter(i => !used.has(M.ps[i]) && M.att[i] >= .45 && M.att[i] <= .85).sort((a, b) => M.att[b] - M.att[a]).slice(0, 2).forEach(i => { sp.push([`${M.ps[i]} to turn up`, R.show[i], 'Turn up', `show:${M.ps[i]}`]); used.add(M.ps[i]); });
  M.ps.map((p, i) => i).sort((a, b) => R.top3[b] - R.top3[a]).filter(i => R.top3[i] > .02 && R.top3[i] < .97 && !used.has(M.ps[i])).slice(0, 2).forEach(i => sp.push([`${M.ps[i]} to finish top 3`, R.top3[i], 'Podium', `top3:${M.ps[i]}`]));
  if (N && M.left && !ORC_BASE) ORC_BASE = orcRun(M, M.left, null, orcSims(M, M.left), 7919 * N + 17);
  /* season markets, from the full-season simulation (only outcomes that can still happen) */
  const B = ORC_BASE, out = orcOut(M);
  if (B && N && M.left) {
    const t = M.ps.map((p, i) => i).sort((x, y) => B.title[y] - B.title[x]);
    const ch = t.find(i => B.title[i] > .004 && B.title[i] < .5 && !out[i]);
    if (ch != null) sp.push([`${M.ps[ch]} to win ${SEASON}`, B.title[ch], 'Outright', `title:${M.ps[ch]}`]);
    else if (B.title[t[0]] > .5) sp.push([`${M.ps[t[0]]} to win ${SEASON}`, B.title[t[0]], 'Outright', `title:${M.ps[t[0]]}`]);
    t.filter(i => i !== ch && B.title[i] > .004 && B.title[i] < .97 && !out[i]).slice(0, 2).forEach(i => sp.push([`${M.ps[i]} to win ${SEASON}`, B.title[i], 'Outright', `title:${M.ps[i]}`]));
    if (B.poff > .004) sp.push(['The title to be settled by a play-off', B.poff, 'Play-off', 'poff']);
    /* the race for 3rd: the most open position that isn't settled */
    const br = M.ps.map((p, i) => i).filter(i => B.pos[i][2] > .08 && B.pos[i][2] < .85).sort((x, y) => B.pos[y][2] - B.pos[x][2]);
    if (br.length > 1) sp.push([`${M.ps[br[1]]} to finish 3rd in the season`, B.pos[br[1]][2], 'Bronze', `bronze:${M.ps[br[1]]}`]);
  }
  /* turnout over/under, a first-time winner, 1st decided by a bull-off */
  { let dist = [1]; R.show.forEach(q => { const nd = new Array(dist.length + 1).fill(0); dist.forEach((v, k) => { nd[k] += v * (1 - q); nd[k + 1] += v * q; }); dist = nd; });
    const mean = R.show.reduce((a, q) => a + q, 0), line = Math.max(2, Math.round(mean) + (mean % 1 >= .5 ? 0 : 1)), over = dist.slice(line).reduce((a, v) => a + v, 0);
    if (over > .03 && over < .97) { sp.push([`${line} or more players to turn up`, over, 'Turnout', `att:${line}`]); sp.push([`Fewer than ${line} players to turn up`, 1 - over, 'Turnout', `attu:${line}`]); } }
  { const won = new Set(W0.flatMap(w => w.r.filter(r => r.f === 1).map(r => r.p))), pf = M.ps.reduce((a, p, i) => a + (won.has(p) ? 0 : R.win1[i]), 0);
    if (W0.length >= 4 && pf > .01 && pf < .97) sp.push(['A first-time week winner this season', pf, 'Fresh face', 'fresh']); }
  sp.push(['First place to be decided by a bull-off', pTb, 'Bull-off', 'tb1']);
  /* a "bet" the maths has already ruled out, priced accordingly */
  const dead = M.ps.map((p, i) => i).filter(i => out[i]).sort((x, y) => M.cur[x] - M.cur[y])[0];
  const miracle = dead != null ? [`${M.ps[dead]} to win ${SEASON}`, M.cur[dead] <= 5 ? '10,000/1' : '5,000/1', 'Miracle', `title:${M.ps[dead]}`] : null;
  /* house jokes: named after whoever's likely to be there */
  const at = n => M.ps.includes(n) && M.att[M.ps.indexOf(n)] > .3, rp = () => pick(M.ps.filter((p, i) => M.att[i] > .3));
  const nov = [
    at('Darren') ? ['Darren to miss the board completely', [4, 9]] : null,
    at('Mike') ? ['Mike to fail to hit the bull in a bull-off', [8, 13]] : null,
    at('Willy') ? ['Willy to order the wrong drink', [2, 7]] : null,
    at('Barry') ? ['Barry to leave a double he then misses', [1, 5]] : null,
    at('Eddie') ? ['Eddie to mention his lead before the first dart', [1, 10]] : null,
    [`${rp()} to blame the dartboard`, [1, 20]], ['Anyone to buy a pie', [66, 1]], ['A dart to hit the floor', [1, 4]],
    at('Ed') ? ['Ed to say "one more game" after the last game', [1, 6]] : null,
    at('Alan') ? ['Alan to ask what the score is', [1, 3]] : null,
    at('Jai') ? ['Jai to celebrate before the last dart lands', [7, 4]] : null,
    at('Dunky') ? ['Dunky to turn up with new darts', [3, 1]] : null,
    ['A dart to bounce out', [1, 6]], ['Someone to hit the wrong double and celebrate anyway', [5, 2]],
    ['An argument about the chalkboard maths', [4, 6]], ['Someone to arrive after the first game has started', [4, 7]],
    ['Nobody to hit a bull all week', [9, 1]], ['The board to be called wonky', [1, 8]],
    ['Someone to ask how Killer works. Again.', [1, 33]], ['The side game to take longer than the main game', [4, 6]]].filter(Boolean);
  /* procedural bets from the season so far: funny on top, priced from real numbers underneath */
  const auto = [], W = L.nights.slice(0, N), lastW = W[W.length - 1];
  if (lastW && N) {
    /* the one-point club: longest current run of exactly 1 point */
    const ones = M.ps.map((p, i) => { let c = 0; for (let k = W.length - 1; k >= 0; k--) { const r = W[k].r.find(x => x.p === p); if (!r) continue; if (r.tot === 1) c++; else break; } return { i, c }; }).sort((a, b) => b.c - a.c)[0];
    if (ones && ones.c >= 3) auto.push([`${M.ps[ones.i]} to score exactly one point for the ${ordn(ones.c + 1)} week running`, orcOf(orcOdds(Math.max(.02, R.show[ones.i] * (1 - R.top3[ones.i]) * .85))), `onept:${M.ps[ones.i]}`]);
    /* the ghost: longest gone */
    const gone = M.ps.map((p, i) => { let k = W.length - 1; while (k >= 0 && !W[k].r.some(x => x.p === p)) k--; return { i, gap: W.length - 1 - k, at: k >= 0 ? W[k].n : null }; }).filter(x => x.gap >= 4 && x.at).sort((a, b) => b.gap - a.gap)[0];
    if (gone) auto.push([`${M.ps[gone.i]} to turn up (last seen week ${gone.at})`, orcOf(orcOdds(Math.max(.01, R.show[gone.i]))), `show:${M.ps[gone.i]}`]);
    /* back-to-back: last week's winner to do it again */
    const lw = (lastW.r.find(x => x.f === 1) || {}).p, li = M.ps.indexOf(lw);
    if (li > -1) auto.push([`${lw} to win back-to-back weeks`, orcOf(orcOdds(R.win1[li])), `win:${lw}`]);
    /* top score to beat: how often this season's weeks went higher */
    const tvs = W.map(w => +w.tv).filter(v => v > 0), tv = +lastW.tv;
    if (tv && tvs.length >= 4) { const hi = tvs.filter(v => v > tv).length / tvs.length; auto.push([`Anyone to beat last week's top score of ${tv}`, orcOf(orcOdds(Math.max(.02, Math.min(.95, hi)))), `beat:${tv}`]); }
    /* 180s are rare in this league; price it from the season's tally */
    const n180 = W.reduce((a, w) => a + w.r.reduce((b, r) => b + (+r.t180 || 0), 0), 0);
    auto.push([n180 ? 'Anyone to hit a 180' : 'Anyone to hit the first 180 of the season', n180 ? orcOf(orcOdds(Math.min(.9, n180 / W.length))) : '50/1', '180']);
  }
  /* this week's topical bets, written with the results (Weeks tab, Bookie specials: one "bet | odds" per line) */
  const top = ((L.nights[N - 1] || {}).bets || []).map(([t, o, c]) => [t, o, c || '']);
  const realX = top.filter(x => x[2]).concat(auto.filter(x => x[2] && x[2] !== 'joke')), jokes = top.filter(x => !x[2]).concat(nov);
  const PRI = ['Outright', 'Play-off', 'Bronze', 'Shock', 'Exacta', 'Podium', 'Fresh face', 'Bull-off', 'Turnout', 'One-pointer', 'Turn up', 'Drought', 'Iron man', 'Rare sighting'];
  const SEAS = new Set(['Outright', 'Play-off', 'Bronze', 'Miracle']), scope = k => SEAS.has(k) ? 'Season' : `Week ${wkN}`;
  const row = (k, t, o, c, mk, warn) => `<div class="bet-s${c ? ' ' + c : ''}" data-mk="${esc(mk || 'joke')}"${warn ? ` data-warn="${esc(warn)}"` : ''}><small class="${SEAS.has(k) ? 'sc-s' : 'sc-w'}">${scope(k)}</small><span>${esc(t)}</span><b class="bet-o">${o}</b></div>`;
  /* both columns the same length: jokes fill the end, real markets the rest */
  const real = sp.sort((x, y) => PRI.indexOf(x[2]) - PRI.indexOf(y[2])).map(([t, p, k, mk]) => row(k, t, orcOf(orcOdds(p)), '', mk))
    .concat(realX.map(([t, f, mk]) => row('Topical', t, typeof f === 'string' ? f : orcOf(f), '', mk)))
    .concat(miracle ? [row(miracle[2], miracle[0], miracle[1], '', miracle[3], 'Mathematically impossible. Your Baddy Bucks, your funeral.')] : []);
  const seenT = new Set(), spec = real.filter(h => { const k = h.replace(/<b class="bet-o">.*$/, ''); if (seenT.has(k)) return false; seenT.add(k); return true; }).join('');
  const jk = jokes.map(([t, f]) => row('Novelty', t, typeof f === 'string' ? f : orcOf(f), 'nov', 'joke')).join('');
  return `<section class="bet" id="bookie"><div class="bet-hd"><div><h2 class="pg-t wk-t">Baddy Power</h2><div class="kick" style="margin-top:10px">Week ${wkN} prices · ${M.ps.length} runners</div></div><div class="bet-stamp" aria-hidden="true">UN<br>LICENSED</div></div>
<div class="bet-g"><div class="bet-m"><h3>To win week ${wkN}</h3><div class="bet-l">${win}</div></div>${groups}<div class="bet-m"><h3>Specials</h3><div class="bet-sl">${spec}</div></div><div class="bet-m"><h3>Off the board</h3><div class="bet-jl">${jk}</div></div></div>
<p class="bet-small">For entertainment only. No money changes hands. Dignity, however, is fair game.</p></section>`; }

/* ---------- Rivalries (Compare) ---------- */
function rivalsHTML() {
  const ps = standings.map(s => s.name); if (ps.length < 3) return '';
  const meet = (a, b, tl) => { let w = 0, l = 0; const seq = []; tl.forEach(x => { const ra = x.r.find(r => r.p === orcKey(a)), rb = x.r.find(r => r.p === orcKey(b)); if (!ra || !rb || ra.f === rb.f) return; if (ra.f < rb.f) { w++; seq.push(1); } else { l++; seq.push(-1); } }); return { w, l, m: w + l, seq }; };
  /* who owns who: all-time grid */
  const cell = (a, b) => { if (a === b) return '<i class="me"></i>'; const x = meet(a, b, ORC_TL); if (!x.m) return '<i class="nm">–</i>';
    const v = (x.w - x.l) / x.m * Math.min(1, x.m / 8); return `<i data-rv-a="${esc(a)}" data-rv-b="${esc(b)}" role="button" tabindex="0" title="${esc(a)} v ${esc(b)}: ${x.w}–${x.l} all-time" class="${v > .05 ? 'up' : v < -.05 ? 'dn' : 'ev'}" style="--v:${Math.min(1, Math.abs(v) * 1.4).toFixed(2)}">${x.w}–${x.l}</i>`; };
  const grid = `<div class="rvl-sc"><div class="rvl-g" style="--n:${ps.length}" role="table" aria-label="All-time head-to-heads: row player's record against column player"><div class="rvl-r hd" role="row"><span></span>${ps.map(p => `<b role="columnheader" title="${esc(p)}">${esc(p.slice(0, 3))}</b>`).join('')}</div>
${ps.map(a => `<div class="rvl-r" role="row"><span role="rowheader">${esc(a)}</span>${ps.map(b => cell(a, b)).join('')}</div>`).join('')}</div></div>`;
  /* rivalry of the season: lots of meetings, close record, lead changing hands */
  const cur = ORC_TL.filter(x => x.s === L.seasonNo); let best = null, one = null;
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const x = meet(ps[i], ps[j], cur); if (x.m < 4) continue;
    let run = 0, ch = 0, sg = 0; x.seq.forEach(v => { run += v; const s2 = Math.sign(run); if (s2 && sg && s2 !== sg) ch++; if (s2) sg = s2; });
    const sc = x.m * (1 - Math.abs(x.w - x.l) / x.m) + ch * 1.5; if (!best || sc > best.sc) best = { a: ps[i], b: ps[j], ...x, ch, sc };
    const al = meet(ps[i], ps[j], ORC_TL); if (al.m >= 8) { const d = Math.abs(al.w - al.l) / al.m; if (!one || d > one.d || (d === one.d && al.m > one.m)) one = { a: al.w >= al.l ? ps[i] : ps[j], b: al.w >= al.l ? ps[j] : ps[i], w: Math.max(al.w, al.l), l: Math.min(al.w, al.l), m: al.m, d }; } }
  let feat = '';
  if (best) { const { a, b, w, l, m, seq, ch } = best, ld = w === l ? null : w > l ? a : b, lw = Math.max(w, l), ll = Math.min(w, l);
    let k = 0; const lastV = seq[seq.length - 1]; for (let i = seq.length - 1; i >= 0 && seq[i] === lastV; i--) k++;
    const hot = lastV === 1 ? a : b, pts = []; let run = 0; seq.forEach(v => { run += v; pts.push(run); }); const mx = Math.max(1, ...pts.map(Math.abs));
    const line = [0, ...pts].map((v, i) => `${(i * 300 / pts.length).toFixed(1)},${(40 - v / mx * 34).toFixed(1)}`).join(' ');
    const say = `They've met ${m} times this season. ${ld ? `${esc(ld)} leads ${lw}–${ll}` : `It's dead level at ${w}–${l}`}${k >= 2 ? `, and ${esc(hot)} has won the last ${k}` : ''}.${ch ? ` The lead has changed hands ${ch} time${ch > 1 ? 's' : ''}.` : ''}`;
    feat = `<div class="rvl-f"><small>Rivalry of the season</small><div class="rvl-vs"><b>${esc(a)}</b><span>${w}<i>–</i>${l}</span><b>${esc(b)}</b></div>
<svg class="rvl-sp" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Running head-to-head: above the line, ${esc(a)} is ahead"><line x1="0" y1="40" x2="300" y2="40" stroke="#3a414e" stroke-dasharray="4 4"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<div class="rvl-ax"><span>${esc(a)} ahead ↑</span><span>↓ ${esc(b)} ahead</span></div><p>${say}</p><button type="button" class="rvl-go" data-rv-a="${esc(a)}" data-rv-b="${esc(b)}">Compare them</button></div>`; }
  const os = one && one.d >= .3 ? `<div class="rvl-f rvl-o"><small>Most one-sided, all-time</small><div class="rvl-vs"><b>${esc(one.a)}</b><span>${one.w}<i>–</i>${one.l}</span><b>${esc(one.b)}</b></div><p>${esc(one.a)} has finished above ${esc(one.b)} in ${Math.round(one.w / one.m * 100)}% of their ${one.m} meetings. ${esc(one.b)} might want to look away now.</p><button type="button" class="rvl-go" data-rv-a="${esc(one.a)}" data-rv-b="${esc(one.b)}">Compare them</button></div>` : '';
  return `<section class="rvl"><div><h2 class="pg-t wk-t">Rivalries</h2><div class="kick" style="margin-top:10px">Who owns who, every season counted</div></div>
<div class="rvl-fs">${feat}${os}</div><div class="rvl-gw"><h3>Who owns who</h3><p class="orc-ws">Read across: each row is that player's all-time record against the player above the column (who finished higher in weeks they both played). Tap any square to compare them.</p>${grid}</div></section>`; }

/* clicks: rivalry squares */
document.addEventListener('click', e => {
  const v = e.target.closest('[data-rv-a]'); if (v) { S.a = v.dataset.rvA; S.b = v.dataset.rvB; try { localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b])); } catch (x) {} if (location.hash === '#compare') render(); else location.hash = 'compare'; scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]')) { e.preventDefault(); e.target.click(); } });

/* ---------- Baddy Power: is betting on? (the page is bp_page.js) ---------- */
const betOn = () => !(N && N >= (L.total || 99));

