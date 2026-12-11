/* ---------- achievements + on-phone collection (branch) ---------- */
function colGet() {
  try {
    return JSON.parse(localStorage.getItem('darts_collection') || '{}');
  } catch (e) {
    return {};
  }
}
function colSet(k, v) {
  try {
    const c = colGet();
    c[k] = Object.assign(c[k] || {}, v);
    localStorage.setItem('darts_collection', JSON.stringify(c));
  } catch (e) {}
}
const ACH = [
  ['first', 'First blood', 'Win a week', 'trophy'],
  ['double', 'Back to back', 'Win 2 weeks in a row', 'flame'],
  ['hat', 'Hat-trick', 'Win 3 weeks in a row', 'crown'],
  ['sweep', 'Clean sweep', 'Win both games in a week, no tiebreak needed', 'sweep'],
  ['podium', 'Podium regular', 'Finish top 3 five times', 'medal'],
  ['giant', 'Giant killer', 'Finish above the leader while in the bottom half', 'giant'],
  ['main', 'Main event', 'Win 3 main games', 'dart'],
  ['side', 'Side hustle', 'Win 3 side games', 'dice'],
  ['jack', 'Jack of all trades', 'Win Follow the leader, Halve it and Killer at least once each', 'jack'],
  ['ice', 'Ice cold', 'Win 3 tiebreaks', 'bolt'],
  ['bulln', 'Bull nerves', 'Win a bull-off', 'bull'],
  ['lastman', 'Last man standing', 'Win a play-off against 3 or more players', 'flag'],
  ['ton', 'Ton up', 'Hit a 100+ visit', 't:100'],
  ['ton40', 'Ton-forty', 'Hit a 140+ visit', 't:140'],
  ['max', 'Maximum', 'Hit a 180', 't:180'],
  ['topsc', 'Top scorer', 'Have the top score of the week 3 times', 'star'],
  ['tonclub', 'Ton club', 'Three 100+ visits in one week', 'stack'],
  ['bullseye', 'Bullseye', 'Finish on the bull', 'dot'],
  ['bigco', 'Ton-up finish', 'Check out over 100', 'gem'],
  ['fifty', 'Half century', 'Average 50+ in a week', 't:50'],
  ['fulleng', 'Full English', 'Throw three 26s in one week', 'egg'],
  ['flair', 'Showman', 'Win a flair point', 'spark'],
  ['triple', 'Triple crown', 'Win the week, the top visit point and the flair point, all in the same week', 'prism'],
  ['comeback', 'Comeback kid', 'Win a week straight after finishing last', 'up'],
  ['spoon', 'Spoon survivor', 'Get the wooden spoon, then a podium next time out', 'spoon'],
  ['iron5', 'Iron man', 'Play 5 weeks in a row', 'iron'],
  ['iron10', 'Iron man II', 'Play 10 weeks in a row', 'iron'],
  ['iron15', 'Iron man III', 'Play 15 weeks in a row', 'iron'],
  ['debut', 'Debut', 'Play your first week', 'dart'],
  ['reg3', 'Regular', 'Play 3 weeks in a season', 'iron'],
  ['ten', 'Ten points', 'Score 10 points in your career', 'dart'],
  ['pod1', 'First podium', 'Finish top 3 for the first time', 'dart']
];
const AICON = {
  egg: 'M12 3c4.5 0 8 2.6 8 6.6 0 2.4-1.6 3.4-1.6 5.6 0 3.4-3 5.8-6.8 5.8-4 0-7.6-2.2-7.6-6.4 0-2.6 1.6-3.6 1.6-6S8 3 12 3zM12 9.2a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  iron: 'M7 3v3M17 3v3M4 7h16M5 5h14v15H5zM9 13.5l2 2 4-4',
  dart: 'M5 19 15 9M15 9l1.5-5L20 7.5 15 9M5 19l-1 1M7 17l-3-1 2-2',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
  flame: 'M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 2 3 4',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z',
  sweep: 'M3 12l4 4 7-8M10 16l1 1 9-10',
  medal: 'M8 3l4 6 4-6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  giant: 'M6 18 18 6M9 6h9v9',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  dice: 'M5 4h14v16H5zM9 8h.01M15 8h.01M9 16h.01M15 16h.01M12 12h.01',
  jack: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  bolt: 'M13 2 4 14h6l-1 8 9-12h-6z',
  bull: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  flag: 'M5 21V4h12l-2.5 4L17 12H5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  stack: 'M4 7h16M4 12h16M4 17h16',
  dot: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  up: 'M12 20V5M5 12l7-7 7 7',
  spoon: 'M14 4a4 5 0 1 1-1 9l-7 7-2-2 7-7a4 5 0 0 1 3-7z',
  gem: 'M7 4h10l4 5-9 11L3 9zM3 9h18M10 4l2 16 2-16',
  prism: 'M12 3 21 19H3zM12 3v16M7.5 11h9'
};
const aIcon = k =>
  k.indexOf('t:') === 0
    ? `<em>${k.slice(2)}</em>`
    : `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${AICON[k]}"/></svg>`;
