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
  if (!N || !L.total || N >= L.total) return '';
  const base = startDate(last.date) || (startDate(L.start) ? new Date(startDate(L.start).getTime() + (N - 1) * 7 * 864e5) : null);
  // never show a Friday that has already gone: if it has, that week has been played and its results just aren't in yet
  const now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date(),
    due = (last.n + 1 === L.total && startDate(L.finale)) || (base ? new Date(base.getTime() + 7 * 864e5) : null),
    gone = due && now - due > 864e5;
  const when = gone
    ? 'results coming soon'
    : due
      ? due.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', 1pm'
      : 'Friday, 1pm';
  const R = L.total - last.n,
    P = L.points || [],
    M = weeklyMaximum(P); // the most one player can gain on another in a week
  const [a, b, c] = standings,
    wk = n => (n === 1 ? 'Friday' : `${n} Fridays`),
    g = a && b ? a.pts - b.pts : 0;
  let stake = '';
  if (L.sealed && a && b) {
    const race = standings.findIndex((p,i) => i > 0 && i < 3 && standings[i+1] && p.pts - standings[i+1].pts <= R * M);
    let c2 = ' The podium is settled.';
    if (race !== -1) {
      const up = standings[race], down = standings[race+1], gap = up.pts - down.pts;
      c2 = gap ? ` ${down.name} trails ${up.name} by ${ptsW(gap)} in the race for ${ordn(race+1)}.`
        : ` ${up.name} and ${down.name} are level for ${ordn(race+1)}.`;
    }
    stake = `<b>${esc(L.sealed)} is champion</b>, ${g} point${g === 1 ? '' : 's'} clear with ${R === 1 ? 'one week' : R + ' weeks'} left.${esc(c2)}`;
  } else if (a && b) {
    if (g === 0) stake = `${a.name} and ${b.name} are level on ${a.pts} at the top with ${wk(R)} to go.`;
    else if (g + 1 <= R * M)
      stake =
        R <= 4
          ? `${b.name} needs to outscore ${a.name} by ${g + 1} over the last ${R === 1 ? 'Friday' : wk(R)} to win outright.`
          : `${a.name} leads ${b.name} by ${g} with ${wk(R)} left.`;
    else if (g === R * M)
      stake = `${b.name} can still draw level with ${a.name}. Every bonus counts.`;
    else if (c)
      stake = `${a.name} can't be caught. ${b.name} and ${c.name} fight for 2nd, ${b.pts - c.pts} pt${b.pts - c.pts === 1 ? '' : 's'} apart.`;
  }
  const fin = last.n + 1 === L.total,
    txt = L.sealed ? stake : esc(stake);
  return `<section class="cov-bar"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><div class="cov-when"><b>${fin ? 'Season finale' : 'Next Friday'}</b><span>Week ${last.n + 1} · ${esc(when)}</span></div>${txt ? `<p>${txt}</p>` : ''}</section>`;
}
