/* ---------- 2027 World Rankings and World Championship (owner, 10 Dec 2026) ----------
   Seasons 2, 3 and 4 decide the seeds. Each season's finishing position earns hidden ranking points (RPTS; anyone else who played
   gets 1); the site only ever shows the seed. Ties: best single-season finish, then power rating. Season 1 doesn't count.
   Everyone who plays a counting season is in, so seeds, groups and bracket redraw themselves whenever someone new turns up.
   Groups of 3 (an extra player makes a group of 4), seeds snaked across the groups so the top half is spread out.
   Top two in each group go through; group winners meet a runner-up from another group; spare places are byes for the best seeds.
   Results come from the Matches tab: Stage (Group / Last 16 / Quarter-final / Semi-final / Final), Group, Player 1, Player 2, Legs 1, Legs 2. */
const WC = {
  year: 2027,
  seasons: [2, 3, 4],
  name: '2027 World Championship',
  when: 'Mon 13 – Fri 24 Dec 2027',
  fmt: '501, best of 3 legs. Semi-finals and final: best of 5.'
};
const RPTS = [25, 18, 15, 12, 10, 8, 6, 4, 2];
/* Prize money (just for fun, owner): made from the same hidden points, curved so a strong year (~62 pts) is about £5m and one
   week's appearance is a few thousand; a fixed random wobble per player (same on every load) makes the numbers look real,
   and each seed always has less than the one above. */
function wcHash(t) {
  let h = 2166136261;
  for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}
function wcPrize(seeds) {
  let prev = Infinity;
  seeds.forEach(s => {
    let m = 5e6 * Math.pow(s.pts / 62, 1.6) * (0.95 + 0.1 * wcHash(s.p + ':' + s.pts));
    m = Math.round(Math.max(2000 + wcHash(s.p) * 6000, m) / 10) * 10;
    if (m >= prev) m = prev - Math.round((800 + wcHash(s.p + s.seed) * 4000) / 10) * 10;
    s.prize = Math.max(1000, m);
    prev = s.prize;
  });
  return seeds;
}
const wcGBP = n => '£' + Math.round(n).toLocaleString('en-GB');

