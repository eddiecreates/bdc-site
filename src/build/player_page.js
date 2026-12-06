/* back link: the page you came from (owner, 6 Dec), not always the Deck */
let PLP_FROM = '';
addEventListener('hashchange', e => { try { const o = new URL(e.oldURL).hash || '#home'; if (!/^#player\//.test(o)) PLP_FROM = o; } catch (_) {} });
function plpBack() {
  const h = PLP_FROM || '#deck', k = h.replace(/^#/, '').split(/[\/-]/)[0];
  const nm = { home: 'Home', '': 'Home', nights: 'Results', week: 'Results', deck: 'The Deck', bp: 'BP', rules: 'Rules', archive: 'Archive', compare: 'Compare', wrapped: 'Season wrapped' }[k] || 'Back';
  return `<a class="plp-back" href="${esc(h)}">← ${nm}</a>`;
}
/* ---------- player pages: #player/NAME (owner request 5 Dec 2026) ---------- */
function allPlayerNames() {
  const out = new Set(Object.keys(ST || {}));
  try { seasonsForMedals().forEach(se => se.nights.forEach(n => n.r.forEach(r => out.add(r.p)))); } catch (e) {}
  return [...out];
}
function playerHref(p) { return '#player/' + encodeURIComponent(p); }
function playerWeeks(p) {
  const rows = L.nights.slice().reverse().map(n => {
    const r = n.r.find(x => x.p === p);
    if (!r) return `<div class="plw-r plw-off"><span class="plw-n">Week ${n.n}</span><span class="plw-f">Didn't play</span><span class="plw-p">—</span></div>`;
    const fin = r.f === 1 ? '1st' : r.f === 2 ? '2nd' : r.f === 3 ? '3rd' : 'Played';
    return `<div class="plw-r${r.f === 1 ? ' plw-win' : ''}"><span class="plw-n">Week ${n.n}</span><span class="plw-f">${fin}</span><span class="plw-p num">+${r.tot}</span>${r.vd ? `<p class="plw-v">${esc(r.vd)}</p>` : ''}</div>`;
  }).join('');
  return `<section class="plw"><h2 class="pg-t plw-t">Week by week</h2><div class="kick">${esc(L.season || SEASON)} · every week and every verdict</div><div class="plw-l">${rows}</div></section>`;
}
function playerPage() {
  const p = decodeURIComponent(location.hash.slice(8));
  if (!allPlayerNames().includes(p)) return `<div class="plp">${plpBack()}<h2 class="pg-t">No player called ${esc(p)}</h2></div>`;
  const ghost = !ST[p], W = innerWidth < 560 ? Math.min(280, innerWidth - 72) : 340;
  const card = ghost ? `<div class="gh-card" style="width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px">${posterHTML(p)}</div>` : cardHTML(cardOf(p), W);
  return `<div class="plp">${plpBack()}<div class="plp-w"><div class="plp-col"><div class="plp-c">${card}</div><div class="pull-h">${ghost ? 'Not played this season' : 'Tap the card to flip it'}</div>${attLine(p)}${typeof punterLine === 'function' ? punterLine(p) : ''}${!ghost && seasonDone() ? `<a class="btn share-wk wrap-btn" href="#wrapped/${encodeURIComponent(p)}">Season wrapped</a>` : ''}</div>${careerPanel(p)}</div>${ghost || !N ? '' : playerWeeks(p)}</div>`;
}
const fullBtn = (p, cls) => `<a class="btn full-btn ${cls || ''}" href="${playerHref(p)}">Full career<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
window.addEventListener('hashchange', () => {
  document.querySelectorAll('.pull').forEach(x => x.remove());
  document.querySelectorAll('.sl.out').forEach(x => x.classList.remove('out'));
  const m = document.getElementById('modal'); if (m && m.innerHTML) m.innerHTML = '';
});
