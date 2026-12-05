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
/* ---------- turning up: Ever-present laurel (most weeks in the last 12) + streak flame (weeks in a row) ---------- */
const ICON_LAUREL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 20c-3-2-5-5.5-5-9.5M16 20c3-2 5-5.5 5-9.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M4 9.5c1.6.2 2.6 1.3 2.8 2.9-1.6-.2-2.6-1.3-2.8-2.9zM4.6 13.6c1.6 0 2.8 1 3.2 2.5-1.6 0-2.8-1-3.2-2.5zM6.4 17.2c1.5-.3 2.9.5 3.5 1.9-1.5.3-2.9-.5-3.5-1.9zM20 9.5c-1.6.2-2.6 1.3-2.8 2.9 1.6-.2 2.6-1.3 2.8-2.9zM19.4 13.6c-1.6 0-2.8 1-3.2 2.5 1.6 0 2.8-1 3.2-2.5zM17.6 17.2c-1.5-.3-2.9.5-3.5 1.9 1.5.3 2.9-.5 3.5-1.9z" fill="currentColor"/></svg>';
const ICON_FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.3 4.8 10.2A4.8 4.8 0 0 1 12 17.5a4.8 4.8 0 0 1-4.8-4.8c0-2 1-3.3 2.2-4.4.1 1.6.8 2.6 1.9 3 0-3.4-.4-6 .7-8.8z" fill="currentColor"/><path d="M12 21.5a3 3 0 0 1-3-3c0-1.6 1.4-2.6 2.2-3.8.4 1.3 1.1 1.8 1.8 2 .2-.8.1-1.5-.1-2.3 1.2 1 2.1 2.2 2.1 4.1a3 3 0 0 1-3 3z" fill="currentColor" opacity=".55"/></svg>';
const ATT = (() => { const out = { laurel: [], streak: {}, lw: 0 }; if (!N) return out;
  const last12 = L.nights.slice(-12), cnt = {}; last12.forEach(n => n.r.forEach(r => cnt[r.p] = (cnt[r.p] || 0) + 1));
  const mx = Math.max(0, ...Object.values(cnt)); if (mx >= 6) out.laurel = Object.keys(cnt).filter(p => cnt[p] === mx); out.lw = mx; out.of = last12.length;
  P.forEach(p => { let k = 0; for (let i = N - 1; i >= 0; i--) { if (L.nights[i].r.some(r => r.p === p)) k++; else break; } if (k >= 3) out.streak[p] = k; });
  return out; })();
function attTags(p) {
  const l = ATT.laurel.includes(p) ? `<b class="att att-l" title="Ever-present: ${ATT.lw} of the last ${ATT.of} weeks">${ICON_LAUREL}</b>` : '';
  const f = ATT.streak[p] ? `<b class="att att-f" title="${ATT.streak[p]} weeks in a row">${ICON_FLAME}${ATT.streak[p]}</b>` : '';
  return l + f;
}
function attLine(p) {
  const bits = []; if (ATT.laurel.includes(p)) bits.push(`<span class="att att-l">${ICON_LAUREL}Ever-present: ${ATT.lw} of the last ${ATT.of} weeks</span>`);
  if (ATT.streak[p]) bits.push(`<span class="att att-f">${ICON_FLAME}${ATT.streak[p]} weeks in a row</span>`);
  return bits.length ? `<div class="att-line">${bits.join('')}</div>` : '';
}
function attRules() {
  return `<div class="att-rules"><span class="att att-l">${ICON_LAUREL}Ever-present</span><p>The laurel goes to whoever has played the most weeks out of the last 12 (at least 6). Ties share it.</p><span class="att att-f">${ICON_FLAME}3</span><p>The flame shows how many weeks in a row you've turned up, from 3 upwards. Miss one and it goes out.</p></div>`;
}
