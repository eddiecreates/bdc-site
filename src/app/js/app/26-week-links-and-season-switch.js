/* ---------- Week links carry the season (owner, 7 Dec 2026) ----------
   #season-2/week-8 opens that week. In the current season it is the Results page; an earlier season gets a
   simple read-only page of that week. Old links (#week-8) always meant Season 1, so once Season 2 is on they open Season 1. */
function curNo() {
  return +(L.seasonNo || 1);
}
function wkHash(n, no) {
  return '#season-' + (no || curNo()) + '/week-' + n;
}
function wkNorm(h) {
  if (h === 'club') {
    if (!window.__clubSeen) {
      window.__clubSeen = 1;
      S.av = 'trophy';
    }
    return 'archive';
  } // Club = the Trophy room / Hall of fame page
  let m = /^season-(\d+)\/week-(\d+)$/.exec(h);
  if (m) return +m[1] === curNo() ? 'week-' + m[2] : 'past/' + m[1] + '/' + m[2];
  m = /^week-(\d+)$/.exec(h);
  if (m && curNo() !== 1) return 'past/1/' + m[1];
  return h;
}
function pastSeason(no) {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  return Object.values(H).find(h => h && +(h.seasonNo || 1) === +no && Array.isArray(h.nights)) || null;
}
function pastWeek() {
  const m = /^past\/(\d+)\/(\d+)$/.exec(window.__hk || ''),
    no = m ? +m[1] : 0,
    wn = m ? +m[2] : 0,
    h = pastSeason(no);
  const ns = h ? h.nights.slice().sort((a, b) => a.n - b.n) : [],
    i = ns.findIndex(n => n.n === wn),
    n = ns[i];
  const back = '<a class="plp-back" href="#archive">← Archive</a>';
  if (!n)
    return `<section class="pw">${back}<h1 class="pg-t">That week isn't here</h1><p class="pw-rep">Season ${no || '?'}, week ${wn || '?'} isn't in the records. Try the Archive.</p></section>`;
  const name = no === 1 ? 'GGPWDC' : h.season,
    rows = (n.r || []).slice().sort((a, b) => a.f - b.f || b.tot - a.tot);
  const nav = (x, t) => (x ? `<a class="btn" href="${wkHash(x.n, no)}">${t}</a>` : '<span></span>');
  return `<section class="pw" style="${h.acc && /^#[0-9a-f]{6}$/i.test(h.acc) ? `--acc:${h.acc}` : ''}">${back}
<div class="pw-k">${esc(name)} · Season ${no} · Week ${n.n}${n.date ? ' · ' + esc(n.date) : ''}</div>
<h1 class="pg-t pw-t">${esc(n.head || 'Week ' + n.n)}</h1>${n.report ? `<p class="pw-rep">${esc(n.report)}</p>` : ''}
<div class="pw-l">${rows.map(r => `<a class="pw-r" href="${playerHref(r.p)}"><span class="wr-mini" style="width:38px;height:54px;flex:none">${IMAGES[r.p] ? `<img src="${IMAGES[r.p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(r.p[0])}</span>`}</span><span class="pw-n"><b>${esc(r.p)}</b><em>${r.f <= 3 ? meOrd(r.f) : 'Played'}</em>${r.vd ? `<p>${esc(r.vd)}</p>` : ''}</span><b class="pw-p">+${r.tot}</b></a>`).join('')}</div>
<div class="pw-nav">${nav(ns[i - 1], '← Week ' + (ns[i - 1] || {}).n)}${nav(ns[i + 1], 'Week ' + (ns[i + 1] || {}).n + ' →')}</div></section>`;
}

/* Season switch (owner, 7 Dec): once a season's last week is in and the next season has no weeks yet, Home shows the
   finished season (final table, review, Wrapped) until the 1st of the month the next season starts, then the countdown. */
function bdcNow() {
  return window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date();
}
function preseasonTime() {
  const st = startDate(L.start);
  return !!st && bdcNow() >= new Date(st.getFullYear(), st.getMonth(), 1);
}
/* the season that finished last, also once the countdown to the next one is showing (for your summary and Wrapped) */
function lastSeasonF() {
  const F = typeof finishedSeason === 'function' ? finishedSeason() : null;
  if (F) return F;
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    no = a => +((H[a.season] || {}).seasonNo || 0);
  const a = (L.archive || []).filter(x => x.champion && H[x.season] && H[x.season].table).sort((x, y) => no(y) - no(x))[0];
  if (!a) return null;
  const h = H[a.season];
  return {
    key: a.season,
    no: h.seasonNo || 1,
    table: h.table,
    nights: h.nights || [],
    verdicts: a.verdicts || {},
    champion: a.champion,
    cur: false
  };
}
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest && e.target.closest('a[href="#club"]');
    if (a) S.av = 'trophy';
  },
  true
); // the Club menu opens on the Trophy room

