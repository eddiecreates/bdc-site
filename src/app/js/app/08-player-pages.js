/* ---------- player pages: #player/NAME (owner request 5 Dec 2026) ---------- */
function allPlayerNames() {
  const out = new Set(Object.keys(ST || {}));
  try {
    seasonsForMedals().forEach(se => se.nights.forEach(n => n.r.forEach(r => out.add(r.p))));
  } catch (e) {}
  return [...out];
}
function playerHref(p) {
  return '#player/' + encodeURIComponent(p);
}
/* Week by week, for any season you played: a season drop-down top right, each season with its own colour dot.
   Opens on the current season, or the last one you played. The career tiles above stay all-time. (owner, 7 Dec) */
function plwSeasons(p) {
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    name = (no, k) => (+no === 1 ? 'GGPWDC' : k),
    out = [];
  Object.values(H).forEach(h => {
    if (h && h.season !== L.season && (h.nights || []).some(n => (n.r || []).some(r => r.p === p)))
      out.push({ key: h.season, label: name(h.seasonNo || 1, h.season), no: +(h.seasonNo || 1), acc: h.acc, nights: h.nights });
  });
  if (L.nights.some(n => n.r.some(r => r.p === p)))
    out.push({
      key: L.season || SEASON,
      label: name(L.seasonNo || 1, L.season || SEASON),
      no: +(L.seasonNo || 1),
      acc: L.acc,
      nights: L.nights,
      cur: true
    });
  return out.sort((a, b) => a.no - b.no);
}
function playerWeeks(p) {
  const ss = plwSeasons(p);
  if (!ss.length) return '';
  const pick = (S.plws && S.plws.p === p && ss.find(x => x.key === S.plws.k)) || ss[ss.length - 1];
  const col = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : 'var(--acc)');
  const missed = pick.nights.filter(n => !(n.r || []).some(x => x.p === p)).length,
    all = !!S.plwAll;
  const rows = pick.nights
    .slice()
    .sort((a, b) => b.n - a.n)
    .filter(n => all || (n.r || []).some(x => x.p === p))
    .map(n => {
      const r = (n.r || []).find(x => x.p === p);
      if (!r)
        return `<div class="plw-r plw-off"><span class="plw-n">Week ${n.n}</span><span class="plw-f">Didn't play</span><span class="plw-p">—</span></div>`;
      const fin = r.f === 1 ? '1st' : r.f === 2 ? '2nd' : r.f === 3 ? '3rd' : 'Played';
      return `<div class="plw-r${r.f === 1 ? ' plw-win' : ''}"><span class="plw-n">Week ${n.n}</span><span class="plw-f">${fin}</span><span class="plw-p num">+${r.tot}</span>${r.vd ? `<p class="plw-v">${esc(r.vd)}</p>` : ''}</div>`;
    })
    .join('');
  const sw =
    ss.length < 2
      ? ''
      : `<details class="plw-dd"><summary aria-label="Season: ${esc(pick.label)}. Change season"><i style="--sc:${col(pick.acc)}"></i><span>${esc(pick.label)}</span></summary><div class="plw-m" role="menu">${ss
          .slice()
          .reverse()
          .map(
            x =>
              `<button type="button" role="menuitemradio" aria-checked="${x === pick}" data-plws="${esc(x.key)}"><i style="--sc:${col(x.acc)}"></i>${esc(x.label)}</button>`
          )
          .join('')}</div></details>`;
  return `<section class="plw" id="plw" data-p="${esc(p)}" style="--sc:${col(pick.acc)}"><div class="plw-hd"><div><h2 class="pg-t plw-t">Week by week</h2><div class="kick">${esc(pick.label)} · every week and every verdict</div></div>${sw}</div><div class="plw-l">${rows}</div>${missed ? `<button type="button" class="btn plw-all" data-plw-all aria-pressed="${all}">${all ? 'Weeks played only' : `Show all weeks (${missed} missed)`}</button>` : ''}</section>`;
}
function plwSwap(k) {
  const el = document.getElementById('plw');
  if (!el) return;
  const p = el.dataset.p;
  S.plws = { p, k };
  el.outerHTML = playerWeeks(p);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-plws]');
  if (b) plwSwap(b.dataset.plws);
});
document.addEventListener('click', e => {
  document.querySelectorAll('.plw-dd[open]').forEach(d => {
    if (!d.contains(e.target)) d.open = false;
  });
});
function playerPage() {
  const p = decodeURIComponent(location.hash.slice(8));
  if (!allPlayerNames().includes(p)) return `<div class="plp">${plpBack()}<h2 class="pg-t">No player called ${esc(p)}</h2></div>`;
  const ghost = !ST[p],
    W = innerWidth < 560 ? Math.min(280, innerWidth - 72) : 340;
  const card = ghost
    ? `<div class="gh-card" style="width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px">${N ? posterHTML(p) : posterHTML(p).replace('class="ghc"', 'class="ghc ghc-soon"').replace('Player missing', 'Ready for week 1')}</div>`
    : cardHTML(cardOf(p), W);
  return `<div class="plp">${plpBack()}<div class="plp-w"><div class="plp-col"><div class="plp-c">${card}</div><div class="pull-h">${ghost ? (N ? 'Not played this season' : L.start ? 'New season starts ' + esc(L.start) : '') : '<button type="button" class="flip-cue">Tap to flip</button>'}</div>${attLine(p)}</div><div class="plp-r">${plpBetween(p)}${careerPanel(p)}</div></div>${playerWeeks(p)}</div>`;
}
const fullBtn = (p, cls) =>
  `<a class="btn full-btn ${cls || ''}" href="${playerHref(p)}">Full career<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
window.addEventListener('hashchange', () => {
  document.querySelectorAll('.pull').forEach(x => x.remove());
  document.querySelectorAll('.sl.out').forEach(x => x.classList.remove('out'));
  const m = document.getElementById('modal');
  if (m && m.innerHTML) m.innerHTML = '';
});

document.addEventListener('click', e => {
  if (!(e.target.closest && e.target.closest('[data-plw-all]'))) return;
  S.plwAll = !S.plwAll;
  const el = document.getElementById('plw');
  if (el) el.outerHTML = playerWeeks(el.dataset.p);
});
