/* ---------- Results: week picker, bookie lines; Rules: points graphic (owner list, 5 Dec 2026) ---------- */
function weekPicker(sel) {
  const tot = Math.max(L.total || 0, N);
  const chips = Array.from({ length: tot }, (_, i) => i < N
    ? `<button type="button" class="wkp-c${i === sel ? ' on' : ''}${(L.nights[i].r || []).length ? '' : ' none'}" data-night="${i}" aria-label="Week ${L.nights[i].n}">${L.nights[i].n}</button>`
    : `<span class="wkp-c off" aria-hidden="true">${i + 1}</span>`).join('');
  return `<div class="wkp" role="group" aria-label="Pick a week">${chips}</div>`;
}
const BKFAV = {};
function bookieFav(wi) {
  if (wi in BKFAV) return BKFAV[wi];
  let out = null;
  try { const M = orcModel(wi); if (M && M.ps && M.ps.length > 1) { const R = orcRun(M, 1, null, 20000, 104729 * (wi + 1) + 3), i = R.win1.indexOf(Math.max(...R.win1)), p = M.ps[i];
    const r = (L.nights[wi].r || []).find(x => x.p === p); out = { p, odds: orcOf(orcOdds(R.win1[i])), f: r ? r.f : null }; } } catch (e) {}
  return (BKFAV[wi] = out);
}
const finWord = f => f == null ? 'didn’t turn up' : f === 1 ? 'won it' : f === 2 ? 'came 2nd' : f === 3 ? 'came 3rd' : 'missed the podium';
function bookieLine(wi) {
  const b = wi > 1 ? bookieFav(wi) : null; if (!b) return '';
  const ok = b.f === 1;
  return `<div class="bkl ${ok ? 'bkl-ok' : 'bkl-no'}"><span class="bkl-t">Baddy Power</span><span>Had <b>${esc(b.p)}</b> as favourite at <b>${b.odds}</b>. ${esc(b.p)} ${finWord(b.f)}.</span><span class="bkl-s">${ok ? 'Bookie wins' : 'Bookie loses'}</span></div>`;
}
function bookieRecord() {
  const ws = L.nights.map((n, i) => i).filter(i => i > 1).map(i => bookieFav(i)).filter(Boolean); if (ws.length < 3) return '';
  const won = ws.filter(b => b.f === 1).length, pod = ws.filter(b => b.f && b.f <= 3).length, pct = Math.round(won / ws.length * 100);
  const verdict = pct >= 40 ? 'Annoyingly good at this.' : pct >= 25 ? 'Better than a coin toss. Just.' : 'Would be cheaper to pick names out of a hat.';
  return `<section class="bkr"><div><h2 class="pg-t wk-t">The bookie's record</h2><div class="kick" style="margin-top:10px">How Baddy Power's favourite actually did, ${esc(SEASON)}</div></div><div class="bkr-g"><div><b>${won}<small>/${ws.length}</small></b><span>favourites won</span></div><div><b>${pct}%</b><span>strike rate</span></div><div><b>${pod}</b><span>made the podium</span></div></div><p class="bkr-v">${verdict}</p></section>`;
}
function rulesGraphic() {
  const pt = (L.points || []).map((v, i) => v == null || v === '' ? [5, 3, 2, 1, 1, 1][i] : +v), g = i => pt[i] ?? [5, 3, 2, 1, 1, 1][i];
  const t = (n, l, s, cls) => `<div class="rg-t ${cls || ''}"><b>${n}</b><span>${l}</span><small>${s}</small></div>`;
  return `<div class="rg" aria-label="How points work">${t(g(0), '1st', 'Weekly winner', 'rg-1')}${t(g(1), '2nd', 'So close')}${t(g(2), '3rd', 'On the podium')}${t(g(3), 'Everyone else', 'Throw a dart, get a point')}<i class="rg-plus" aria-hidden="true">+</i>${t('+' + g(4), 'Top visit', 'Best 3 darts of the week', 'rg-b')}${t('+' + g(5), 'Flair', 'Majority vote, rare', 'rg-b')}</div>`;
}
