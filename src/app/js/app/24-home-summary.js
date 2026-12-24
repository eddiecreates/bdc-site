/* ---------- Home: your summary under the hero, or the sign-in banner ---------- */
const meOrd = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function meLiveSummary(me) {
  const s = standings.find(x => x.name === me);
  if (!s)
    return `<section class="me-sum"><div class="me-top">${meAv(me, 'me-ph')}<div><small>Your season</small><b class="me-pos">Not played yet</b><span>${L.total ? `${Math.max(0, L.total - N)} weeks left. ` : ''}Get yourself down on Friday.</span></div></div><div class="me-act"><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
  const prev = N > 1 ? tableAt(N - 1) : [],
    pi = prev.findIndex(x => x.name === me),
    mv = pi > -1 ? pi + 1 - s.rank : 0;
  const mine = last.r.find(r => r.p === me),
    above = standings[s.rank - 2],
    below = standings[s.rank];
  const gap =
    s.rank === 1
      ? below
        ? { l: `Lead over ${meOrd(2)} (${below.name})`, v: below.pts === s.pts ? 'Level' : `${ptsW(s.pts - below.pts)}` }
        : null
      : { l: `Gap to ${meOrd(above.rank)} (${above.name})`, v: above.pts === s.pts ? 'Level' : `${ptsW(above.pts - s.pts)}` };
  // Compare the same two players, even if their positions changed.
  const rival = above || below;
  const oldRival = rival && prev.find(r => r.name === rival.name);
  let vd = '';
  if (!mine) {
    vd = mv ? `You went from ${meOrd(pi+1)} to ${meOrd(s.rank)} while you were away.` : `You held ${meOrd(s.rank)} while you were away.`;
  } else if (pi >= 0 && oldRival) {
    const delta = (s.pts - rival.pts) - (prev[pi].pts - oldRival.pts);
    vd = delta > 0 ? `You gained ${ptsW(delta)} on ${rival.name} this week.`
       : delta < 0 ? `${rival.name} gained ${ptsW(-delta)} on you this week.`
       : `You and ${rival.name} scored the same this week.`;
  } else if (pi < 0 && N > 1) vd = 'First appearance of the season. You’re on the board.';
  const left = L.total ? Math.max(0, L.total - N) : null;
  return `<section class="me-sum"><div class="me-top"><button type="button" class="me-phb" data-me-card aria-label="Open your card">${meAv(me, 'me-ph')}</button><div><small>Your season</small><b class="me-pos">${meOrd(s.rank)}${mv ? `<em class="${mv > 0 ? 'up' : 'dn'}" aria-label="${mv > 0 ? 'up' : 'down'} ${Math.abs(mv)} since last week">${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}</em>` : ''}</b><span>${ptsW(s.pts)}${left !== null ? ` · ${left ? left + ' week' + (left === 1 ? '' : 's') + ' left' : 'last week done'}` : ''}</span></div></div>
<div class="me-st"><div><small>Week ${last.n}</small><b>${mine ? `${meOrd(mine.f)} · +${ptsW(mine.tot)}` : "Didn't play"}</b></div>${gap ? `<div><small>${esc(gap.l)}</small><b>${gap.v}</b></div>` : ''}</div>
${vd ? `<p class="me-vd">${esc(vd)}</p>` : ''}<div class="me-act"><a class="btn me-page" href="${playerHref(me)}">My page</a>${coachBtn()}</div></section>`;
}
/* between seasons: how your last season went, with your Wrapped */
function mePrevSeason() {
  const F = typeof lastSeasonF === 'function' ? lastSeasonF() : null;
  if (F && F.table)
    return { key: F.key, no: F.no, table: F.table, nights: F.nights || [], verdicts: F.verdicts || L.verdicts || {}, cur: F.cur };
  return null;
}
function mePrevSummary(me) {
  const P = mePrevSeason(),
    next = !N ? L.start || '' : (L.next && L.next.start) || '',
    nextName = !N ? SEASON : (L.next && L.next.name) || SEASON;
  const row = P && P.table.find(t => t.name === me);
  if (!row)
    return `<section class="me-sum"><div class="me-top">${meAv(me, 'me-ph')}<div><small>Welcome</small><b class="me-pos">${esc(nextName)}</b><span>${next ? `Starts ${esc(next)}.` : 'Starts soon.'} Every week counts.</span></div></div><div class="me-act"><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
  const rank = P.table.indexOf(row) + 1,
    mine = P.nights.map(n => ({ n, r: (n.r || []).find(r => r.p === me) })).filter(x => x.r);
  const best = mine.slice().sort((a, b) => b.r.tot - a.r.tot || a.n.n - b.n.n)[0],
    vd = !N ? (rank === 1 ? 'You start your title defence on zero, just like everyone else.' : 'The points reset. You start level with everyone else.') : P.verdicts[me] || '';
  const label = P.key && /GGPWDC/.test(P.key) ? 'Season 1' : P.key;
  return `<section class="me-sum"><div class="me-top"><button type="button" class="me-phb" data-me-card aria-label="Open your card">${meAv(me, 'me-ph')}</button><div><small>${esc(me)} · ${esc(label)}</small><b class="me-pos">${rank === 1 ? 'Champion' : meOrd(rank)}</b><span>${ptsW(row.pts)} · ${row.played} week${row.played === 1 ? '' : 's'} played</span></div></div>
<div class="me-st"><div><small>Best week</small><b>${best ? `+${best.r.tot} (wk ${best.n.n})` : '–'}</b></div><div><small>${next ? 'Next season' : 'Wins'}</small><b>${next ? esc(next) : row.wins || 0}</b></div></div>
${vd ? `<p class="me-vd">${esc(vd)}</p>` : ''}<div class="me-act">${coachBtn()}<button type="button" class="btn me-go" data-me-wrap>Your ${esc(label)} wrapped</button><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
}
function meBanner() {
  return `<section class="me-ban" role="note"><span>${ME_ICON}</span><p>Playing this season? Sign in to see what's at stake for you: where you stand and who you can catch on Friday.</p><button type="button" class="btn me-go" data-me-signin>Sign in</button><button type="button" class="me-bx" data-me-banx aria-label="Hide this">✕</button></section>`;
}
function meHome() {
  const app = document.getElementById('app');
  if (!app || app.querySelector('.me-sum,.me-ban')) return;
  const me = meName(),
    live = N && !(typeof finishedSeason === 'function' && finishedSeason());
  let html = '';
  if (me) html = live ? meLiveSummary(me) : mePrevSummary(me);
  else {
    let x = false;
    try {
      x = !!localStorage.getItem('bdc_banner_x');
    } catch (_) {}
    if (!x || window.BDC_TEST_ME === null) html = meBanner();
  }
  if (!html) return;
  // after the race (else the podium strip) when there is one (the cover's story comes first), else after the hero
  const hero = app.querySelector('.cov-strip + .club-note,.opening-night + .club-note,.cup-opening + .club-note') || app.querySelector('.cov-strip') || app.querySelector('.hero, .fin-hero, .fn-hero') || app.querySelector('section');
  if (hero) hero.insertAdjacentHTML('afterend', html);
  else app.insertAdjacentHTML('afterbegin', html);
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-me-card],[data-me-wrap],[data-me-signin],[data-me-banx]');
  if (!t || !t.closest('.me-sum,.me-ban')) return;
  const me = meName();
  if (t.hasAttribute('data-me-card') && me) openCard(me);
  else if (t.hasAttribute('data-me-wrap') && me && typeof openWrapped === 'function') openWrapped(me);
  else if (t.hasAttribute('data-me-signin')) meSignIn();
  else if (t.hasAttribute('data-me-banx')) {
    if (window.BDC_TEST_ME === undefined)
      try {
        localStorage.setItem('bdc_banner_x', '1');
      } catch (_) {}
    const b = t.closest('.me-ban');
    if (b) b.remove();
  }
});