function seasonsForMedals() {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  const list = Object.keys(H)
    .map(k => ({ no: H[k].seasonNo || 1, label: 'S' + (H[k].seasonNo || 1), nights: H[k].nights || [] }))
    .filter(x => x.nights.length)
    .sort((a, b) => a.no - b.no);
  if (N && !list.some(x => x.no === (L.seasonNo || 1)))
    list.push({ no: L.seasonNo || 1, label: 'S' + (L.seasonNo || 1), nights: L.nights });
  return list;
}
let MEDALS = null;
function lifetimeMedals() {
  if (MEDALS) return MEDALS;
  const st = {},
    out = {},
    gp = p => st[p] || (st[p] = { got: {}, pods: 0, mw: 0, sw: 0, tw: 0, tops: 0, sides: new Set(), bv: 0, ba: 0, best: 0 });
  seasonsForMedals().forEach(se => {
    const pts = {},
      run = {},
      prev = {},
      att = {};
    se.nights.forEach(n => {
      const before = Object.keys(pts)
          .map(p => ({ p, t: pts[p] }))
          .sort((a, b) => b.t - a.t),
        leader = before[0],
        half = Math.ceil(before.length / 2);
      const maxF = Math.max(...n.r.map(r => r.f)),
        lowAvg = n.r.some(r => r.avg != null) ? n.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0].p : null,
        gs = n.games || [];
      n.r.forEach(r => {
        const p = r.p,
          s = gp(p),
          when = `${se.label} · Week ${n.n}`,
          un = id => {
            if (!s.got[id]) s.got[id] = when;
          };
        un('debut');
        if (r.f <= 3) un('pod1');
        s.cp = (s.cp || 0) + (r.tot || 0);
        if (s.cp >= 10) un('ten');
        (s.ws = s.ws || {})[se.label] = (s.ws[se.label] || 0) + 1;
        if (s.ws[se.label] >= 3) un('reg3');
        if (r.f === 1) {
          run[p] = (run[p] || 0) + 1;
          un('first');
        } else run[p] = 0;
        s.best = Math.max(s.best, run[p]);
        if (run[p] >= 2) un('double');
        if (run[p] >= 3) un('hat');
        if (r.f <= 3) {
          s.pods++;
          if (s.pods >= 5) un('podium');
        }
        const ri = before.findIndex(x => x.p === p),
          lr = leader && n.r.find(x => x.p === leader.p);
        if (ri >= half && lr && leader.p !== p && r.f < lr.f) un('giant');
        if (gs.some(g => g.t === 'Main' && g.w === p) && gs.some(g => g.t === 'Side' && g.w === p)) un('sweep');
        gs.forEach(g => {
          if (g.w !== p) return;
          if (g.t === 'Main') s.mw++;
          if (g.t === 'Side') {
            s.sw++;
            s.sides.add(g.g);
          }
          if (g.t === 'Tiebreak') {
            s.tw++;
            if (g.g === 'Bull-off') un('bulln');
            if (g.g === 'Play-off' && [g.w, g.p2, g.p3].concat(g.l || []).filter(Boolean).length >= 3) un('lastman');
          }
        });
        if (s.mw >= 3) un('main');
        if (s.sw >= 3) un('side');
        if (['Follow the leader', 'Halve it', 'Killer'].every(x => s.sides.has(x))) un('jack');
        if (s.tw >= 3) un('ice');
        s.bv = Math.max(s.bv, r.v || 0);
        if ((r.v || 0) >= 100) un('ton');
        if ((r.v || 0) >= 140) un('ton40');
        if (r.t180 > 0) un('max');
        s.b26 = Math.max(s.b26 || 0, r.b26 || 0);
        if ((r.b26 || 0) >= 3) un('fulleng');
        if (r.tv > 0) {
          s.tops++;
          if (s.tops >= 3) un('topsc');
        }
        if ((r.ton || 0) >= 3) un('tonclub');
        if (r.bull) un('bullseye');
        s.bc = Math.max(s.bc || 0, r.co || 0);
        if ((r.co || 0) > 100) un('bigco');
        s.ba = Math.max(s.ba, r.avg || 0);
        if ((r.avg || 0) >= 50) un('fifty');
        if (r.fp > 0 || n.flair === p) un('flair');
        if (r.f === 1 && r.tv > 0 && (r.fp > 0 || n.flair === p)) un('triple');
        if (prev[p] && prev[p].last && r.f === 1) un('comeback');
        if (prev[p] && prev[p].spoon && r.f <= 3) un('spoon');
        prev[p] = { last: r.f === maxF && n.r.length > 1, spoon: lowAvg === p };
        pts[p] = (pts[p] || 0) + (r.tot || 0);
        att[p] = (att[p] || 0) + 1;
        s.iron = Math.max(s.iron || 0, att[p]);
        if (att[p] >= 5) un('iron5');
        if (att[p] >= 10) un('iron10');
        if (att[p] >= 15) un('iron15');
      });
      Object.keys(att).forEach(q => {
        if (!n.r.some(x => x.p === q)) att[q] = 0;
      });
    });
  });
  BDC_MANUAL_TROPHIES.forEach(m => {
    const s = gp(m.p),
      ids = m.id === 'max' ? ['max', 'ton40', 'ton'] : m.id === 'ton40' ? ['ton40', 'ton'] : [m.id];
    ids.forEach(id => {
      if (!s.got[id]) s.got[id] = m.when;
    });
  }); // a 180 is also a 140+ and a 100+
  Object.keys(st).forEach(p => {
    const s = st[p],
      pr = {
        double: `Best run so far: ${s.best}`,
        hat: `Best run so far: ${s.best}`,
        podium: `${s.pods} of 5`,
        main: `${s.mw} of 3`,
        side: `${s.sw} of 3`,
        jack: `${['Follow the leader', 'Halve it', 'Killer'].filter(x => s.sides.has(x)).length} of 3 side games`,
        ice: `${s.tw} of 3`,
        ton: `Best visit so far: ${s.bv}`,
        ton40: `Best visit so far: ${s.bv}`,
        max: `Best visit so far: ${s.bv}`,
        topsc: `${s.tops} of 3`,
        fifty: `Best average so far: ${s.ba}`,
        bigco: `Best checkout so far: ${s.bc || 0}`,
        fulleng: `${Math.min(s.b26 || 0, 3)} of 3 in one week`,
        iron5: `Best run so far: ${s.iron || 0} weeks`,
        iron10: `Best run so far: ${s.iron || 0} weeks`,
        iron15: `Best run so far: ${s.iron || 0} weeks`
      };
    out[p] = ACH.map(a => ({
      id: a[0],
      name: a[1],
      desc: a[2],
      icon: a[3],
      got: !!s.got[a[0]],
      when: s.got[a[0]] || '',
      prog: pr[a[0]] || ''
    }));
  });
  return (MEDALS = out);
}
function album() {
  const cw = innerWidth < 560 ? 92 : 132;
  const rows = standings
    .map(s => {
      const a = achievementsOf(s.name),
        n = a.filter(x => x.got).length;
      return `<div class="al-r"><div class="al-c">${cardHTML(cardOf(s.name), cw, { compact: true })}<div class="al-n"><b>${n}</b>/${ACH.length}</div></div>
<div class="al-g">${a.map(x => `<button class="al-m ${x.got ? 'on' : ''}" data-ach="${esc(x.name)}|${esc(x.desc)}|${x.got ? 1 : 0}|${esc(s.name)}|${esc(x.got ? '' : x.prog)}" aria-label="${esc(x.name)}${x.got ? '' : ', locked'}"><span class="al-i">${aIcon(x.icon)}</span><span class="al-l">${esc(x.name)}</span></button>`).join('')}</div></div>`;
    })
    .join('');
  const c = colGet(),
    sh = c.shiny || {},
    eg = c.eggs || {};
  const shinies = Object.keys(IMAGES)
    .map(
      p =>
        `<div class="cl-s ${sh[p] ? 'on' : ''}" title="${sh[p] ? 'Found ' + esc(sh[p]) : 'Not found yet'}">${sh[p] ? `<img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt="">` : '<span>?</span>'}<i>${sh[p] ? esc(p) : '???'}</i></div>`
    )
    .join('');
  const SECRETS = [
    ['e180', 'One hundred and eighty', 'Found the 180'],
    ['shame', 'Hall of Shame', 'Opened the Hall of Shame'],
    ['gold', 'Cheater', 'Summoned a gold card']
  ];
  const secrets = SECRETS.map(
    x =>
      `<div class="cl-e ${eg[x[0]] ? 'on' : ''}"><b>${eg[x[0]] ? esc(x[1]) : '???'}</b><span>${eg[x[0]] ? esc(x[2]) : 'Secret. Keep looking.'}</span></div>`
  ).join('');
  const nsh = Object.keys(sh).length,
    nse = SECRETS.filter(x => eg[x[0]]).length;
  return `<section style="display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 16px"><h2 class="pg-t wk-t">Achievements</h2><span class="lbl" style="font-size:13px">Unlocked from results this season · tap a badge</span></div><div class="al">${rows}</div><div class="al-o" id="alo"></div></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ach]');
  if (!b) return;
  const [n, d, g, p, pr] = b.dataset.ach.split('|');
  toast(
    `<b>${n}${g === '1' ? '' : ' (locked)'}</b>${d}${pr ? '<br><span style="color:var(--muted)">' + (g === '1' ? p + ' unlocked it · ' : '') + pr + '</span>' : ''}`,
    3600
  );
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dv]');
  if (b) {
    S.dv = b.dataset.dv;
    render();
  }
  const v = e.target.closest('[data-av]');
  if (v) {
    S.av = v.dataset.av;
    render();
  }
  const tr = e.target.closest('[data-trophy]');
  if (tr) {
    e.preventDefault();
    goTrophy(tr.dataset.trophy);
  }
});
function goTrophy(p) {
  S.av = 'trophy';
  document.querySelectorAll('.phm').forEach(m => (m.hidden = true));
  try {
    closeCard();
  } catch (e) {}
  document.querySelectorAll('.pull').forEach(x => x.remove());
  document.body.style.overflow = '';
  if (location.hash === '#archive') render();
  else location.hash = 'archive';
  setTimeout(() => {
    const r = p && [...document.querySelectorAll('.al-r[data-trp]')].find(x => x.dataset.trp === p);
    if (r) {
      r.scrollIntoView({ block: 'center', behavior: 'smooth' });
      r.classList.add('al-hl');
      setTimeout(() => r.classList.remove('al-hl'), 2400);
    } else scrollTo(0, 0);
  }, 500);
}

function posterHTML(p) {
  return `<div class="ghc">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt="">` : `<span class="ghc-i">${esc(p[0])}</span>`}<span class="gh-stamp">Player missing</span><b class="ghc-n">${esc(p)}</b></div>`;
}
function careerPanel(p) {
  const seasons = seasonsForMedals(),
    H = Object.assign({}, HISTORY || {}, L.history || {});
  const nameOf = no => {
    const k = Object.keys(H).find(k => (H[k].seasonNo || 1) === no);
    return no === (L.seasonNo || 1) ? L.season || SEASON : k || 'Season ' + no;
  };
  const all = [...new Set(seasons.flatMap(se => se.nights.flatMap(n => n.r.map(r => r.p))))];
  const rows = seasons
    .map(se => {
      const cum = {};
      se.nights.forEach(n => n.r.forEach(r => (cum[r.p] = (cum[r.p] || 0) + r.tot)));
      const order = Object.keys(cum).sort((a, b) => cum[b] - cum[a]),
        mine = se.nights.map(n => n.r.find(r => r.p === p)).filter(Boolean);
      if (!mine.length) return null;
      const live = se.no === (L.seasonNo || 1) && N < (L.total || N);
      return {
        no: se.no,
        name: nameOf(se.no),
        live,
        pos: order.indexOf(p) + 1,
        of: order.length,
        pts: cum[p] || 0,
        played: mine.length,
        wins: mine.filter(r => r.f === 1).length,
        pod: mine.filter(r => r.f <= 3).length,
        best: Math.max(...mine.map(r => r.tot)),
        weeks: se.nights.length
      };
    })
    .filter(Boolean);
  const tot = k => rows.reduce((a, r) => a + r[k], 0),
    titles = rows.filter(r => r.pos === 1 && !r.live).length;
  let bw = null;
  seasons.forEach(se =>
    se.nights.forEach(n => {
      const r = n.r.find(x => x.p === p);
      if (r && (!bw || r.tot > bw.v)) bw = { v: r.tot, n: n.n, s: se.no };
    })
  );
  const hh = {};
  seasons.forEach(se =>
    se.nights.forEach(n => {
      const a = n.r.find(x => x.p === p);
      if (!a) return;
      n.r.forEach(b => {
        if (b.p === p) return;
        const o = hh[b.p] || (hh[b.p] = { w: 0, l: 0 });
        if (a.f < b.f) o.w++;
        else if (a.f > b.f) o.l++;
      });
    })
  );
  const hl = Object.entries(hh)
      .map(([q, o]) => ({ q, ...o }))
      .filter(x => x.w + x.l >= 5),
    nem = /* a rival needs 5+ weeks against you to count (owner, 9 Dec) */ hl
      .filter(x => x.l > x.w)
      .sort((a, b) => b.l - b.w - (a.l - a.w))[0],
    own = hl.filter(x => x.w > x.l).sort((a, b) => b.w - b.l - (a.w - a.l))[0];
  let t180 = 0,
    b26 = 0;
  seasons.forEach(se =>
    se.nights.forEach(n => {
      const r = n.r.find(x => x.p === p);
      if (r) {
        t180 += r.t180 || 0;
        b26 += r.b26 || 0;
      }
    })
  );
  BDC_MANUAL_TROPHIES.forEach(m => {
    if (m.p === p && m.id === 'max') t180++;
  });
  const bestFin = rows.filter(r => !r.live).sort((a, b) => a.pos - b.pos)[0];
  const tiles = [
    ['Seasons', rows.length, ''],
    ['Titles', titles, titles ? '' : 'Not yet'],
    ['Total points', tot('pts'), ''],
    ['Weeks played', tot('played'), ''],
    ['Weeks won', tot('wins'), ''],
    ['Podiums', tot('pod'), ''],
    ['Best week', bw ? bw.v + ' pts' : '—', bw ? `S${bw.s} · week ${bw.n}` : ''],
    ['Best finish', bestFin ? ordn(bestFin.pos) : '—', bestFin ? bestFin.name : 'Season in progress'],
    ['180s', t180, t180 ? 'the good stuff' : 'Not yet'],
    ['26s', b26, (L.seasonNo || 1) < 2 ? 'Counted from Season 2' : b26 ? 'bed and breakfast' : 'Clean plate']
  ];
  return `<div class="ppanel cpanel"><div><div class="cp-n">${esc(p)}</div><div class="cp-k">${esc((L.nicks || {})[p] || '')}${(L.nicks || {})[p] ? ' · ' : ''}Career</div>${(k =>
    k && (k.darts || k.weight || k.dbl)
      ? `<div class="cp-kit">${[
          k.darts && esc(k.darts),
          k.weight && esc(k.weight) + 'g',
          k.dbl && 'Favourite double ' + esc(k.dbl === 'BULL' ? 'Bull' : k.dbl)
        ]
          .filter(Boolean)
          .map(x => `<span>${x}</span>`)
          .join('')}</div>`
      : '')((L.kit || {})[p])}</div>
<div class="cr-tiles cp-tiles">${tiles.map(t => `<div><small>${t[0]}</small><b>${t[1]}</b>${t[0] === 'Best week' && bw ? `<a class="wk-go" href="${wkHash(bw.n, bw.s)}">${esc(t[2])} →</a>` : `<span>${esc(t[2])}</span>`}</div>`).join('')}</div>
${pwrSec(p)}
${medalStrip(p)}
<div class="pp-sec"><div class="pp-l">Season by season</div><div class="cp-scroll"><table class="cr-t"><thead><tr><th>Season</th><th class="r">Finish</th><th class="r">Pts</th><th class="r">Won</th><th class="r">Played</th><th class="r cp-hm">Per wk</th></tr></thead><tbody>${rows.map(r => `<tr><td><span class="sw" style="background:${(Object.values(H).find(h => (h.seasonNo || 1) === r.no) || {}).acc || 'var(--acc)'}"></span>${esc(r.name)}${r.live ? ' <span class="mv nw" style="margin-left:6px">LIVE</span>' : ''}</td><td class="r">${ordn(r.pos)}${r.pos === 1 && !r.live ? ' <span style="color:#E8C35A">★</span>' : ''}</td><td class="r">${r.pts}</td><td class="r">${r.wins}</td><td class="r">${r.played}/${r.weeks}</td><td class="r cp-hm">${(r.pts / Math.max(1, r.played)).toFixed(2)}</td></tr>`).join('')}</tbody></table></div></div>
<div class="pp-sec"><div class="pp-l">All-time rivals <span>weeks finished above · below</span></div><div class="pp-nm">${nem ? `<div class="nm-n"><small>NEMESIS</small><b>${esc(nem.q)}</b><span>${nem.w}–${nem.l} all time</span></div>` : `<div><small>NEMESIS</small><b>None</b><span>${hl.length ? 'Nobody owns you' : 'Needs 5 weeks against someone'}</span></div>`}${own ? `<div class="nm-o"><small>OWNS</small><b>${esc(own.q)}</b><span>${own.w}–${own.l} all time</span></div>` : `<div><small>OWNS</small><b>Nobody</b><span>${hl.length ? 'Yet' : 'Needs 5 weeks against someone'}</span></div>`}</div></div><div class="ph-row"><button class="ph-big nk-big" data-nick="${esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>Edit profile<small>Photo, nickname, darts</small></span></button><button class="ph-big cz-big" data-cz="${esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 5.6L20 9.3l-4.3 3.9 1.3 5.8L12 16l-5 3 1.3-5.8L4 9.3l5.6-.7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Card style<small>Backgrounds you've unlocked</small></span></button></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cp]');
  if (b) {
    S.cp = b.dataset.cp;
    render();
    return;
  }
  const c = e.target.closest('[data-career]');
  if (c) {
    e.preventDefault();
    S.cp = c.dataset.career;
    closeCard();
    document.querySelectorAll('.pull').forEach(x => x.remove());
    if (location.hash === '#career') render();
    else location.hash = 'career';
  }
});
const PAGES = {
  home,
  deck,
  nights: () => nights() + seasonExtras(),
  compare,
  archive,
  rules,
  player: playerPage,
  past: pastWeek,
  world: worldPage
};

function wrapStats(h, p) {
  const nights = (h.nights || []).slice().sort((a, b) => a.n - b.n),
    N = nights.length,
    row = h.table.find(x => x.name === p) || {};
  const rank = h.table.findIndex(x => x.name === p) + 1,
    mine = [],
    beat = {},
    lost = {},
    cum = {};
  let top = 0,
    streak = 0,
    best = 0;
  nights.forEach(n => {
    const r = {};
    n.r.forEach(x => (r[x.p] = x));
    n.r.forEach(x => (cum[x.p] = (cum[x.p] || 0) + x.tot));
    const mx = Math.max(...Object.values(cum));
    if ((cum[p] || 0) === mx && mx > 0) top++;
    const me = r[p];
    mine.push({ n: n.n, f: me ? me.f : 0, tot: me ? me.tot : 0 });
    if (me && me.f === 1) {
      streak++;
      best = Math.max(best, streak);
    } else streak = 0;
    if (!me) return;
    n.r.forEach(x => {
      if (x.p === p) return;
      if (me.f < x.f) beat[x.p] = (beat[x.p] || 0) + 1;
      else if (me.f > x.f) lost[x.p] = (lost[x.p] || 0) + 1;
    });
  });
  const played = mine.filter(m => m.f),
    tots = played.map(m => m.tot),
    hi = Math.max(0, ...tots),
    lo = tots.length ? Math.min(...tots) : 0;
  const opp = [...new Set([...Object.keys(beat), ...Object.keys(lost)])];
  const nem = opp.slice().sort((a, b) => (lost[b] || 0) - (lost[a] || 0) || (beat[a] || 0) - (beat[b] || 0))[0];
  const vic = opp
    .slice()
    .sort((a, b) => (beat[b] || 0) - (lost[b] || 0) - ((beat[a] || 0) - (lost[a] || 0)) || (beat[b] || 0) - (beat[a] || 0))[0];
  const pod = played.filter(m => m.f <= 3).length,
    wins = played.filter(m => m.f === 1).length;
  const avg = h.table.reduce((s, x) => s + x.pts / Math.max(1, x.played), 0) / h.table.length;
  return {
    p,
    N,
    rank,
    of: h.table.length,
    pts: row.pts || 0,
    played: played.length,
    ppw: (row.pts || 0) / Math.max(1, played.length),
    avg,
    mine,
    top,
    streak: best,
    hi,
    hiW: played.filter(m => m.tot === hi).map(m => m.n),
    lo,
    loW: played.filter(m => m.tot === lo).map(m => m.n),
    nem,
    nemR: nem ? [beat[nem] || 0, lost[nem] || 0] : null,
    vic: vic && vic !== nem && (beat[vic] || 0) > (lost[vic] || 0) ? vic : null,
    vicR: vic ? [beat[vic] || 0, lost[vic] || 0] : null,
    pod,
    wins
  };
}
function wrapWord(w) {
  if (w.played <= Math.max(2, w.N * 0.15))
    return ['Tourist.', `${w.played} week${w.played === 1 ? '' : 's'} out of ${w.N}. Lovely to see you, occasionally.`];
  if (w.rank === 1) return ['Relentless.', `${w.wins} wins, ${w.pod} podiums and the trophy. Everyone else was playing for second.`];
  if (w.rank === 2) return ['So close.', `Second place: the first loser, but a very good one.`];
  if (w.rank === 3) return ['Podium furniture.', `Always there, never quite on top.`];
  if (w.rank === w.of) return ['Spoon-fed.', `Last place. Someone had to do it, and you volunteered.`];
  if (!w.wins) return ['Participant.', `${w.played} weeks, no wins. The medal is for turning up.`];
  if (w.ppw >= w.avg) return ['Dangerous.', `Better than average per week. Nobody saw it coming, including you.`];
  return ['Loyal.', `Kept coming back, whatever the darts said.`];
}

const WX_STAMP = { board: 'BUDGET EDITION', crack: 'DAMAGED', wood: 'WOODEN SPOON', bleach: 'OUT OF OFFICE', dust: 'NEVER ON TOP' };
const WX_WEB =
  '<svg viewBox="0 0 100 100" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".8"><path d="M0 0L100 100M0 0L100 40M0 0L40 100M0 0L100 0M0 0L0 100"/><path d="M0 22Q14 14 22 0M0 44Q30 30 44 0M0 66Q46 46 66 0M0 88Q62 62 88 0"/></svg>';
const WX_CRACK =
  '<svg viewBox="0 0 100 140" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="rgba(0,0,0,.75)" stroke-width="1.6"><path d="M62 0L55 22L66 34L48 58L58 71L40 96L47 108L33 140"/><path d="M48 58L28 64L18 80L0 84"/><path d="M58 71L78 80L86 98L100 104"/><path d="M55 22L40 18L30 4"/></g><g stroke="rgba(255,255,255,.7)" stroke-width=".6"><path d="M63 0L56 22L67 34L49 58L59 71L41 96L48 108L34 140"/><path d="M49 58L29 64L19 80L1 84"/><path d="M59 71L79 80L87 98L100 103"/></g></svg>';
const WX_RIB =
  '<svg viewBox="0 0 60 90"><path d="M18 40L8 88L20 80L27 90L32 44Z" fill="#3a6fd8"/><path d="M42 40L52 88L40 80L33 90L28 44Z" fill="#2c58b4"/><circle cx="30" cy="30" r="27" fill="#4a82f0" stroke="#fff" stroke-width="2"/><circle cx="30" cy="30" r="20" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 2"/><text x="30" y="27" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="9" fill="#fff">TAKING</text><text x="30" y="38" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="9" fill="#fff">PART</text></svg>';
function wxFx() {
  return `<div class="wx-fx"><div class="fx-holo"></div><div class="fx-board"></div><div class="fx-dust"></div><div class="fx-web">${WX_WEB.replace('<svg', '<svg style="left:0;top:0"')}${WX_WEB.replace('<svg', '<svg style="right:0;bottom:0;transform:rotate(180deg)"')}</div><div class="fx-crack">${WX_CRACK}</div><div class="fx-wood"></div><div class="fx-ribbon">${WX_RIB}</div><div class="fx-glare"></div><div class="fx-spk">${Array.from({ length: 9 }, (_, i) => `<i style="left:${((i * 37 + 7) % 88) + 4}%;top:${((i * 53 + 11) % 88) + 4}%;animation-delay:-${(i * 0.41).toFixed(2)}s"></i>`).join('')}</div><div class="fx-stamp"><b></b></div></div>`;
}
const WX_LAYERS = {
  holo: ['fx-holo'],
  gold: ['fx-glare', 'fx-spk'],
  silver: ['fx-glare'],
  bronze: ['fx-glare'],
  board: ['fx-board', 'fx-stamp'],
  dust: ['fx-dust', 'fx-web', 'fx-stamp'],
  crack: ['fx-crack', 'fx-stamp'],
  wood: ['fx-wood', 'fx-stamp'],
  bleach: ['fx-stamp'],
  ribbon: ['fx-ribbon']
};
function wxSetM(cw, m) {
  if (!cw) return;
  if (m) cw.dataset.m = m;
  else delete cw.dataset.m;
  const on = WX_LAYERS[m] || [];
  cw.querySelectorAll('.wx-fx>*').forEach(el => el.classList.toggle('on', on.includes(el.className.split(' ')[0])));
  const b = cw.querySelector('.fx-stamp b');
  if (b) {
    b.textContent = WX_STAMP[m] || '';
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
  }
}
function wxCard(h, w, size) {
  const vals = w.mine.filter(m => m.f).map(m => m.tot),
    mx = Math.max(1, ...vals);
  const spark = vals.map((v, i) => `${((i * 100) / Math.max(1, vals.length - 1)).toFixed(1)},${(24 - (v / mx) * 22).toFixed(1)}`).join(' ');
  const c = Object.assign({ img: '', maskCls: '' }, IMAGES[w.p] || {}, {
    name: w.p,
    nick: ((ST[w.p] || {}).nick || (L.nicks || {})[w.p] || '[NICKNAME]').toUpperCase(),
    rank: w.rank,
    pts: w.pts,
    stats: [
      ['Total points', w.pts],
      ['1st places', w.wins],
      ['Podiums', w.pod],
      ['Weeks played', w.played],
      ['Best week', w.hi + ' pts'],
      ['Points per week', w.ppw.toFixed(2)]
    ],
    spark,
    collection: [],
    stickers: [],
    champ: w.rank === 1,
    season: h.season,
    acc: h.acc
  });
  return `<span class="wx-cw" style="border-radius:${Math.round((16 * size) / 230)}px;font-size:${((16 * size) / 230).toFixed(1)}px">${cardHTML(c, size)}${wxFx()}</span>`;
}
function openWrap(season, p) {
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    h = H[season];
  if (!h) return;
  const w = wrapStats(h, p),
    acc = h.acc || '#2FBF85',
    sn = h.seasonNo || 1,
    img = (IMAGES[p] || {}).img,
    av = q =>
      IMAGES[q]
        ? `<span class="wx-av"><img src="${IMAGES[q].sm}" loading="lazy" decoding="async" alt=""></span>`
        : `<span class="wx-av"></span>`;
  const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const wk = a =>
    a.length > 3 ? `${a.length} different weeks` : 'Week' + (a.length > 1 ? 's ' : ' ') + a.join(a.length === 2 ? ' and ' : ', ');
  const [word, line] = wrapWord(w),
    WM = {
      'Relentless.': 'gold',
      'So close.': 'silver',
      'Podium furniture.': 'bronze',
      'Spoon-fed.': 'wood',
      'Participant.': 'ribbon',
      'Dangerous.': 'holo',
      'Loyal.': 'silver',
      'Tourist.': 'bleach'
    };
  const big = innerWidth >= 900 && innerWidth >= innerHeight,
    cs = big
      ? Math.round(Math.min(innerWidth * 0.3, (innerHeight * 0.74) / 1.4))
      : Math.round(Math.max(96, Math.min(140, innerHeight * 0.19)));
  const mini = (m, sz) =>
    big ? '' : `<div class="wx-mini">${wxCard(h, w, sz || cs).replace('class="wx-cw"', `class="wx-cw"${m ? ` data-m="${m}"` : ''}`)}</div>`;
  const grid = w.mine.map(m => `<i class="${m.f ? (m.f <= 3 ? 'f' + m.f : '') : 'ab'}">${m.f || ''}</i>`).join('');
  const S = [
    `<p class="wx-k">Season ${sn} wrapped</p>${mini('', big ? 0 : Math.round(cs * 1.1))}<h2 class="wx-h">${esc(p)},<br>here's your season.</h2><p class="wx-s">${w.played} of ${w.N} weeks. ${w.played >= w.N - 2 ? 'You barely missed a Friday.' : w.played >= w.N / 2 ? 'Most Fridays, anyway.' : 'When you could be bothered.'}</p>`,
    [
      'M:' + (w.ppw >= w.avg ? 'holo' : 'board'),
      `<p class="wx-k">Points</p>${mini(w.ppw >= w.avg ? 'holo' : 'board')}<p class="wx-big">${w.pts}</p><p class="wx-s"><b>${w.ppw.toFixed(2)} a week.</b> Finished ${ord(w.rank)} of ${w.of}.</p>`
    ],
    `<p class="wx-k">Every week, your finish</p><h2 class="wx-h">${w.wins} win${w.wins === 1 ? '' : 's'} · ${w.pod} podium${w.pod === 1 ? '' : 's'}</h2><div class="wx-grid">${grid}</div><div class="wx-key"><span><i style="background:var(--w)"></i>Won</span><span><i style="background:color-mix(in srgb,var(--w) 35%,transparent)"></i>Podium</span><span><i style="border:1px dashed rgba(255,255,255,.3)"></i>Missed</span></div>`,
    w.top
      ? `<p class="wx-k">Top of the table</p><p class="wx-big">${w.top}</p><p class="wx-s">weeks out of ${w.N} with your name at the top.${w.streak > 1 ? ` <b>${w.streak} wins in a row</b> at your best.` : ''}</p>`
      : [
          'M:dust',
          `<p class="wx-k">Top of the table</p>${mini('dust')}<p class="wx-big">0</p><p class="wx-s">weeks at the top. The view's nice up there, apparently.</p>`
        ],
    [
      'M:crack',
      `${mini('crack', big ? 0 : Math.round(cs * 0.8))}<p class="wx-k">Best week</p><h2 class="wx-h">${w.hi} pt${w.hi === 1 ? '' : 's'}</h2><p class="wx-s" style="margin-top:6px">${wk(w.hiW)}.</p><p class="wx-k" style="margin-top:34px">Worst week</p><h2 class="wx-h">${w.lo} pt${w.lo === 1 ? '' : 's'}</h2><p class="wx-s" style="margin-top:6px">${wk(w.loW)}. We don't talk about ${w.loW.length > 1 ? 'those' : 'that one'}.</p>`
    ],
    w.nem
      ? `<p class="wx-k">Nemesis</p><div class="wx-vs">${av(w.nem)}<b>${esc(w.nem)}</b><span>${w.nemR[0]} – ${w.nemR[1]}</span></div>${w.vic ? `<p class="wx-k" style="margin-top:30px">Favourite victim</p><div class="wx-vs">${av(w.vic)}<b>${esc(w.vic)}</b><span>${w.vicR[0]} – ${w.vicR[1]}</span></div>` : ''}<p class="wx-s">Head-to-head: who finished higher in the weeks you both played.</p>`
      : '',
    [
      'M:' + WM[word],
      `<p class="wx-k">Your season in one word</p>${mini(WM[word])}<h2 class="wx-h" style="font-size:clamp(40px,min(11vw,7vw + 20px),110px)">${word}</h2><p class="wx-s">${line}</p>`
    ]
  ].filter(Boolean);
  const o = document.createElement('div');
  o.className = 'wx';
  o.style.setProperty('--w', acc);
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', `${p}'s season ${sn} wrapped`);
  o.innerHTML = `<div class="wx-glow"></div><div class="wx-wm">S${sn}</div><div class="wx-bars">${S.map(() => '<i><b></b></i>').join('')}</div><div class="wx-top">${av(p)}<span>${esc(p)}<em>${esc(season)} · Season ${sn}</em></span><button class="wx-x" aria-label="Close">×</button></div><div class="wx-stage">${big ? `<div class="wx-card">${wxCard(h, w, cs)}</div>` : ''}${S.map(x => (Array.isArray(x) ? `<section class="wx-sl" data-m="${x[0].slice(2)}">${x[1]}</section>` : `<section class="wx-sl">${x}</section>`)).join('')}</div><div class="wx-tap"><div data-d="-1"></div><div data-d="1"></div></div><div class="wx-nav"><button data-d="-1" aria-label="Previous">←</button><button data-d="1" aria-label="Next">→</button></div><div class="wx-hint">Tap to go on · hold to pause</div>`;
  document.body.appendChild(o);
  document.documentElement.style.overflow = 'hidden';
  const sl = [...o.querySelectorAll('.wx-sl')],
    bars = [...o.querySelectorAll('.wx-bars i')],
    card = o.querySelector('.wx-card'),
    glow = o.querySelector('.wx-glow');
  const DUR = 6500;
  let i = -1,
    t0 = 0,
    paused = false,
    pAt = 0,
    raf;
  const go = k => {
    if (k >= sl.length) return close();
    k = Math.max(0, k);
    if (i >= 0) sl[i].classList.remove('on');
    i = k;
    sl[i].classList.add('on');
    bars.forEach((b, j) => {
      b.classList.toggle('d', j < i);
      b.firstChild.style.width = j < i ? '100%' : '0';
    });
    t0 = performance.now();
    if (card) {
      card.style.setProperty('--rot', (sl[i].dataset.m === 'crack' ? 9 : i % 2 ? 4 : -5) + 'deg');
      wxSetM(card.querySelector('.wx-cw'), sl[i].dataset.m || '');
    }
    {
      const mc = sl[i].querySelector('.wx-mini .wx-cw');
      if (mc && sl[i].dataset.m) wxSetM(mc, sl[i].dataset.m);
    }
    glow.style.transform = `translate(${((i % 3) - 1) * 8}%,${(i % 2) * 6}%)`;
  };
  const tick = now => {
    if (!paused) {
      const f = Math.min(1, (now - t0) / DUR);
      bars[i].firstChild.style.width = f * 100 + '%';
      if (f >= 1) go(i + 1);
    }
    raf = requestAnimationFrame(tick);
  };
  const close = () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', key);
    o.classList.remove('in');
    document.documentElement.style.overflow = '';
    setTimeout(() => o.remove(), 300);
  };
  const key = e => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      go(i + 1);
    } else if (e.key === 'ArrowLeft') go(i - 1);
  };
  document.addEventListener('keydown', key);
  o.querySelector('.wx-x').onclick = close;
  let down = 0,
    held = false;
  o.addEventListener('pointerdown', e => {
    if (e.target.closest('.wx-x,.wx-nav')) return;
    down = performance.now();
    held = false;
    setTimeout(() => {
      if (down && performance.now() - down >= 280) {
        held = true;
        paused = true;
        pAt = performance.now();
      }
    }, 300);
  });
  o.addEventListener('pointerup', e => {
    if (paused) {
      t0 += performance.now() - pAt;
      paused = false;
    }
    down = 0;
  });
  o.addEventListener('click', e => {
    if (held) {
      held = false;
      return;
    }
    const d = e.target.closest('[data-d]');
    if (d) {
      go(i + +d.dataset.d);
      return;
    }
    if (!e.target.closest('.wx-x,.pcard') && window.matchMedia('(min-width:900px) and (min-aspect-ratio:1/1)').matches) go(i + 1);
  });
  requestAnimationFrame(() => {
    o.classList.add('in');
    go(0);
    raf = requestAnimationFrame(tick);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wrap]');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  const [s, p] = b.dataset.wrap.split('|');
  openWrap(s, p);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wkall]');
  if (!b) return;
  const ds = [...b.closest('.wkbox').querySelectorAll('details.wr')],
    open = !ds.every(d => d.open);
  ds.forEach(d => (d.open = open));
  b.textContent = open ? 'Close all' : 'Open all';
});

function finishedSeason() {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  if (N && L.champion && ST[L.champion] && N >= (L.total || N)) {
    const c = ST[L.champion];
    return {
      key: SEASON,
      cur: true,
      champion: L.champion,
      year: L.year,
      no: L.seasonNo || 1,
      acc: L.acc || '',
      logo: typeof L.logo === 'string' ? L.logo : '',
      pts: c.pts,
      nick: L.nicks[L.champion],
      table: standings.map(s => ({
        name: s.name,
        pts: s.pts,
        played: s.played,
        wins: s.wins,
        best: ST[s.name].bestNight,
        ppn: +ST[s.name].ppn
      })),
      records: seasonRecs(),
      weeks: L.nights.map(n => ({ n: n.n, head: n.head, w: n.r.filter(r => r.f === 1).map(r => r.p) })),
      nights: L.nights,
      line: '',
      moment: L.moment || ''
    };
  }
  if (!N && !preseasonTime()) {
    const a = (L.archive || [])
      .slice()
      .sort((x, y) => (+y.year || 0) - (+x.year || 0))
      .find(x => x.champion && H[x.season] && H[x.season].table);
    if (!a) return null;
    const h = H[a.season];
    return {
      review: a.review,
      verdicts: a.verdicts,
      key: a.season,
      cur: false,
      champion: a.champion,
      year: a.year,
      no: h.seasonNo || 1,
      acc: h.acc || '',
      logo: a.logo,
      pts: a.pts,
      nick: a.nick,
      table: h.table,
      records: h.records || [],
      weeks: h.weeks || [],
      nights: h.nights || [],
      line: (a.line || '').replace(/\s*\(Simulated\)/, ''),
      moment: a.moment || ''
    };
  }
  return null;
}
function startDate(s) {
  const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(s || '');
  if (!m) return null;
  const mo = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3;
  return mo < 0 ? null : new Date(+m[3], mo, +m[1]);
}
function seasonReview(a, order) {
  const paras = String(a.review || '')
      .split(/\n\s*\n|\n/)
      .map(x => x.trim())
      .filter(Boolean),
    V = a.verdicts || {};
  const names = (order && order.length ? order.filter(n => V[n]) : []).concat(Object.keys(V).filter(n => !(order || []).includes(n)));
  if (!paras.length && !names.length && !a.moment) return '';
  const th = p =>
    `<span class="wr-mini" style="width:34px;height:48px;flex:none">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(p[0])}</span>`}</span>`;
  return `<section class="fn-sec rv"><h2 class="pg-t wk-t">Season review</h2>${a.moment ? `<div class="rv-mo"><small>Signature moment</small><p>${esc(a.moment)}</p></div>` : ''}${paras.length ? `<div class="rv-t">${paras.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : ''}${names.length ? `<div class="rv-v">${names.map(n => `<div class="rv-c">${th(n)}<div><b>${esc(n)}</b><p>${esc(V[n])}</p></div></div>`).join('')}</div>` : ''}</section>`;
}
function finishedHome(F) {
  const tb = F.table || [],
    ch = tb.find(x => x.name === F.champion) || tb[0] || {},
    second = tb.find(x => x.name !== F.champion) || null,
    margin = second ? ch.pts - second.pts : 0;
  const champA = {
    season: F.key,
    year: F.year,
    champion: F.champion,
    pts: F.pts != null ? F.pts : ch.pts,
    logo: F.logo,
    nick: F.nick,
    acc: F.acc,
    stats: []
  };
  const pp = ch.ppn != null ? (+ch.ppn).toFixed(2) : ch.played ? (ch.pts / ch.played).toFixed(2) : '—';
  const tiles = [
    ['Points', champA.pts],
    ['Weeks won', ch.wins],
    ['Per week', pp],
    margin > 0 || !second ? ['Winning margin', second ? (margin === 1 ? '1 pt' : margin + ' pts') : '—'] : ['Decided by', 'Play-off']
  ]
    .filter(x => x[1] != null)
    .map(x => `<div class="tile"><span class="lbl">${x[0]}</span><b class="num">${esc(String(x[1]))}</b></div>`)
    .join('');
  const why =
    F.line ||
    (second && !margin
      ? `Level on ${champA.pts} points with ${second.name}, and took the title in the play-off. Nobody can say it wasn't earned.`
      : second
        ? `${champA.pts} points from ${ch.played} weeks, ${margin} clear of ${second.name}. Everyone else can start making excuses for next season.`
        : `${champA.pts} points. Champion.`);
  const back = `<div class="sb-card"><div class="sb-n">${esc(F.champion)}</div><div class="sb-s">${esc(F.key)} champion · Season ${F.no} · ${esc(String(F.year || ''))}</div>${[
    ['Points', champA.pts],
    ['Weeks won', ch.wins],
    ['Weeks played', ch.played],
    ['Best week', ch.best != null ? ch.best + ' pts' : null],
    ['Points per week', pp]
  ]
    .filter(r => r[1] != null && r[1] !== '')
    .map(r => `<div class="sb-r"><span>${r[0]}</span><b>${esc(String(r[1]))}</b></div>`)
    .join('')}</div>`;
  const slab = `<div class="slab3d" role="button" aria-label="Flip ${esc(F.champion)}'s case"><div class="slab-in"><div class="slab slab-f"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>${esc(F.champion)} · ${esc(F.key)} · ${esc(String(F.year || ''))}</span><b>${esc(String(champA.pts))}</b></div>${cardHTML(champCard(champA), innerWidth < 560 ? 210 : 250)}<span class="slab-glare"></span></div><div class="slab slab-b"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>Season ${F.no} Champion</span><b>★</b></div>${back}<span class="slab-glare"></span></div></div></div>`;
  const wins = {};
  (F.weeks || []).forEach(w => (w.w || []).forEach(p => (wins[p] = (wins[p] || 0) + 1)));
  const lead = tb.length ? tb[0].pts : 0,
    nW = Math.max(1, (F.weeks || []).length),
    elig = tb.filter(x => x.played >= Math.max(3, nW * 0.25)),
    ppw = x => (x.ppn != null ? +x.ppn : x.pts / Math.max(1, x.played));
  const spoon = elig.length > 3 ? elig.slice().sort((a, b) => ppw(a) - ppw(b))[0].name : null;
  const thumb = (p, i) =>
    `<span class="wr-mini ${['mt-g', 'mt-s', 'mt-b'][i] || ''}" style="width:34px;height:48px">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(p[0])}</span>`}</span>`;
  const rows = tb
    .map(
      (x, i) =>
        `<div class="fn-r ${i === 0 ? 'fn-1' : ''}"><span class="fn-p">${i + 1}</span>${thumb(x.name, i)}<span class="fn-n"><b>${esc(x.name)}</b><small>${x.played} played · ${x.wins} won${x.name === spoon ? ' · <span class="fn-spoon">Wooden spoon</span>' : ''}${i === 0 ? ' · <span class="fn-ch">Champion</span>' : ''}</small></span>${(F.nights || []).length ? `<button class="wbtn" data-wrap="${esc(F.key)}|${esc(x.name)}" aria-label="${esc(x.name)}'s season wrapped"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg>Wrapped</button>` : ''}<span class="fn-g">${i ? (lead - x.pts ? '−' + (lead - x.pts) : 'Level') : ''}</span><b class="fn-pt num">${x.pts}</b></div>`
    )
    .join('');
  const recs = (F.records || []).slice(0, 6),
    plaques = recs.length
      ? `<section class="fn-sec"><h2 class="pg-t wk-t">Season highlights</h2><div class="plaques">${recs.map(plaqueHTML).join('')}</div></section>`
      : '';
  const story = (F.weeks || []).length
    ? `<section class="fn-sec"><h2 class="pg-t wk-t">How it was won</h2><div class="fn-wk">${F.weeks.map(w => `<div class="fn-w ${(w.w || []).includes(F.champion) ? 'on' : ''}" title="${esc(w.head || '')}"><small>W${w.n}</small><span>${esc((w.w || []).join(' & ') || '—')}</span></div>`).join('')}</div><p class="lbl" style="margin:0">Highlighted weeks were won by ${esc(F.champion)}. ${Object.keys(wins).length} different players won a week this season.</p></section>`
    : '';
  let next = '';
  if (!F.cur) {
    const d = startDate(L.start),
      days = d ? Math.ceil((d - new Date()) / 864e5) : null;
    next = `<section class="fn-next"><div><div class="k">Next up</div><h2>${esc(SEASON)}</h2><p>${days != null && days > 0 ? `Starts ${esc(L.start)}. <b>${days} day${days === 1 ? '' : 's'}</b> to sort your throw out.` : `Starts ${esc(L.start || 'soon')}.`} ${L.total ? esc(String(L.total)) + ' Fridays, everyone back on zero.' : ''}</p><div class="fn-ros">${(L.players || []).map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div></div><div class="fn-btns"><a class="btn" href="#rules">Read the rules</a><a class="btn" href="#archive">Hall of fame</a></div></section>`;
  } else
    next = `<section class="fn-next"><div><div class="k">That's a wrap</div><h2>Season ${F.no + 1} is next</h2><p>New name, new colour, everyone back on zero. Details land here soon.</p></div><div class="fn-btns"><a class="btn" href="#deck">Final cards</a><a class="btn" href="#archive">Hall of fame</a></div></section>`;
  return `<div class="stack fin" style="--acc2:${esc(L.acc || getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#2FBF85')};${F.acc && /^#[0-9a-f]{6}$/i.test(F.acc) ? `--acc:${F.acc};` : ''}">
<section class="fn-hero"><div class="fn-t"><div class="k">Season ${F.no} · ${esc(String(F.year || ''))} · Final table</div><h1 class="hero-t"><span class="hl">${esc(F.champion)}</span><br>wins ${esc(F.key)}</h1><p class="fn-why">${esc(why)}</p><div class="tiles">${tiles}</div></div><div class="fn-c">${slab}<span class="fn-tip">${TOUCH ? 'Tap' : 'Click'} the case to flip it</span></div></section>
<section class="fn-sec"><h2 class="pg-t wk-t">Final table</h2><div class="fn-tb box">${rows}</div></section>
${seasonReview(
  F,
  tb.map(x => x.name)
)}${plaques}${story}${next}</div>`;
}
function preseason() {
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    prev = Object.keys(H);
  return `<section style="text-align:center;padding:64px 0 40px;display:flex;flex-direction:column;align-items:center;gap:18px">${L.logo ? `<img class="ps-logo" src="${esc(L.logo)}" alt="${esc(SEASON)}">` : ''}<div style="font-size:12px;letter-spacing:.14em;font-weight:700;color:var(--acc);text-transform:uppercase">${esc(SEASON)}</div><h1 class="hero-t" style="text-align:center">Season starts<br><span class="wk">${esc(L.start || 'soon')}</span></h1>${cdHTML()}<p style="color:var(--soft);max-width:520px;margin:0">${L.total ? esc(String(L.total)) + ' Fridays. ' : ''}First results land here after week 1.</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:640px">${(L.players || []).map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div>${prev.length || (L.archive || []).length ? `${(s => `<a href="#archive" class="btn me-go" style="margin-top:10px;font-weight:600" data-look="${esc(s ? s.key : '')}">Look back at ${esc(s ? (s.no === 1 ? 'GGPWDC' : s.key) : 'past seasons')}</a>`)(lastSeasonF())}` : ''}</section>`;
}

