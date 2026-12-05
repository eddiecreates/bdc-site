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
function oracleHTML() {
  if (!N || N >= (L.total || N)) return '';
  const M = orcModel(); if (!M || !M.left) return '';
  const sims = orcSims(M, M.left), R = ORC_BASE = orcRun(M, M.left, null, sims, 7919 * N + 17), out = orcOut(M);
  const order = M.ps.map((p, i) => i).sort((a, b) => R.title[b] - R.title[a] || M.cur[b] - M.cur[a]);
  const live = order.filter(i => !out[i]), fav = order[0], favP = R.title[fav];
  const rows = order.filter(i => !out[i]).map(i => `<div class="orc-r ${out[i] ? 'out' : ''}" data-oi="${i}"><span class="orc-n">${esc(M.ps[i])}</span><span class="orc-b"><i style="width:${(R.title[i] * 100).toFixed(2)}%"></i></span><b>${out[i] ? 'Out' : orcPct(R.title[i])}</b><em></em></div>`).join('');
  /* the story in two lines */
  const leadN = M.ps[R.lead], gap = M.cur[R.lead] - Math.max(...M.cur.filter((c, i) => i !== R.lead));
  let l1 = `<b>${esc(M.ps[fav])}</b> wins it in <b>${orcPct(favP)}</b> of ${(sims).toLocaleString('en-GB')} simulated endings.`;
  if (live.length === 1) l1 = `<b>${esc(leadN)}</b> has it wrapped up. Nobody can catch ${gap > 0 ? 'them' : 'up'} now; the rest are playing for pride (and the podium).`;
  let l2 = '';
  if (live.length > 1 && fav === R.lead && R.leadOut > .005 && R.leadOutSkip > .5) l2 = `When ${esc(leadN)} does blow it, it's mostly by not turning up: that's how ${Math.round(R.leadOutSkip * 100)}% of those endings go.`;
  else if (live.length > 1 && fav !== R.lead) l2 = `${esc(leadN)} is top of the table, but the model rates ${esc(M.ps[fav])} as the better player. Points aren't everything.`;
  /* what-if machine: pick who wins each of the next weeks */
  const wk = Math.min(3, M.left), cands = live.slice(0, 6);
  const whatIf = live.length > 1 ? `<div class="orc-w"><div class="orc-wh"><h3>What if…</h3><button type="button" class="orc-reset" data-orc-reset hidden>Reset</button></div><p class="orc-ws">Pick who wins ${wk > 1 ? 'the next few weeks' : 'next week'} and watch the odds react.</p>
${Array.from({ length: wk }, (_, k) => `<div class="orc-wk"><span>Week ${N + k + 1}</span><div class="orc-ch" role="group" aria-label="Winner of week ${N + k + 1}"><button type="button" class="on" data-orc-w="${k}" data-orc-p="-1">Let it play out</button>${cands.map(i => `<button type="button" data-orc-w="${k}" data-orc-p="${i}">${esc(M.ps[i])}</button>`).join('')}</div></div>`).join('')}
<p class="orc-say" aria-live="polite"></p>${(() => { const ch = live.filter(i => i !== R.lead).slice(0, 3); if (!ch.length || M.left > 6) return ''; const sw = M.pts[0] + M.pts[4] + M.pts[5];
  return `<div class="orc-m"><h3>The maths</h3>${ch.map(i => { const g = M.cur[R.lead] - M.cur[i]; return `<div><b>${esc(M.ps[i])}</b><span>${g > 0 ? `needs to outscore ${esc(leadN)} by <i>${g + 1}</i> over the last ${M.left === 1 ? 'week' : M.left + ' weeks'} (${g} forces a play-off)` : g === 0 ? `level with ${esc(leadN)}: just finish above them` : `leads by ${-g}`}</span></div>`; }).join('')}<p>Most anyone can gain on someone else in a week: ${sw} points (a win, top score and flair, while the other stays home).</p></div>`; })()}</div>` : '';
  /* final table forecast heatmap */
  const exp = i => R.pos[i].reduce((a, v, j) => a + v * (j + 1), 0), byExp = M.ps.map((p, i) => i).sort((a, b) => exp(a) - exp(b)), cols = Math.min(M.ps.length, 10);
  const heat = `<div class="orc-hm" role="table" aria-label="Final table forecast: chance of each finishing position" style="--c:${cols}"><div class="orc-hr hd" role="row"><span role="columnheader">Finish</span>${Array.from({ length: cols }, (_, j) => `<i role="columnheader">${j + 1}${j === cols - 1 && cols < M.ps.length ? '+' : ''}</i>`).join('')}</div>
${byExp.map(i => `<div class="orc-hr" role="row"><span role="rowheader">${esc(M.ps[i])}</span>${Array.from({ length: cols }, (_, j) => { const v = j === cols - 1 ? R.pos[i].slice(j).reduce((a, b) => a + b, 0) : R.pos[i][j]; return `<i role="cell" title="${esc(M.ps[i])}: ${orcPct(v)} to finish ${ordn(j + 1)}${j === cols - 1 && cols < M.ps.length ? ' or lower' : ''}" style="--v:${Math.min(1, v * 1.6).toFixed(3)}">${v >= .095 ? Math.round(v * 100) : ''}</i>`; }).join('')}</div>`).join('')}</div>`;
  return `<section class="orc" id="orc"><div class="orc-hd"><div><h2 class="pg-t wk-t">The Oracle</h2><div class="kick" style="margin-top:10px">${M.left} week${M.left > 1 ? 's' : ''} left · every ending simulated</div></div></div>
<div class="orc-g"><div class="orc-t"><h3>Title odds</h3><div class="orc-l">${rows}</div>${out.some(Boolean) && live.length > 1 ? `<p class="orc-outl"><span>Mathematically out</span>${order.filter(i => out[i]).map(i => esc(M.ps[i])).join(', ')}</p>` : ''}<p class="orc-st">${l1}</p>${l2 ? `<p class="orc-st dim">${l2}</p>` : ''}</div>${whatIf}</div>
<div class="orc-f"><h3>Final table forecast</h3><p class="orc-ws">The chance of each player finishing in each position.</p>${heat}</div>
<p class="orc-how">How it works: in every simulated week, who turns up comes from each player's attendance over their last 8 weeks, and the finishing order from their power ratings. Then it plays out the rest of the season, thousands of times.</p></section>`; }
/* what-if: rerun with forced winners and animate the bars */
function orcWhatIf(sec) {
  const M = orcModel(); if (!M || !ORC_BASE) return; const forced = {}; let any = false;
  sec.querySelectorAll('.orc-ch').forEach(g => { const b = g.querySelector('button.on'); const p = b ? +b.dataset.orcP : -1; if (p > -1) { forced[+b.dataset.orcW] = p; any = true; } });
  const R = any ? orcRun(M, M.left, forced, orcSims(M, M.left), 7919 * N + 17) : ORC_BASE, out = orcOut(M);
  sec.querySelectorAll('.orc-r').forEach(r => { const i = +r.dataset.oi, v = R.title[i], d = Math.round((v - ORC_BASE.title[i]) * 100);
    r.querySelector('.orc-b i').style.width = (v * 100).toFixed(2) + '%'; r.querySelector('b').textContent = out[i] ? 'Out' : orcPct(v);
    const em = r.querySelector('em'); em.textContent = any && d ? (d > 0 ? '▲' + d : '▼' + -d) : ''; em.className = d > 0 ? 'up' : d < 0 ? 'dn' : ''; });
  const say = sec.querySelector('.orc-say'), rs = sec.querySelector('[data-orc-reset]'); rs.hidden = !any;
  if (!any) { say.textContent = ''; return; }
  const ord = M.ps.map((p, i) => i).sort((a, b) => R.title[b] - R.title[a]), top = ord[0], mv = M.ps.map((p, i) => i).sort((a, b) => Math.abs(R.title[b] - ORC_BASE.title[b]) - Math.abs(R.title[a] - ORC_BASE.title[a]))[0];
  const picks = Object.keys(forced).sort().map(k => `${M.ps[forced[k]]} wins week ${N + +k + 1}`), dm = Math.round((R.title[mv] - ORC_BASE.title[mv]) * 100);
  say.innerHTML = R.title[top] >= .995 ? `If ${esc(picks.join(' and '))}, it's all over: <b>${esc(M.ps[top])}</b> is champion in practically every ending.`
    : `If ${esc(picks.join(' and '))}: <b>${esc(M.ps[top])}</b> ${orcPct(R.title[top])}${R.title[ord[1]] > .2 ? `, <b>${esc(M.ps[ord[1]])}</b> ${orcPct(R.title[ord[1]])}${Math.abs(R.title[top] - R.title[ord[1]]) < .12 ? '. Basically a coin flip' : ''}` : ''}. Biggest mover: ${esc(M.ps[mv])}, ${dm > 0 ? 'up' : 'down'} ${Math.abs(dm)}%.`; }