/* the counting seasons as tables in finishing order; the live one can be wound back a week (for the movement arrows) */
function wcTables(back) {
  return WC.seasons.map(no => {
    if (no === L.seasonNo && N) return { no, live: N < (L.total || 99), t: back ? (N > 1 ? tableAt(N - 1) : []) : standings };
    const h = Object.values(L.history || {}).find(x => x.seasonNo === no);
    return h && h.table ? { no, live: !!h.status, t: h.table } : { no, live: false, t: [] };
  });
}
function wcSeeds(back) {
  const tabs = wcTables(back),
    pl = {};
  tabs.forEach(s =>
    s.t
      .filter(x => x.played > 0)
      .forEach((x, i) => {
        const p = x.name;
        pl[p] = pl[p] || { p, pts: 0, best: 99, fin: {} };
        pl[p].pts += RPTS[i] || 1;
        pl[p].best = Math.min(pl[p].best, i + 1);
        pl[p].fin[s.no] = i + 1;
      })
  );
  return Object.values(pl)
    .sort((a, b) => b.pts - a.pts || a.best - b.best || ((PWR[b.p] || {}).r || 0) - ((PWR[a.p] || {}).r || 0) || a.p.localeCompare(b.p))
    .map((x, i) => Object.assign(x, { seed: i + 1 }));
}
/* seeds snaked across groups: 1,2,3,4 then 8,7,6,5 … so every group gets one of the top half */
function wcGroups(seeds) {
  if (seeds.length < 3) return [];
  const G = Math.max(1, Math.floor(seeds.length / 3)),
    gs = Array.from({ length: G }, (_, i) => ({ id: 'ABCDEFGHIJKL'[i], ps: [] }));
  seeds.forEach((s, i) => {
    const row = Math.floor(i / G),
      k = i % G;
    gs[row % 2 ? G - 1 - k : k].ps.push(s);
  });
  return gs;
}
const wcM = () => L.matches || [];
const wcSame = (m, a, b) => (m.a === a && m.b === b) || (m.a === b && m.b === a);
function wcGroupTable(g) {
  const rows = g.ps.map(s => ({ s, p: s.p, pl: 0, w: 0, lf: 0, la: 0 }));
  wcM()
    .filter(m => /group/i.test(m.stage))
    .forEach(m => {
      const A = rows.find(r => r.p === m.a),
        B = rows.find(r => r.p === m.b);
      if (!A || !B || m.la == null || m.lb == null) return;
      A.pl++;
      B.pl++;
      A.lf += m.la;
      A.la += m.lb;
      B.lf += m.lb;
      B.la += m.la;
      if (m.la > m.lb) A.w++;
      else if (m.lb > m.la) B.w++;
    });
  rows.sort((a, b) => b.w - a.w || b.lf - b.la - (a.lf - a.la) || a.s.seed - b.s.seed);
  const games = (g.ps.length * (g.ps.length - 1)) / 2,
    done = rows.reduce((t, r) => t + r.pl, 0) / 2;
  return {
    rows,
    done: done >= games,
    started: done > 0,
    fixtures: g.ps.flatMap((a, i) =>
      g.ps.slice(i + 1).map(b => ({ a: a.p, b: b.p, m: wcM().find(m => /group/i.test(m.stage) && wcSame(m, a.p, b.p)) }))
    )
  };
}
const wcOrder = n => (n === 1 ? [1] : wcOrder(n / 2).flatMap(s => [s, n + 1 - s]));
const WC_ROUND = n => ({ 2: 'Final', 4: 'Semi-final', 8: 'Quarter-final', 16: 'Last 16', 32: 'Last 32' })[n];
/* the knockout: group winners are seeds 1..G (best group first), the runner-up from the next group along fills G+1..2G */
function wcBracket(gs) {
  const G = gs.length;
  if (!G) return [];
  const tb = gs.map(g => ({ g, t: wcGroupTable(g) })),
    Q = [];
  tb.forEach((x, i) => {
    Q[i] = { lab: 'Winner ' + x.g.id, p: x.t.rows[0] && x.t.rows[0].p, prov: !x.t.done };
  });
  tb.forEach((x, i) => {
    const j = (i + G - 1) % G;
    Q[2 * G - 1 - j] = { lab: 'Runner-up ' + x.g.id, p: x.t.rows[1] && x.t.rows[1].p, prov: !x.t.done };
  });
  let size = 2;
  while (size < Q.length) size *= 2;
  let slots = wcOrder(size).map(s => Q[s - 1] || null),
    rounds = [];
  while (slots.length > 1) {
    const name = WC_ROUND(slots.length),
      ms = [];
    for (let i = 0; i < slots.length; i += 2) {
      const a = slots[i],
        b = slots[i + 1];
      const m = a && b && a.p && b.p ? wcM().find(x => !/group/i.test(x.stage) && wcSame(x, a.p, b.p)) : null;
      const la = m ? (m.a === a.p ? m.la : m.lb) : null,
        lb = m ? (m.a === a.p ? m.lb : m.la) : null;
      const win = !b ? a : !a ? b : la != null && lb != null && la !== lb ? (la > lb ? a : b) : null;
      ms.push({ a, b, la, lb, win, bye: !a || !b });
    }
    rounds.push({ name, ms });
    slots = ms.map((m, i) => (m.win ? { lab: m.win.lab, p: m.win.p, prov: m.win.prov } : { lab: `${name} ${i + 1} winner`, p: null }));
  }
  return rounds;
}

