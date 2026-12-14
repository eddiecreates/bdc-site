/* ---------- My page between seasons (owner, 7 Dec): always reachable; leads with how your last season ended,
   what carries over and what resets, with links to your history. During a season the page is as before. ---------- */
function plpBetween(p) {
  const over = !!(N && typeof seasonDone === 'function' && seasonDone()),
    countdown = !N;
  if (!over && !countdown) return '';
  const F = lastSeasonF(),
    row = F && F.table.find(t => t.name === p),
    label = F ? (F.no === 1 ? 'GGPWDC' : F.key) : '';
  const nx = countdown ? { name: SEASON, start: L.start } : L.next,
    starts = nx && nx.start ? `on ${esc(nx.start)}` : 'when the new season starts';
  let top = '';
  if (row) {
    const rank = F.table.indexOf(row) + 1,
      best = (F.nights || [])
        .map(n => ({ n, r: (n.r || []).find(r => r.p === p) }))
        .filter(x => x.r)
        .sort((a, b) => b.r.tot - a.r.tot || a.n.n - b.n.n)[0],
      vd = (F.verdicts || {})[p] || '';
    top = `<div class="pb-h"><small>Your ${esc(label)}</small><b>${rank === 1 ? 'Champion' : meOrd(rank)}</b><span>${ptsW(row.pts)} · ${row.played} week${row.played === 1 ? '' : 's'} · ${row.wins || 0} win${row.wins === 1 ? '' : 's'}${best ? ` · best week +${best.r.tot} (wk ${best.n.n})` : ''}</span></div>${vd ? `<p class="me-vd">“${esc(vd)}”</p>` : ''}<a class="btn me-go pb-w" href="#wrapped/${encodeURIComponent(p)}">Your ${esc(label)} wrapped</a>`;
  } else if (F) top = `<div class="pb-h"><small>${esc(label)}</small><b>Sat it out</b><span>Didn't play last season.</span></div>`;
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    mine = Object.values(H)
      .filter(h => h && (h.table || []).some(t => t.name === p) && h.nights && h.nights.length)
      .sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const hist = mine
    .map(
      h =>
        `<a class="pb-s" href="${wkHash(h.nights[h.nights.length - 1].n, h.seasonNo || 1)}" style="--sc:${/^#[0-9a-f]{6}$/i.test(h.acc || '') ? h.acc : '#888'}">${esc((h.seasonNo || 1) === 1 ? 'GGPWDC' : h.season)}</a>`
    )
    .join('');
  return `<section class="pb">${top}
<div class="pb-c"><b>Carries over</b><span>Power rating, trophies, unlocked card styles, career stats and rivals: all below.</span></div>
<div class="pb-c pb-r"><b>Starts again</b><span>Points and the table reset ${starts}.</span></div>
<div class="pb-l">${hist ? `<span>Week by week:</span>${hist}` : ''}<a class="pb-s pb-x" href="#club">Trophy room</a><a class="pb-s pb-x" href="#archive" data-rv-hof>Hall of fame</a></div></section>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-rv-hof]');
  if (t) S.av = 'champs';
});

/* "YOU won it!": wherever a headline says the signed-in player won, it says YOU instead (owner, 7 Dec). Only on their own device. */
function youWon() {
  const me = meName();
  if (!me) return;
  const q = me.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    W = '(?:wins|won|takes|took|cleans up|strikes|delivers|on top)',
    S2 = '(?:share|shares|shared)';
  const solo = new RegExp('^\\s*(?:Week \\d+:\\s*)?' + q + '\\s*' + W + '\\b\\s*(.*?)[.!]?\\s*$', 'i');
  const pair = new RegExp(
    '^\\s*(?:Week \\d+:\\s*)?(?:' + q + '\\s+(?:and|&)\\s+(.+?)|(.+?)\\s+(?:and|&)\\s+' + q + ')\\s+' + S2 + '\\b\\s*(.*?)[.!]?\\s*$',
    'i'
  );
  document.querySelectorAll('#app h1, #app h2, #app h3, #app .pw-t, #app .hp-t').forEach(el => {
    if (el.dataset.you || el.matches('.cov-h')) return;
    const t = el.textContent.replace(/\s+/g, ' ').trim();
    let m;
    const sr = el.querySelector('.sr-o'),
      keep = sr ? sr.outerHTML : '';
    if ((m = solo.exec(t))) {
      el.innerHTML = `${keep}<span class="hl you-w">YOU</span> won ${esc(m[1] || 'it')}!`;
      el.dataset.you = 1;
    } else if ((m = pair.exec(t))) {
      el.innerHTML = `${keep}<span class="hl you-w">YOU</span> and ${esc(m[1] || m[2])} share ${esc(m[3] || 'it')}!`;
      el.dataset.you = 1;
    }
  });
}
