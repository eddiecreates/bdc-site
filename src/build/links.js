/* ---------- Week links carry the season (owner, 7 Dec 2026) ----------
   #season-2/week-8 opens that week. In the current season it is the Results page; an earlier season gets a
   simple read-only page of that week. Old links (#week-8) always meant Season 1, so once Season 2 is on they open Season 1. */
function curNo() { return +(L.seasonNo || 1); }
function wkHash(n, no) { return '#season-' + (no || curNo()) + '/week-' + n; }
function wkNorm(h) {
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
  const m = /^past\/(\d+)\/(\d+)$/.exec(window.__hk || ''), no = m ? +m[1] : 0, wn = m ? +m[2] : 0, h = pastSeason(no);
  const ns = h ? h.nights.slice().sort((a, b) => a.n - b.n) : [], i = ns.findIndex(n => n.n === wn), n = ns[i];
  const back = '<a class="plp-back" href="#archive">← Archive</a>';
  if (!n) return `<section class="pw">${back}<h1 class="pg-t">That week isn't here</h1><p class="pw-rep">Season ${no || '?'}, week ${wn || '?'} isn't in the records. Try the Archive.</p></section>`;
  const name = no === 1 ? 'GGPWDC' : h.season, rows = (n.r || []).slice().sort((a, b) => a.f - b.f || b.tot - a.tot);
  const nav = (x, t) => x ? `<a class="btn" href="${wkHash(x.n, no)}">${t}</a>` : '<span></span>';
  return `<section class="pw" style="${h.acc && /^#[0-9a-f]{6}$/i.test(h.acc) ? `--acc:${h.acc}` : ''}">${back}
<div class="pw-k">${esc(name)} · Season ${no} · Week ${n.n}${n.date ? ' · ' + esc(n.date) : ''}</div>
<h1 class="pg-t pw-t">${esc(n.head || 'Week ' + n.n)}</h1>${n.report ? `<p class="pw-rep">${esc(n.report)}</p>` : ''}
<div class="pw-l">${rows.map(r => `<a class="pw-r" href="${playerHref(r.p)}"><span class="wr-mini" style="width:38px;height:54px;flex:none">${IMAGES[r.p] ? `<img src="${IMAGES[r.p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(r.p[0])}</span>`}</span><span class="pw-n"><b>${esc(r.p)}</b><em>${r.f <= 3 ? meOrd(r.f) : 'Played'}</em>${r.vd ? `<p>${esc(r.vd)}</p>` : ''}</span><b class="pw-p">+${r.tot}</b></a>`).join('')}</div>
<div class="pw-nav">${nav(ns[i - 1], '← Week ' + (ns[i - 1] || {}).n)}${nav(ns[i + 1], 'Week ' + (ns[i + 1] || {}).n + ' →')}</div></section>`;
}