function wcFace(p) {
  const im = IMAGES[p];
  return im ? `<img src="${esc(im.sm)}" alt="" loading="lazy" decoding="async">` : `<i>${esc((p || '?')[0])}</i>`;
}
function worldPage() {
  const seeds = wcPrize(wcSeeds()),
    prev = wcSeeds(true),
    gs = wcGroups(seeds),
    live = wcTables().some(s => s.live || !s.t.length);
  const me = typeof meName === 'function' ? meName() : '';
  const upcoming = (L.next ? [L.next] : []).concat(L.later || []);
  const seasonsRow =
    WC.seasons
      .map(no => {
        const t = wcTables().find(s => s.no === no),
          on = no === L.seasonNo,
          h = Object.values(L.history || {}).find(x => x.seasonNo === no);
        const nm = on ? SEASON : h ? h.season : (upcoming.find(u => u.no === no) || {}).name || 'Name TBC',
          st = t.t.length ? (t.live ? 'In progress' : 'Finished') : 'Coming up';
        return `<div class="wc-s${on ? ' on' : ''}"><small>Season ${no}</small><b>${esc(nm)}</b><span>${st}</span></div>`;
      })
      .join('') + `<div class="wc-s wc-f"><small>December</small><b>${esc(WC.name)}</b><span>${esc(WC.when)}</span></div>`;
  // on phones 2027 is a Club tab, so the Club tabs stay on top to get back to the others (desktop has 2027 in the menu)
  const head = `<div class="wc-club">${clubSeg('world')}</div><section class="wc-hd"><h1 class="pg-t">2027 World Rankings</h1><p class="wc-sub">Seasons 2, 3 and 4 decide the seeds for the ${esc(WC.name)}. Everyone who plays is in.${live ? ' <b>Seeds are provisional until Season 4 ends.</b>' : ''}</p><div class="wc-ss">${seasonsRow}</div></section>`;
  if (!seeds.length)
    return (
      head +
      `<section class="box wc-empty"><b>The race starts in January.</b><p>Seeds appear after the first week of ${esc((L.next || {}).name || 'Season 2')}. Play any week in Seasons 2, 3 or 4 and you’re in the draw.</p></section>`
    );
  const mv = s => {
    const o = prev.find(x => x.p === s.p);
    if (!o) return '<em class="wc-new">New</em>';
    const d = o.seed - s.seed;
    return d > 0 ? `<em class="wc-up">▲${d}</em>` : d < 0 ? `<em class="wc-dn">▼${-d}</em>` : '<em class="wc-eq">–</em>';
  };
  const table = `<section class="box wc-tb"><div class="wc-r wc-h"><span>Seed</span><span>Player</span><span>Prize money</span><span></span></div>${seeds.map(s => `<a class="wc-r${s.p === me ? ' me' : ''}" href="${playerHref(s.p)}"><span class="wc-n">${s.seed}</span><span class="wc-p">${wcFace(s.p)}<b>${esc(s.p)}</b></span><span class="wc-pz">${wcGBP(s.prize)}</span><span class="wc-m">${mv(s)}</span></a>`).join('')}<p class="wc-note">Prize money is just for fun. No real money changes hands.</p></section>`;
  const groups = gs
    .map(g => {
      const t = wcGroupTable(g);
      return `<div class="wc-g"><div class="wc-gh"><b>Group ${g.id}</b><span>${t.done ? 'Finished' : t.started ? 'In play' : g.ps.length + ' players'}</span></div>
${t.rows.map((r, i) => `<div class="wc-gr${i < 2 && t.started ? ' q' : ''}${r.p === me ? ' me' : ''}"><span class="wc-sd">${r.s.seed}</span>${wcFace(r.p)}<b>${esc(r.p)}</b>${t.started ? `<span class="wc-w">${r.w}W</span><span class="wc-ld">${r.lf - r.la > 0 ? '+' : ''}${r.lf - r.la}</span>` : ''}</div>`).join('')}
<div class="wc-fx">${t.fixtures.map(f => `<div><span>${esc(f.a)}</span><b>${f.m ? `${f.m.a === f.a ? f.m.la : f.m.lb}–${f.m.a === f.a ? f.m.lb : f.m.la}` : 'v'}</b><span>${esc(f.b)}</span></div>`).join('')}</div></div>`;
    })
    .join('');
  const rounds = wcBracket(gs),
    side = (x, l, w) =>
      !x
        ? '<div class="wc-k bye">Bye</div>'
        : `<div class="wc-k${w ? ' w' : ''}${x.p === me && x.p ? ' me' : ''}">${x.p ? `${wcFace(x.p)}<b>${esc(x.p)}</b>` : `<b class="tbc">${esc(x.lab)}</b>`}${l != null ? `<span>${l}</span>` : ''}</div>`;
  const bracket = `<div class="wc-br" style="--rounds:${rounds.length}">${rounds.map(r => `<div class="wc-rd"><h4>${esc(r.name)}${r.name === 'Final' || r.name === 'Semi-final' ? ' <small>best of 5</small>' : ''}</h4>${r.ms.map(m => `<div class="wc-mt${m.bye ? ' wc-by' : ''}">${side(m.a, m.la, m.win && m.win === m.a && !m.bye)}${side(m.b, m.lb, m.win && m.win === m.b && !m.bye)}</div>`).join('')}</div>`).join('')}</div>`;
  const started = wcM().length > 0;
  return (
    head +
    table +
    `<section class="wc-ch"><div class="wc-chh"><h2 class="pg-t">${esc(WC.name)}</h2><p>${esc(WC.when)} · ${esc(WC.fmt)} Games can be played any day, arranged between the players.${started ? '' : ` <b>The draw if it started today: ${seeds.length} players, ${gs.length} group${gs.length === 1 ? '' : 's'}.</b>`}</p></div>
<h3 class="wc-k3">Group stage <span>Top two go through</span></h3><div class="wc-gs">${groups}</div><h3 class="wc-k3">Knockout <span>The best group winners get byes; winners face a runner-up from another group</span></h3>${bracket}</section>`
  );
}