function fpTear(PW) {
  const raw = [];
  let x = 0;
  const a = Math.random() * 6.28,
    b = Math.random() * 6.28;
  while (x < PW) {
    const k = x / PW;
    raw.push([x, 54 + k * 10 + Math.sin(k * 7 + a) * 1.6 + Math.sin(k * 17 + b) * 0.8 + (Math.random() - 0.5) * 1.2]);
    x += 5 + Math.random() * 4;
  }
  raw.push([PW, 64 + (Math.random() - 0.5) * 2]);
  return raw.map((p, i) => (i && i < raw.length - 1 ? [p[0], (raw[i - 1][1] + p[1] * 2 + raw[i + 1][1]) / 4] : p));
}
function packDue() {
  if (!N) return false;
  const cur = L.nights[N - 1],
    now = new Date();
  if (now.getDay() !== 5) return false;
  const m = /(\d{1,2})\s+([A-Za-z]{3})/.exec(cur.date || '');
  if (!m || +m[1] !== now.getDate() || 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 !== now.getMonth())
    return false;
  try {
    return localStorage.getItem('bdc_pack') !== SEASON + '-' + cur.n;
  } catch (e) {
    return true;
  }
}
function fridayPack() {
  if (!N || document.querySelector('.fp')) return;
  const cur = L.nights[N - 1],
    wr = cur.r.find(r => r.f === 1);
  if (!wr || !ST[wr.p]) return;
  const w = wr.p,
    PW = 250,
    PH = 400,
    pts = fpTear(PW),
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }, o)).finished;
  const inner = pts.map(([x, y], i) => [x, Math.max(30, y - 20 - Math.sin(i * 0.9) * 1.5)]);
  const polyIn = `polygon(${inner.map(([x, y]) => x + 'px ' + y + 'px').join(',')},${PW}px ${PH}px,0px ${PH}px)`;
  const poly = up =>
    up
      ? `polygon(0px 0px,${PW}px 0px,${pts
          .slice()
          .reverse()
          .map(([x, y]) => x + 'px ' + (y + 2) + 'px')
          .join(',')})`
      : `polygon(${pts.map(([x, y]) => x + 'px ' + y + 'px').join(',')},${PW}px ${PH}px,0px ${PH}px)`;
  const dPath = a => {
    if (a.length < 3) return a.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
    let s = `M${a[0][0].toFixed(1)} ${a[0][1].toFixed(1)}`;
    for (let i = 1; i < a.length - 1; i++) {
      const mx = (a[i][0] + a[i + 1][0]) / 2,
        my = (a[i][1] + a[i + 1][1]) / 2;
      s += ` Q${a[i][0].toFixed(1)} ${a[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const l = a[a.length - 1];
    return s + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
  };
  const crk =
    '<svg class="fpp-crk" viewBox="0 0 250 400" preserveAspectRatio="none"><rect width="250" height="400" filter="url(#fpcrk)"/></svg>';
  const fx = '<div class="fpp-sh"></div>' + crk + '<div class="fpp-gl"></div><div class="fpp-st"></div>';
  const glint = [
    [12, 16],
    [84, 24],
    [18, 82],
    [80, 76],
    [70, 40]
  ]
    .map(([x, y], i) => `<i class="fpp-tw" style="left:${x}%;top:${y}%;animation-delay:${i * 0.7}s"></i>`)
    .join('');
  const sheet = `<div class="fpp-part fpp-top fpp-tt">${fx}</div><div class="fpp-part fpp-body">${fx}<div class="fpp-pinch"></div><div class="fpp-pinch b"></div><div class="fpp-edge"></div>${glint}</div><div class="fpp-part fpp-bot fpp-tb">${fx}</div><div class="fpp-art"><span class="fpp-logo">BDC</span><div class="fpp-msg">Champion of the week</div><div class="fpp-sub">WEEK ${cur.n} · 1 CARD</div></div>`;
  const ov = document.createElement('div');
  ov.className = 'fp';
  ov.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fpcrk" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.022 0.035" numOctaves="4" seed="11"/><feDiffuseLighting lighting-color="#fff" surfaceScale="3"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting></filter><filter id="fprough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></svg>
<button class="pull-x fp-x" aria-label="Close">×</button>
<div class="fp-st idle"><div class="fp-rays"></div><div class="fp-ring"></div><div class="fp-floor"></div><div class="fp-flash"></div>
<div class="fp-follow fp-backl"><div class="fp-in" style="clip-path:${polyIn}"></div></div>
<div class="fp-follow fp-card"><div class="fp-cbox">${cardHTML(cardOf(w), 240)}</div></div>
<div class="fp-cap"><span class="fp-ban">Week ${cur.n} winner</span><b>${esc(w)}</b><small>${wr.tot} point${wr.tot === 1 ? '' : 's'} and the weekly trophy</small></div>
<div class="fp-follow fp-tilt"><div class="fp-pk"><div class="fp-sheet fp-lo" style="clip-path:${poly(false)}">${sheet}</div><div class="fp-sheet fp-up" style="clip-path:${poly(true)}">${sheet}<span class="fp-fold"></span></div>
<svg class="fp-rip fp-rip2" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none"><path class="fp-sh2" d=""/><path class="fp-sil" d=""/></svg><svg class="fp-rip fp-rip1" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none"><path class="fp-fib" d=""/><path class="fp-fib2" d=""/></svg></div></div>
<div class="fp-hint">Grab the top and <b>drag right</b> to tear it open</div></div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('in'));
  const st = ov.querySelector('.fp-st'),
    tilt = ov.querySelector('.fp-tilt'),
    up = ov.querySelector('.fp-up'),
    fold = ov.querySelector('.fp-fold'),
    r1 = ov.querySelector('.fp-rip1'),
    fib = ov.querySelector('.fp-fib'),
    fib2 = ov.querySelector('.fp-fib2'),
    sil = ov.querySelector('.fp-sil'),
    card = ov.querySelector('.fp-card'),
    back = ov.querySelector('.fp-backl'),
    sh2 = ov.querySelector('.fp-sh2'),
    hint = ov.querySelector('.fp-hint');
  const set = (k, v) => st.style.setProperty(k, v);
  let done = false,
    down = false,
    p = 0;
  const peel = q => `perspective(700px) translate(${q * 12}px,${-q * 14}px) rotate(${q * 9}deg) rotateX(${q * 34}deg)`;
  const tearTo = q => {
    const part = pts.filter(([x]) => x <= q * PW);
    if (part.length > 1) {
      fib.setAttribute('d', dPath(part.map(([x, y]) => [x, y - 0.6])));
      fib2.setAttribute('d', dPath(part.map(([x, y]) => [x, y - 2.6])));
      sil.setAttribute('d', dPath(part.map(([x, y]) => [x, y + 0.8])));
      sh2.setAttribute('d', dPath(part.map(([x, y]) => [x, y + 3.2])));
    }
    up.style.transform = r1.style.transform = peel(q);
    fold.style.opacity = q;
  };
  const light = (x, y) => {
    const r = st.getBoundingClientRect(),
      nx = Math.max(0, Math.min(1, (x - r.left) / r.width)),
      ny = Math.max(0, Math.min(1, (y - r.top) / r.height));
    set('--lx', 36 + nx * 28 + '%');
    set('--ly', 26 + ny * 30 + '%');
    set('--mx', 40 + nx * 20 + '%');
    set('--sx', 66 - nx * 32 + '%');
    if (!down) {
      set('--ry', (nx - 0.5) * 30 + 'deg');
      set('--rx', (0.5 - ny) * 20 + 'deg');
      set('--tx', (nx - 0.5) * 22 + 'px');
      set('--ty', (ny - 0.5) * 14 + 'px');
    }
  };
  const close = () => {
    ov.classList.remove('in');
    setTimeout(() => ov.remove(), 350);
  };
  ov.querySelector('.fp-x').onclick = close;
  ov.addEventListener('click', e => {
    if (st.classList.contains('done') && !e.target.closest('.fp-card')) close();
  });
  document.addEventListener('keydown', function k(e) {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', k);
    }
  });
  st.addEventListener('pointermove', e => {
    if (done) return;
    st.classList.remove('idle');
    light(e.clientX, e.clientY);
    if (down) {
      const r = tilt.getBoundingClientRect();
      p = Math.max(p, Math.min(1, (e.clientX - r.left) / r.width));
      tearTo(p);
    }
  });
  st.addEventListener('pointerleave', () => {
    if (done || down) return;
    st.classList.add('idle');
    ['--rx', '--ry', '--lx', '--ly', '--mx', '--sx', '--tx', '--ty'].forEach(v => st.style.removeProperty(v));
  });
  tilt.addEventListener('pointerdown', e => {
    if (done) return;
    const r = tilt.getBoundingClientRect();
    if (e.clientY - r.top > r.height * 0.4) {
      hint.classList.remove('nudge');
      void hint.offsetWidth;
      hint.classList.add('nudge');
      return;
    }
    down = true;
    st.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  st.addEventListener('pointerup', () => {
    if (done || !down) return;
    down = false;
    if (p > 0.55) open();
    else {
      p = 0;
      up.style.transition = r1.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)';
      fold.style.opacity = 0;
      fib.setAttribute('d', '');
      fib2.setAttribute('d', '');
      sil.setAttribute('d', '');
      sh2.setAttribute('d', '');
      up.style.transform = r1.style.transform = '';
      setTimeout(() => {
        up.style.transition = r1.style.transition = '';
      }, 360);
    }
  });
  const burst = (n, col, spread) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'fp-spk';
      s.style.background = col;
      if (i % 3 === 0) {
        s.style.width = '10px';
        s.style.height = '4px';
        s.style.borderRadius = '2px';
      }
      st.appendChild(s);
      const a = Math.random() * 6.28,
        d = spread * (0.5 + Math.random());
      anim(
        s,
        [
          { transform: 'translate(-50%,-50%) rotate(0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 720}deg) scale(.2)`, opacity: 0 }
        ],
        { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }
      ).then(() => s.remove());
    }
  };
  async function open() {
    done = true;
    hint.style.opacity = 0;
    st.classList.remove('idle');
    ['--rx', '--ry'].forEach(v => set(v, '0deg'));
    ['--tx', '--ty'].forEach(v => set(v, '0px'));
    tearTo(1);
    const fly = [
      { transform: peel(1) },
      { transform: 'perspective(700px) translate(230px,-320px) rotate(40deg) rotateX(70deg)', opacity: 0 }
    ];
    anim(r1, fly, { duration: RM ? 1 : 750, easing: 'cubic-bezier(.3,.5,.4,1)' });
    await anim(up, fly, { duration: RM ? 1 : 750, easing: 'cubic-bezier(.3,.5,.4,1)' });
    try {
      localStorage.setItem('bdc_pack', SEASON + '-' + cur.n);
    } catch (e) {}
    await anim(card, [{ transform: 'translateY(0)' }, { transform: 'translateY(-150px)' }], {
      duration: RM ? 1 : 900,
      easing: 'cubic-bezier(.4,0,.2,1)'
    });
    anim(
      back,
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(330px) rotate(8deg)', opacity: 1, offset: 0.65 },
        { transform: 'translateY(560px) rotate(12deg)', opacity: 0 }
      ],
      { duration: RM ? 1 : 650, easing: 'cubic-bezier(.6,0,.9,.4)' }
    );
    anim(
      tilt,
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(330px) rotate(8deg)', opacity: 1, offset: 0.65 },
        { transform: 'translateY(560px) rotate(12deg)', opacity: 0 }
      ],
      { duration: RM ? 1 : 650, easing: 'cubic-bezier(.6,0,.9,.4)' }
    );
    ov.querySelector('.fp-floor').style.opacity = 0;
    ov.querySelector('.fp-rays').classList.add('on');
    await new Promise(r => setTimeout(r, RM ? 0 : 420));
    card.classList.add('out');
    await anim(card, [{ transform: 'translateY(-150px)' }, { transform: 'translateY(4px) scale(1.14)' }], {
      duration: RM ? 1 : 750,
      easing: 'cubic-bezier(.2,1.3,.4,1)'
    });
    anim(
      ov.querySelector('.fp-flash'),
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(10)' }
      ],
      { duration: 900 }
    );
    anim(
      ov.querySelector('.fp-ring'),
      [
        { opacity: 0.9, transform: 'scale(.2)' },
        { opacity: 0, transform: 'scale(3.2)' }
      ],
      { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)' }
    );
    burst(40, '#f6dc8a', 260);
    burst(22, '#ffffff', 200);
    burst(14, 'var(--acc)', 230);
    st.animate(
      [
        { transform: 'translate(0,0)' },
        { transform: 'translate(-6px,4px)' },
        { transform: 'translate(5px,-4px)' },
        { transform: 'translate(-3px,2px)' },
        { transform: 'translate(0,0)' }
      ],
      { duration: 380 }
    );
    await anim(card, [{ transform: 'translateY(4px) scale(1.14)' }, { transform: 'translateY(-16px) scale(1)' }], {
      duration: RM ? 1 : 500,
      easing: 'cubic-bezier(.3,1.5,.5,1)'
    });
    const cap = ov.querySelector('.fp-cap');
    cap.style.opacity = 1;
    anim(
      cap.querySelector('.fp-ban'),
      [
        { opacity: 0, transform: 'scale(2.2) rotate(-6deg)' },
        { opacity: 1, transform: 'scale(1) rotate(-3deg)' }
      ],
      { duration: RM ? 1 : 420, easing: 'cubic-bezier(.2,1.5,.4,1)' }
    );
    anim(
      cap.querySelector('b'),
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 450, delay: 180 }
    );
    anim(cap.querySelector('small'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 380 });
    setTimeout(() => burst(16, '#f6dc8a', 180), 500);
    st.classList.add('done');
  }
}
window.__fp = fridayPack;