/* ---------- The Bookie (Home) ---------- */
const ORC_LAD = [[1, 20], [1, 12], [1, 8], [1, 6], [1, 5], [1, 4], [2, 7], [1, 3], [2, 5], [4, 9], [1, 2], [4, 7], [8, 13], [4, 6], [8, 11], [4, 5], [5, 6], [10, 11], [1, 1], [11, 10], [6, 5], [5, 4], [11, 8], [6, 4], [13, 8], [7, 4], [15, 8], [2, 1], [9, 4], [5, 2], [11, 4], [3, 1], [10, 3], [7, 2], [4, 1], [9, 2], [5, 1], [11, 2], [6, 1], [13, 2], [7, 1], [15, 2], [8, 1], [9, 1], [10, 1], [12, 1], [14, 1], [16, 1], [20, 1], [25, 1], [33, 1], [40, 1], [50, 1], [66, 1], [80, 1], [100, 1], [150, 1], [250, 1], [500, 1]];
/* a probability -> bookie odds (with the house's cut, always rounded in the house's favour) */
function orcOdds(p) { const q = Math.min(.96, p * 1.16 + .004), dec = 1 / q; let best = ORC_LAD[0]; for (const f of ORC_LAD) { if (f[0] / f[1] + 1 <= dec) best = f; else break; } return best; }
const orcOf = f => f[0] === f[1] ? 'Evens' : f[0] + '/' + f[1], orcDec = f => f[0] / f[1] + 1;
/* the slip is the same all week (same data, same seed), so it's worked out once and kept */
function bookieHTML() {
  const key = 'bp2:' + SEASON + ':' + N + ':' + L.total + ':' + JSON.stringify(L.nights[N - 1] || {}).length + ':' + ((L.nights[N - 1] || {}).bets || []).length;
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
  if (N && M.left && !ORC_BASE) ORC_BASE = orcRun(M, M.left, null, orcSims(M, M.left), 7919 * N + 17);
  /* season markets, from the full-season simulation (only outcomes that can still happen) */
  const B = ORC_BASE, out = orcOut(M);
  if (B && N && M.left) {
    const t = M.ps.map((p, i) => i).sort((x, y) => B.title[y] - B.title[x]);
    const ch = t.find(i => B.title[i] > .004 && B.title[i] < .5 && !out[i]);
    if (ch != null) sp.push([`${M.ps[ch]} to win ${SEASON}`, B.title[ch], 'Outright', `title:${M.ps[ch]}`]);
    else if (B.title[t[0]] > .5) sp.push([`${M.ps[t[0]]} to win ${SEASON}`, B.title[t[0]], 'Outright', `title:${M.ps[t[0]]}`]);
    if (B.poff > .004) sp.push(['The title to be settled by a play-off', B.poff, 'Play-off', 'poff']);
    /* the race for 3rd: the most open position that isn't settled */
    const br = M.ps.map((p, i) => i).filter(i => B.pos[i][2] > .08 && B.pos[i][2] < .85).sort((x, y) => B.pos[y][2] - B.pos[x][2]);
    if (br.length > 1) sp.push([`${M.ps[br[1]]} to finish 3rd in the season`, B.pos[br[1]][2], 'Bronze', `bronze:${M.ps[br[1]]}`]);
  }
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
  const nv = [], pool = top.concat(auto, nov.slice(0, 5)), take = 3; while (nv.length < take && nv.length < pool.length) { const x = pick(pool); if (!nv.includes(x)) nv.push(x); }
  const PRI = ['Outright', 'Play-off', 'Bronze', 'Shock', 'Exacta', 'Drought', 'Iron man', 'Rare sighting'];
  const SEAS = new Set(['Outright', 'Play-off', 'Bronze', 'Miracle']), scope = k => SEAS.has(k) ? 'Season' : `Week ${wkN}`;
  const row = (k, t, o, c, mk, warn) => `<div class="bet-s${c ? ' ' + c : ''}" data-mk="${esc(mk || 'joke')}"${warn ? ` data-warn="${esc(warn)}"` : ''}><small class="${SEAS.has(k) ? 'sc-s' : 'sc-w'}">${scope(k)}</small><span>${esc(t)}</span><b class="bet-o">${o}</b></div>`;
  /* both columns the same length: jokes fill the end, real markets the rest */
  const fun = (miracle ? [row(miracle[2], miracle[0], miracle[1], 'nov', miracle[3], 'Mathematically impossible. Your Baddy Bucks, your funeral.')] : []).concat(nv.map(([t, f, mk]) => row('Novelty', t, typeof f === 'string' ? f : orcOf(f), 'nov', mk)));
  const real = sp.sort((x, y) => PRI.indexOf(x[2]) - PRI.indexOf(y[2])).map(([t, p, k, mk]) => row(k, t, orcOf(orcOdds(p)), '', mk));
  const want = Math.max(3, ord.length), nFun = Math.min(fun.length, Math.max(want >= 6 ? 4 : 2, want - real.length));
  const spec = real.slice(0, want - nFun).concat(fun.slice(0, nFun)).join('');
  return `<section class="bet" id="bookie"><div class="bet-hd"><div><h2 class="pg-t wk-t">Baddy Power</h2><div class="kick" style="margin-top:10px">Week ${wkN} prices · ${M.ps.length} runners</div></div><div class="bet-stamp" aria-hidden="true">UN<br>LICENSED</div></div>
<div class="bet-g"><div class="bet-m"><h3>To win week ${wkN}</h3><div class="bet-l">${win}</div></div><div class="bet-m"><h3>Specials</h3><div class="bet-sl">${spec}</div></div></div>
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

/* clicks: what-if picks, reset, and rivalry squares */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-orc-w]'); if (b) { const g = b.parentElement; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); orcWhatIf(b.closest('.orc')); return; }
  const r = e.target.closest('[data-orc-reset]'); if (r) { const sec = r.closest('.orc'); sec.querySelectorAll('.orc-ch').forEach(g => g.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', !i))); orcWhatIf(sec); return; }
  const v = e.target.closest('[data-rv-a]'); if (v) { S.a = v.dataset.rvA; S.b = v.dataset.rvB; try { localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b])); } catch (x) {} if (location.hash === '#compare') render(); else location.hash = 'compare'; scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]')) { e.preventDefault(); e.target.click(); } });

/* ---------- Baddy Power: the floating betting slip that opens the Bookie ---------- */
const betOn = () => !(N && N >= (L.total || 99));
function betTeaser() { try { const M = orcModel(); if (!M) return ''; const R = orcRun(M, 1, null, 4000, 104729 * (N + 1) + 3), i = R.win1.indexOf(Math.max(...R.win1)); return `${M.ps[i]} ${orcOf(orcOdds(R.win1[i]))}`; } catch (e) { return ''; } }
function betOpen() { const html = bookieHTML(); if (!html) return; ORC_BASE = null;
  const o = document.createElement('div'); o.className = 'bet-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Baddy Power');
  o.innerHTML = `<div class="bet-pop"><div class="bet-top"><div class="bet-logo"><b>BADDY POWER.</b></div><p>The Bad Darts Club's unofficial, unlicensed, unhinged bookmaker</p><button type="button" class="bet-x" aria-label="Close">✕</button></div>${html}
<div class="bet-foot"><div class="bet-bp"><b>BP.</b></div><div class="bet-stake"><small>Total stake</small><b>Your dignity</b></div><div class="bet-code" aria-hidden="true"></div><p>For entertainment only. No money changes hands. Please throw responsibly.</p></div></div>`;
  document.body.appendChild(o); document.documentElement.classList.add('bet-lock'); void o.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add('in')));
  const close = () => { if (o.classList.contains('out')) return; o.classList.remove('in'); o.classList.add('out'); document.documentElement.classList.remove('bet-lock'); removeEventListener('keydown', esc2); setTimeout(() => o.remove(), 420); };
  const esc2 = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', esc2);
  /* the calculator + real (pretend) bets: tap a bet, type a stake, place it with your PIN */
  const BURL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
  const LSK = 'bdc_punter', me = (() => { try { return JSON.parse(localStorage.getItem(LSK) || 'null'); } catch (_) { return null; } })();
  let acct = me, bk = null;
  const foot = o.querySelector('.bet-foot'), stk = o.querySelector('.bet-stake'), cv = document.createElement('div'); cv.className = 'bet-calc'; cv.hidden = true;
  cv.innerHTML = `<div class="bc-pick"><small>Your bet</small><b></b></div><label class="bc-in"><small>Stake</small><span><input type="number" inputmode="numeric" min="1" step="1" value="5" onkeydown="if(event.key==='.'||event.key===',')event.preventDefault()" aria-label="Stake in Baddy Bucks"><i>BB</i></span></label><div class="bc-out"><small>Returns</small><b></b></div><button type="button" class="bc-go">Place bet</button><p class="bc-msg" aria-live="polite"></p>`;
  stk.after(cv); const inp = cv.querySelector('input'), go = cv.querySelector('.bc-go'), msg = cv.querySelector('.bc-msg');
  const ac = document.createElement('div'); ac.className = 'bet-acct'; o.querySelector('.bet-top').after(ac);
  const pun = document.createElement('div'); pun.className = 'bet-pun';
  /* the leaderboard is a second slip tucked behind this one: tap whichever is at the back to bring it forward */
  const pop = o.querySelector('.bet-pop'), stack = document.createElement('div'); stack.className = 'bet-stack'; pop.before(stack); stack.appendChild(pop); pop.classList.add('is-front');
  const lb = document.createElement('div'); lb.className = 'bet-pop bet-lb is-back'; lb.setAttribute('aria-label', 'Baddy Power leaderboard');
  lb.innerHTML = `<div class="bet-top"><div class="bet-logo"><b>LEADERBOARD.</b></div><p>Baddy Power punters, richest first</p><button type="button" class="bet-x" aria-label="Close">✕</button></div>`;
  lb.appendChild(pun); stack.appendChild(lb);
  const swap = () => { const f = stack.querySelector('.is-front'), b = stack.querySelector('.is-back'); f.classList.replace('is-front', 'is-back'); b.classList.replace('is-back', 'is-front'); stack.classList.toggle('flip'); o.scrollTop = 0; };
  stack.addEventListener('click', e => { if (e.target.closest('.bet-x')) return; const back = stack.querySelector('.is-back'); if (back && back.contains(e.target)) { e.preventDefault(); e.stopPropagation(); swap(); } }, true);

  const dec = t => { t = String(t).replace(/,/g, '').trim(); if (/^evens$/i.test(t)) return 2; const m = t.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); return m ? +m[1] / +m[2] + 1 : null; };
  const bb = v => Math.ceil(v - 1e-9).toLocaleString('en-GB') + ' BB';
  let sel = null;
  const upd = () => { if (!sel) return; const d = dec(sel.querySelector('.bet-o').textContent), st = Math.max(0, parseFloat(inp.value) || 0); cv.querySelector('.bc-out b').textContent = d ? bb(st * d) : '—'; gate(); };
  const gate = () => { if (!sel) return; const mk = sel.dataset.mk || '';
    if (!bk) { go.disabled = true; go.textContent = 'Place bet'; msg.textContent = 'Checking the bookie…'; return; }
    if (!bk.live) { go.disabled = true; go.textContent = 'Place bet'; msg.textContent = `Betting opens in Season ${bk.start.season}. Until then it's just maths.`; return; }
    if (bk.closes && Date.now() > bk.closes) { go.disabled = true; go.textContent = 'Closed'; msg.textContent = `Betting closed at 12 noon for week ${bk.week}.`; return; }
    if (!acct) { go.disabled = false; go.textContent = 'Log in to bet'; msg.textContent = ''; return; }
    { const k = mk.split(':')[0], a = mk.slice(mk.indexOf(':') + 1), me = x => String(x).trim().toLowerCase() === acct.player.toLowerCase();
      if ((['show', 'miss3', 'onept'].includes(k) && me(a)) || (k === 'exa' && me(a.split('>')[1] || ''))) { go.disabled = true; go.textContent = 'Place bet'; msg.textContent = "You can't bet against yourself. Nice try."; msg.classList.remove('calm'); return; } }
    const have = bk.balances[acct.player] || 0, st = Math.floor(parseFloat(inp.value) || 0);
    const bad = sel.dataset.warn || '', note = mk === 'joke' ? "The accountant decides this one once he hears what happened." : '';
    go.disabled = !(st >= 1 && st <= have); go.textContent = bad ? 'Bet anyway' : 'Place bet'; msg.textContent = st > have ? `You've only got ${bb(have)}.` : bad || note; msg.classList.toggle('calm', !bad && !!note && st <= have); };
  const drawAcct = () => {
    if (acct && bk) ac.innerHTML = `<span>Betting as <b>${esc(acct.player)}</b></span><span class="ba-bal">${bb(bk.balances[acct.player] || 0)}</span><button type="button" class="ba-out">Not you?</button>`;
    else if (acct) ac.innerHTML = `<span>Betting as <b>${esc(acct.player)}</b></span>`;
    else ac.innerHTML = bk && bk.live ? `<span>See your Baddy Bucks and place bets</span><button type="button" class="ba-in">Log in</button>` : bk ? `<span>Betting opens in Season ${bk.start.season}</span>` : `<span>${ac.dataset.err || 'Checking the bookie…'}</span>`;
    const lin = ac.querySelector('.ba-in'); if (lin) lin.onclick = e => { e.stopPropagation(); if (!o.querySelector('.bet-login')) login(ac).then(() => gate()); };
    const out = ac.querySelector('.ba-out'); if (out) out.onclick = e => { e.stopPropagation(); acct = null; try { localStorage.removeItem(LSK); } catch (_) {} drawAcct(); gate(); };
    if (!bk) { pun.innerHTML = `<div class="bp-h"><b>Standings</b><span>${ac.dataset.err || 'Fetching the standings…'}</span></div>`; return; }
    const rows = Object.entries(bk.balances).sort((x, y) => y[1] - x[1]);
    const mine = acct ? bk.bets.filter(b => b.player === acct.player).slice(-6).reverse() : [];
    pun.innerHTML = `<div class="bp-h"><b>Standings</b><span>${bk.final ? 'Final standings. Everyone starts the new season on 100.' : bk.live ? `Week ${bk.week} closes Friday 12 noon` : `Opens in Season ${bk.start.season}`}</span></div><p class="bp-acc">Our accountant is shit. Payouts come anywhere from 1 to 72 hours after the results.</p>
<div class="bp-g">${rows.map(([p, v], i) => `<div class="${acct && acct.player === p ? 'me' : ''}"><i>${i + 1}</i><span>${esc(p)}${typeof bpBadgeHTML === 'function' ? bpBadgeHTML(p) : ''}</span><b>${bb(v)}</b></div>`).join('')}</div>
${mine.length ? `<div class="bp-mine"><small>Your bets</small>${mine.map(b => `<div class="${String(b.status).toLowerCase()}"><span>${esc(b.bet)} <em>@ ${esc(b.odds)}</em></span><b>${b.status === 'Open' ? bb(b.stake) + (String(b.market).startsWith('joke') && b.week < bk.week ? ' · with the accountant' : ' on') : b.status === 'Won' ? '+' + bb(b.ret) : b.status === 'Void' ? 'Void' : 'Lost'}</b></div>`).join('')}</div>` : ''}`; };
  const load = () => fetch(BURL + '?bets=1').then(r => r.json()).then(j => { if (j && j.ok && j.balances) { bk = j; drawAcct(); gate(); } else { msg.textContent = 'The bookie is still setting up.'; ac.dataset.err = 'Betting isn\'t switched on yet: the bookie is still setting up.'; drawAcct(); } }).catch(() => { msg.textContent = "Couldn't reach the bookie."; ac.dataset.err = "Couldn't reach the bookie. Try again in a minute."; drawAcct(); });
  drawAcct(); load();
  const login = (host) => new Promise(res => {
    const f = document.createElement('form'); f.className = 'bet-login';
    f.innerHTML = `<b>Your PIN</b><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Your 4-digit PIN" required><button type="submit">Go</button><button type="button" class="bl-x">Cancel</button><p></p>`;
    (host || cv).after(f); const pi = f.querySelector('input'); pi.focus();
    f.querySelector('.bl-x').onclick = () => { f.remove(); res(null); };
    const send = () => { const pin = pi.value.trim(); if (!/^\d{4}$/.test(pin)) return; f.querySelector('p').textContent = 'Checking…';
      fetch(BURL, { method: 'POST', body: JSON.stringify({ betLogin: { pin } }) }).then(r => r.json()).then(j => {
        if (!j.ok) { f.querySelector('p').textContent = j.error || 'Nope'; pi.value = ''; pi.focus(); return; }
        bk = j; acct = { player: j.player, pin }; try { localStorage.setItem(LSK, JSON.stringify(acct)); } catch (_) {}
        f.classList.add('hi'); f.innerHTML = `<b>Hi ${esc(j.player)}</b><span>${bb(j.balances[j.player] || 0)} to play with</span>`;
        drawAcct(); setTimeout(() => { f.remove(); res(acct); }, 1100); })
        .catch(() => { f.querySelector('p').textContent = "Couldn't reach the bookie."; }); };
    pi.addEventListener('input', () => { pi.value = pi.value.replace(/\D/g, '').slice(0, 4); if (pi.value.length === 4) send(); });
    f.onsubmit = e => { e.preventDefault(); send(); };
  });
  go.addEventListener('click', async e => { e.stopPropagation(); if (!sel) return;
    if (!acct) { if (o.querySelector('.bet-login')) return; if (!(await login())) return; gate(); if (go.disabled) return; }
    const d = { player: acct.player, pin: acct.pin, market: sel.dataset.mk, label: cv.querySelector('.bc-pick b').textContent.replace(/ @ [^@]+$/, ''), odds: sel.querySelector('.bet-o').textContent, stake: Math.floor(parseFloat(inp.value) || 0) };
    go.disabled = true; go.textContent = 'Placing…';
    fetch(BURL, { method: 'POST', body: JSON.stringify({ bet: d }) }).then(r => r.json()).then(j => {
      if (!j.ok) { msg.textContent = j.error || 'The bookie said no.'; if (/PIN/.test(j.error || '')) { acct = null; try { localStorage.removeItem(LSK); } catch (_) {} drawAcct(); } gate(); go.disabled = false; return; }
      bk = j; drawAcct(); if (typeof bdcTick === 'function') bdcTick(go); msg.textContent = `Bet placed. ${bb(d.stake)} on, good luck (you'll need it).`; go.textContent = 'Placed ✓'; setTimeout(gate, 2500); })
      .catch(() => { msg.textContent = "Couldn't reach the bookie."; go.disabled = false; go.textContent = 'Place bet'; }); });
  o.querySelectorAll('.bet-r, .bet-s').forEach(r => { r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', 'false'); });
  const pickRow = r => { if (sel) { sel.classList.remove('sel'); sel.setAttribute('aria-pressed', 'false'); }
    if (sel === r) { sel = null; cv.hidden = true; stk.hidden = false; return; }
    sel = r; r.classList.add('sel'); r.setAttribute('aria-pressed', 'true');
    const name = r.classList.contains('bet-r') ? `${(r.querySelector('.bet-n').firstChild || {}).textContent || ''} to win week ${N + 1}` : r.querySelector('span').textContent;
    cv.querySelector('.bc-pick b').textContent = `${name.trim()} @ ${r.querySelector('.bet-o').textContent}`; cv.hidden = false; stk.hidden = true; msg.textContent = ''; upd(); };
  o.addEventListener('click', e => { const r = e.target.closest('.bet-r, .bet-s'); if (r && o.contains(r)) pickRow(r); });
  o.addEventListener('keydown', e => { const r = e.target.closest && e.target.closest('.bet-r, .bet-s'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickRow(r); } });
  inp.addEventListener('input', upd);
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('.bet-x')) close(); }); o.scrollTop = 0; o.querySelector('.bet-x').focus({ preventScroll: true }); }
(() => { const mk = () => { if (!betOn() || document.getElementById('betfab')) return;
    const b = document.createElement('button'); b.id = 'betfab'; b.type = 'button'; b.className = 'bet-fab'; b.setAttribute('aria-label', `Open Baddy Power: predictions and odds for week ${N + 1}`);
    const t = betTeaser();
    b.innerHTML = `<span class="bf-band"><b>BADDY POWER.</b></span><span class="bf-body"><span class="bf-cols"><i>Selection</i><i>Week</i><i>Odds</i></span><span class="bf-msg">Week ${N + 1} predictions</span>${t ? `<span class="bf-fav">Fav: ${esc(t)}</span>` : ''}<span class="bf-bar" aria-hidden="true"></span></span>`;
    b.addEventListener('click', betOpen); document.body.appendChild(b);
    const fit = () => { const band = b.querySelector('.bf-band'), w = b.querySelector('.bf-band b'); if (!band || !w) return; w.style.fontSize = ''; let f = parseFloat(getComputedStyle(w).fontSize); while (f > 12 && w.scrollWidth > band.clientWidth - 18) { f -= 1; w.style.fontSize = f + 'px'; } };
    fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); addEventListener('resize', fit); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(mk, 600)); else setTimeout(mk, 600); })();
