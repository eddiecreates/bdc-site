/* ---------- shared page hook: one watcher for the whole site, run once per frame after anything renders ---------- */
const BDC_HOOK = (() => { const fns = []; let t = 0;
  const run = () => { t = 0; fns.forEach(f => { try { f(); } catch (e) { console.error(e); } }); };
  const go = () => { if (!t) t = requestAnimationFrame(run); };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('hashchange', go); addEventListener('resize', go);
  return { on: f => { fns.push(f); go(); }, go }; })();

/* ---------- Results: week picker, bookie lines; Rules: points graphic (owner list, 5 Dec 2026) ---------- */
function weekPicker(sel) {
  const tot = Math.max(L.total || 0, N);
  const chips = Array.from({ length: tot }, (_, i) => i < N
    ? `<button type="button" class="wkp-c${i === sel ? ' on' : ''}${(L.nights[i].r || []).length ? '' : ' none'}" data-night="${i}" title="${esc(L.nights[i].head || '')}" aria-label="Week ${L.nights[i].n}: ${esc(L.nights[i].head || '')}">${L.nights[i].n}</button>`
    : `<span class="wkp-c off" aria-hidden="true">${i + 1}</span>`).join('');
  return `<div class="wkp" role="group" aria-label="Pick a week">${chips}</div>`;
}
const BKFAV = {};
const BK_LS = () => `bdc_bk2:${String(L.season || SEASON)}:${N}`;
try { Object.assign(BKFAV, JSON.parse(localStorage.getItem(BK_LS()) || '{}')); } catch (e) {}
function bookieFav(wi) {
  if (wi in BKFAV) return BKFAV[wi];
  setTimeout(() => { try { localStorage.setItem(BK_LS(), JSON.stringify(BKFAV)); } catch (e) {} }, 0);
  let out = null;
  try { const M = orcModel(wi); if (M && M.ps && M.ps.length > 1) { const R = orcRun(M, 1, null, 4000, 104729 * (wi + 1) + 3), i = R.win1.indexOf(Math.max(...R.win1)), p = M.ps[i];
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
/* ---------- sortable season stats (item 34) ---------- */
let STS = { k: 'pts', d: -1 };
function statCols() {
  const base = [['pos', 'Pos', 2], ['name', 'Player', 0], ['played', 'P', 1], ['wins', 'W', 1], ['pod', 'Podiums', 1], ['pts', 'Pts', 1], ['ppn', 'Pts/wk', 1], ['bestNight', 'Best wk', 1], ['tvb', 'Top visit', 1], ['fpb', 'Flair', 1], ['run', 'Longest run', 1]];
  return L.full ? base.concat([['avg', 'Avg', 1], ['t180', '180s', 1], ['ton', '100+', 1], ['best', 'Best visit', 1], ['co', 'Checkout', 1]]) : base;
}
function statRows() {
  return Object.values(ST).map(s => { let run = 0, mx = 0; L.nights.forEach(n => { if (n.r.some(r => r.p === s.name)) { run++; mx = Math.max(mx, run); } else run = 0; });
    const now = N ? tableAt(N) : [], prev = N > 1 ? tableAt(N - 1) : [], pi = now.findIndex(x => x.name === s.name), bi = prev.findIndex(x => x.name === s.name);
    return Object.assign({}, s, { pos: pi + 1, mv: pi < 0 || N < 2 ? 0 : bi < 0 ? 'new' : bi - pi, pod: s.rs.filter(r => r.f <= 3).length, tvb: s.rs.filter(r => r.tv).length, fpb: s.rs.filter(r => r.fp).length, run: mx, ppn: +s.ppn, avg: +s.avg }); });
}
function statsInner() {
  const rows0 = statRows(), cols0 = statCols().filter(([k, , n]) => !n || rows0.some(r => +r[k] > 0)), cols = innerWidth <= 760 ? cols0.filter(c => c[0] !== 'pts').slice(0, 2).concat(cols0.filter(c => c[0] === 'pts'), cols0.filter(c => c[0] !== 'pts').slice(2)) : cols0, rows = rows0.sort((a, b) => { const x = a[STS.k], y = b[STS.k]; return (typeof x === 'string' ? String(x).localeCompare(y) : (x - y)) * STS.d || b.pts - a.pts; });
  const max = {}; cols.forEach(([k, , n]) => { if (n) max[k] = Math.max(...rows.map(r => +r[k] || 0)); });
  return `<table class="sts-t"><thead><tr>${cols.map(([k, l, n]) => `<th class="${n === 1 ? 'r' : ''}"><button type="button" data-sts="${k}" class="${STS.k === k ? 'on' : ''}">${l}${STS.k === k ? (STS.d < 0 ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(([k, , n]) => k === 'name' ? `<td>${nameBtn(r.name, 'font-weight:600')}</td>` : k === 'pos' ? `<td class="sts-pos"><b>${r.pos}</b>${r.mv === 'new' ? '<i class="sts-mv nw">New</i>' : r.mv > 0 ? `<i class="sts-mv up" aria-label="up ${r.mv}">▲${r.mv}</i>` : r.mv < 0 ? `<i class="sts-mv dn" aria-label="down ${-r.mv}">▼${-r.mv}</i>` : '<i class="sts-mv">–</i>'}</td>` : `<td class="r${n === 1 && max[k] && +r[k] === max[k] ? ' top' : ''}">${k === 'ppn' ? (+r[k]).toFixed(2) : k === 'avg' ? (+r[k]).toFixed(1) : (r[k] || 0)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function statsTable() {
  if (!N) return '';
  return `<section class="sts"><div><h2 class="pg-t wk-t">Season stats</h2><div class="kick" style="margin-top:10px">Arrows show movement since last week. Tap a column to sort; the top of each column is highlighted.</div></div><div class="sts-w" id="sts">${statsInner()}</div></section>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-sts]'); if (!b) return; const k = b.dataset.sts; STS = { k, d: STS.k === k ? -STS.d : (k === 'name' || k === 'pos' ? 1 : -1) }; const w = document.getElementById('sts'); if (w) w.innerHTML = statsInner(); });

function bookieRecordSlip() {
  const ws = L.nights.map((n, i) => i).filter(i => i > 1).map(i => bookieFav(i)).filter(Boolean); if (ws.length < 3) return '';
  const won = ws.filter(b => b.f === 1).length, pod = ws.filter(b => b.f && b.f <= 3).length, pct = Math.round(won / ws.length * 100);
  const verdict = pct >= 40 ? 'Annoyingly good at this.' : pct >= 25 ? 'Better than a coin toss. Just.' : 'Would be cheaper to pick names out of a hat.';
  return `<div class="bsr"><div class="bsr-h"><b>The bookie's record</b></div><div class="bsr-g"><div><b>${won}<small>/${ws.length}</small></b><span>Favourites won</span></div><div><b>${pct}%</b><span>Strike rate</span></div><div><b>${pod}</b><span>Made the podium</span></div></div><p class="bsr-v">${verdict}</p></div>`;
}
/* ---------- folder tabs: one section, a tab per panel ---------- */
function folder(id, tabs) {
  const on = (FOLD[id] && tabs.some(t => t[0] === FOLD[id])) ? FOLD[id] : tabs[0][0];
  return `<section class="fld" data-fld="${id}"><div class="fld-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" class="fld-t${k === on ? ' on' : ''}" aria-selected="${k === on}" data-fld-t="${k}">${l}</button>`).join('')}</div><div class="fld-body">${tabs.map(([k, , h]) => `<div class="fld-p" data-fld-p="${k}"${k === on ? '' : ' hidden'}>${h}</div>`).join('')}</div></section>`;
}
const FOLD = {};
document.addEventListener('click', e => { const t = e.target.closest('[data-fld-t]'); if (!t) return; const f = t.closest('[data-fld]'), k = t.dataset.fldT; FOLD[f.dataset.fld] = k;
  f.querySelectorAll('[data-fld-t]').forEach(b => { const o = b.dataset.fldT === k; b.classList.toggle('on', o); b.setAttribute('aria-selected', o); });
  f.querySelectorAll('[data-fld-p]').forEach(p => { p.hidden = p.dataset.fldP !== k; });
  if (k === 'graph' && document.getElementById('race')) { try { drawRace(); } catch (x) {} } });

/* drag the corner to resize the Season graph (1x to 3x) */
(() => { let st = null, raf = 0;
  const setZ = z => { S.raceZ = Math.round(Math.max(1, Math.min(3, z)) * 100) / 100; const h = document.querySelector('.rz-h'); if (h) h.setAttribute('aria-valuenow', S.raceZ); if (!raf) raf = requestAnimationFrame(() => { raf = 0; drawRace(); }); };
  document.addEventListener('pointerdown', e => { const h = e.target.closest('.rz-h'); if (!h) return; e.preventDefault(); const box = document.getElementById('race'); const sv = box.querySelector('svg[role=img]'), vb = sv ? sv.viewBox.baseVal : null; st = { y: e.clientY, z: S.raceZ || 1, px: sv && vb && vb.width ? 200 * sv.getBoundingClientRect().width / vb.width : 200 }; h.setPointerCapture(e.pointerId); document.body.classList.add('rz-drag'); });
  document.addEventListener('pointermove', e => { if (!st) return; setZ(st.z + (e.clientY - st.y) / st.px); });
  const end = () => { if (!st) return; st = null; document.body.classList.remove('rz-drag'); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('dblclick', e => { if (e.target.closest('.rz-h')) setZ(1); });
  document.addEventListener('keydown', e => { if (!e.target.closest || !e.target.closest('.rz-h')) return; if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setZ((S.raceZ || 1) + .25); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setZ((S.raceZ || 1) - .25); } });
})();
/* week number picker: when it scrolls sideways (phone), start on the selected week */
BDC_HOOK.on(() => { const w = document.querySelector('.wkp:not([data-sc])'); if (!w) return; w.dataset.sc = 1; const on = w.querySelector('.on');
  if (on && w.scrollWidth > w.clientWidth) w.scrollLeft = on.offsetLeft - w.offsetLeft - (w.clientWidth - on.offsetWidth) / 2; });
/* week number picker on wider screens: rows split evenly (32 weeks that need 2 rows = 16 + 16; 16 or fewer that fit = one row) */
(function () {
  const bal = () => document.querySelectorAll('.wkp').forEach(w => {
    if (innerWidth <= 760) { w.style.removeProperty('--wkc'); w.classList.remove('wkp-bal'); return; }
    const kids = w.children, n = kids.length; if (!n) return;
    w.classList.remove('wkp-bal');
    const cw = kids[0].offsetWidth, gap = parseFloat(getComputedStyle(w).columnGap) || 6, avail = w.parentElement.clientWidth;
    const fit = Math.max(1, Math.floor((avail + gap) / (cw + gap))), rows = Math.ceil(n / fit);
    w.style.setProperty('--wkc', Math.ceil(n / rows)); w.classList.add('wkp-bal');
  });
  let t = 0; const go = () => { cancelAnimationFrame(t); t = requestAnimationFrame(bal); };
  addEventListener('resize', go);
  BDC_HOOK.on(() => { const w = document.querySelector('.wkp:not([data-bal])'); if (w) { w.dataset.bal = 1; go(); } });
})();
