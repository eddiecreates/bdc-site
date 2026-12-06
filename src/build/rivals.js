/* ===== Rivalries on the Compare tab (build/rivals.js, injected by polish.py) ===== */
/* every week ever played, oldest first, names merged (Will = Willy) */
const RV_TL = (() => { const hs = Object.values(L.history || {}).filter(h => h && Array.isArray(h.nights) && h.nights.some(n => n.r)).sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const has = hs.some(h => h.seasonNo === L.seasonNo || h.name === SEASON); const out = [];
  hs.forEach(h => h.nights.slice().sort((a, b) => a.n - b.n).forEach(n => out.push({ s: h.seasonNo, n: n.n, r: (n.r || []).filter(r => r && r.p && r.f != null && r.f !== '').map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f })) })));
  if (!has) L.nights.forEach(n => out.push({ s: L.seasonNo, n: n.n, r: n.r.map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f })) }));
  return out; })();
const rvKey = p => PWR_AKA[p] || p;
/* ---------- Rivalries (Compare) ---------- */
function rivalsHTML() {
  const ps = standings.map(s => s.name); if (ps.length < 3) return '';
  const meet = (a, b, tl) => { let w = 0, l = 0; const seq = []; tl.forEach(x => { const ra = x.r.find(r => r.p === rvKey(a)), rb = x.r.find(r => r.p === rvKey(b)); if (!ra || !rb || ra.f === rb.f) return; if (ra.f < rb.f) { w++; seq.push(1); } else { l++; seq.push(-1); } }); return { w, l, m: w + l, seq }; };
  /* who owns who: all-time grid */
  const cell = (a, b) => { if (a === b) return '<i class="me"></i>'; const x = meet(a, b, RV_TL); if (!x.m) return '<i class="nm">–</i>';
    const v = (x.w - x.l) / x.m * Math.min(1, x.m / 8); return `<i data-rv-a="${esc(a)}" data-rv-b="${esc(b)}" role="button" tabindex="0" title="${esc(a)} v ${esc(b)}: ${x.w}–${x.l} all-time" class="${v > .05 ? 'up' : v < -.05 ? 'dn' : 'ev'}" style="--v:${Math.min(1, Math.abs(v) * 1.4).toFixed(2)}">${x.w}–${x.l}</i>`; };
  const grid = `<div class="rvl-sc"><div class="rvl-g" style="--n:${ps.length}" role="table" aria-label="All-time head-to-heads: row player's record against column player"><div class="rvl-r hd" role="row"><span></span>${ps.map(p => `<b role="columnheader" title="${esc(p)}">${esc(p.slice(0, 3))}</b>`).join('')}</div>
${ps.map(a => `<div class="rvl-r" role="row"><span role="rowheader">${esc(a)}</span>${ps.map(b => cell(a, b)).join('')}</div>`).join('')}</div></div>`;
  /* rivalry of the season: lots of meetings, close record, lead changing hands */
  const cur = RV_TL.filter(x => x.s === L.seasonNo); let best = null, one = null;
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const x = meet(ps[i], ps[j], cur); if (x.m < 4) continue;
    let run = 0, ch = 0, sg = 0; x.seq.forEach(v => { run += v; const s2 = Math.sign(run); if (s2 && sg && s2 !== sg) ch++; if (s2) sg = s2; });
    const sc = x.m * (1 - Math.abs(x.w - x.l) / x.m) + ch * 1.5; if (!best || sc > best.sc) best = { a: ps[i], b: ps[j], ...x, ch, sc };
    const al = meet(ps[i], ps[j], RV_TL); if (al.m >= 8) { const d = Math.abs(al.w - al.l) / al.m; if (!one || d > one.d || (d === one.d && al.m > one.m)) one = { a: al.w >= al.l ? ps[i] : ps[j], b: al.w >= al.l ? ps[j] : ps[i], w: Math.max(al.w, al.l), l: Math.min(al.w, al.l), m: al.m, d }; } }
  let feat = '';
  if (best) { const { a, b, w, l, m, seq, ch } = best, ld = w === l ? null : w > l ? a : b, lw = Math.max(w, l), ll = Math.min(w, l);
    let k = 0; const lastV = seq[seq.length - 1]; for (let i = seq.length - 1; i >= 0 && seq[i] === lastV; i--) k++;
    const hot = lastV === 1 ? a : b, pts = []; let run = 0; seq.forEach(v => { run += v; pts.push(run); }); const mx = Math.max(1, ...pts.map(Math.abs));
    const line = [0, ...pts].map((v, i) => `${(i * 300 / pts.length).toFixed(1)},${(40 - v / mx * 34).toFixed(1)}`).join(' ');
    const say = `They've met ${m} times this season. ${ld ? `${esc(ld)} leads ${lw}–${ll}` : `It's dead level at ${w}–${l}`}${k >= 2 ? `, and ${esc(hot)} has won the last ${k}` : ''}.${ch ? ` The lead has changed hands ${ch} time${ch > 1 ? 's' : ''}.` : ''}`;
    feat = `<div class="rvl-f"><small>Rivalry of the season</small><div class="rvl-vs"><b>${esc(a)}</b><span>${w}<i>–</i>${l}</span><b>${esc(b)}</b></div>
<svg class="rvl-sp" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Running head-to-head: above the line, ${esc(a)} is ahead"><line x1="0" y1="40" x2="300" y2="40" stroke="#3a414e" stroke-dasharray="4 4"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<div class="rvl-ax"><span>${esc(a)} ahead ↑</span><span>↓ ${esc(b)} ahead</span></div><p>${say}</p><button type="button" class="rvl-go" data-rv-a="${esc(a)}" data-rv-b="${esc(b)}">Compare them</button></div>`; }
  const os = one && one.d >= .3 ? `<div class="rvl-f rvl-o"><small>Most one-sided, all-time</small><div class="rvl-vs"><b>${esc(one.a)}</b><span>${one.w}<i>–</i>${one.l}</span><b>${esc(one.b)}</b></div><p>${esc(one.a)} has finished above ${esc(one.b)} in ${Math.round(one.w / one.m * 100)}% of their ${one.m} meetings. ${esc(one.b)} might want to look away now.</p><button type="button" class="rvl-go" data-rv-a="${esc(one.a)}" data-rv-b="${esc(one.b)}">Compare them</button></div>` : '';
  return `<section class="rvl"><div><h2 class="pg-t wk-t">Rivalries</h2><div class="kick" style="margin-top:10px">Who owns who, every season counted</div></div>
<div class="rvl-fs">${feat}${os}</div><div class="rvl-gw"><h3>Who owns who</h3><p class="rvl-ws">Read across: each row is that player's all-time record against the player above the column (who finished higher in weeks they both played). Tap any square to compare them.</p>${grid}</div></section>`; }

/* clicks: rivalry squares */
document.addEventListener('click', e => {
  const v = e.target.closest('[data-rv-a]'); if (v) { S.a = v.dataset.rvA; S.b = v.dataset.rvB; try { localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b])); } catch (x) {} if (location.hash === '#compare') render(); else location.hash = 'compare'; scrollTo({ top: 0, behavior: 'smooth' }); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]')) { e.preventDefault(); e.target.click(); } });