/* live countdown to the first week of the new season (Home, countdown screen): first Friday at 1pm UK time (owner, 7 Dec) */
const CD_T0 = Date.now();
function cdTarget() {
  const st = startDate(L.start);
  if (!st) return null;
  // 1pm UK time, whatever time zone the phone is in
  const t = Date.UTC(st.getFullYear(), st.getMonth(), st.getDate(), 13),
    uk = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', hourCycle: 'h23' }).format(new Date(t));
  return new Date(t - (uk - 13) * 36e5);
}
function cdHTML() {
  return cdTarget() ? '<div class="cd" id="cd" role="timer" aria-label="Time until the first week"></div>' : '';
}
function cdTick() {
  const el = document.getElementById('cd'),
    t = cdTarget();
  if (!el || !t) return;
  const now = bdcNow().getTime() + (window.BDC_TEST_NOW ? Date.now() - CD_T0 : 0),
    ms = Math.max(0, t - now);
  const d = Math.floor(ms / 864e5),
    h = Math.floor(ms / 36e5) % 24,
    m = Math.floor(ms / 6e4) % 60,
    sc = Math.floor(ms / 1e3) % 60;
  const u = (v, l) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`;
  el.innerHTML = ms
    ? u(d, d === 1 ? 'day' : 'days') + u(h, 'hours') + u(m, 'mins') + u(sc, 'secs')
    : '<p>Week 1 is on. Results land here tonight.</p>';
}
setInterval(cdTick, 1000);

/* The Next Friday / Season finale bar under the Home cover (owner, 7 and 14 Dec): the date, 1pm, and what's at stake,
   worked out from the table; a title that's already sealed is said here (it used to be its own gold banner) */
function nextFriday() {
  const T = L.title || { status: 'open' },
    sch = L.schedule || [],
    ico = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bar = (b, sub, txt, cls) => `<section class="cov-bar ${cls || ''}">${ico}<div class="cov-when"><b>${b}</b><span>${sub}</span></div>${txt ? `<p>${txt}</p>` : ''}</section>`;
  /* the season is over but the title isn't settled: say so, never crown anyone (P0, 16 Dec 2026) */
  if (L.done && T.status === 'playoff')
    return bar('Title play-off', `${esc(T.leaders.joinAnd())} level`, `<b>${esc(T.leaders.joinAnd())}</b> finished level on ${(standings[0] || {}).pts} points. The title goes to a play-off; nobody is champion until it's played.`, 'cov-po');
  if (L.done && T.status === 'error') return bar('Title on hold', 'Being checked', 'The final result is being checked. The champion shows here once it is confirmed.', 'cov-po');
  if (!N || !L.total || L.done) return '';
  // the next week to be played or filled in, from the season's schedule (never a week that's already in)
  const top = Math.max(0, ...L.nights.map(n => n.n)),
    nx = sch.find(x => x.st !== 'done' && x.n > top) || sch.find(x => x.st !== 'done') || { n: top + 1, st: 'future', date: '' },
    upd = sch.filter(x => x.st === 'updating'),
    miss = sch.filter(x => x.st === 'awaiting' && x.n < top),
    due = startDate(nx.date) || (startDate(last.date) ? new Date(startDate(last.date).getTime() + 7 * 864e5) : null),
    now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date(),
    gone = nx.st === 'awaiting' || (due && now - due > 864e5);
  const when = upd.some(x => x.n === nx.n) ? 'results being updated' : gone ? 'awaiting results' : due ? due.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', 1pm' : 'Friday, 1pm';
  const st = BDC_RACE.stakes(standings, L.left == null ? L.total - N : L.left, L.points, T),
    head = T.status === 'sealed' && st.lead.startsWith(T.champion + ' is champion') ? `<b>${esc(T.champion)} is champion</b>${esc(st.lead.slice((T.champion + ' is champion').length))}` : esc(st.lead),
    txt = [head, ...st.places.map(esc)].filter(Boolean).join(' ');
  const fin = nx.n === L.total,
    others = upd.filter(x => x.n !== nx.n),
    note =
      (others.length ? ` <span class="cov-upd">Week ${others.map(x => x.n).join(', ')}: results being updated.</span>` : '') +
      (miss.length ? ` <span class="cov-upd">Week ${miss.map(x => x.n).join(', ')}: awaiting results.</span>` : '');
  return bar(fin ? 'Season finale' : 'Next Friday', `Week ${nx.n} · ${esc(when)}`, txt + note);
}
