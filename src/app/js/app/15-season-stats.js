/* ---------- sortable season stats (item 34) ---------- */
let STS = { k: 'pts', d: -1 };
function statCols() {
  const base = [
    ['pos', 'Pos', 2],
    ['name', 'Player', 0],
    ['played', 'P', 1],
    ['wins', 'W', 1],
    ['pod', 'Podiums', 1],
    ['pts', 'Pts', 1],
    ['ppn', 'Pts/wk', 1],
    ['bestNight', 'Best wk', 1],
    ['tvb', 'Top visit', 1],
    ['fpb', 'Flair', 1],
    ['run', 'Longest run', 1]
  ];
  return L.full
    ? base.concat([
        ['avg', 'Avg', 1],
        ['t180', '180s', 1],
        ['ton', '100+', 1],
        ['best', 'Best visit', 1],
        ['co', 'Checkout', 1],
        ['b26', '26s', 1]
      ])
    : base;
}
function statRows() {
  return Object.values(ST).map(s => {
    let run = 0,
      mx = 0;
    L.nights.forEach(n => {
      if (n.r.some(r => r.p === s.name)) {
        run++;
        mx = Math.max(mx, run);
      } else run = 0;
    });
    const now = N ? tableAt(N) : [],
      prev = N > 1 ? tableAt(N - 1) : [],
      pi = now.findIndex(x => x.name === s.name),
      bi = prev.findIndex(x => x.name === s.name);
    return Object.assign({}, s, {
      pos: pi + 1,
      mv: pi < 0 || N < 2 ? 0 : bi < 0 ? 'new' : bi - pi,
      pod: s.rs.filter(r => r.f <= 3).length,
      tvb: s.rs.filter(r => r.tv).length,
      fpb: s.rs.filter(r => r.fp).length,
      run: mx,
      ppn: +s.ppn,
      avg: +s.avg
    });
  });
}
function statsInner() {
  const rows0 = statRows(),
    cols0 = statCols().filter(([k, , n]) => !n || rows0.some(r => +r[k] > 0)),
    cols =
      innerWidth <= 760
        ? cols0
            .filter(c => c[0] !== 'pts')
            .slice(0, 2)
            .concat(
              cols0.filter(c => c[0] === 'pts'),
              cols0.filter(c => c[0] !== 'pts').slice(2)
            )
        : cols0,
    rows = rows0.sort((a, b) => {
      const x = a[STS.k],
        y = b[STS.k];
      return (typeof x === 'string' ? String(x).localeCompare(y) : x - y) * STS.d || b.pts - a.pts;
    });
  const max = {};
  cols.forEach(([k, , n]) => {
    if (n) max[k] = Math.max(...rows.map(r => +r[k] || 0));
  });
  return `<table class="sts-t"><thead><tr>${cols.map(([k, l, n]) => `<th class="${n === 1 ? 'r' : ''}"><button type="button" data-sts="${k}" class="${STS.k === k ? 'on' : ''}">${l}${STS.k === k ? (STS.d < 0 ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(([k, , n]) => (k === 'name' ? `<td>${nameBtn(r.name, 'font-weight:600')}</td>` : k === 'pos' ? `<td class="sts-pos"><b>${r.pos}</b>${r.mv === 'new' ? '<i class="sts-mv nw">New</i>' : r.mv > 0 ? `<i class="sts-mv up" aria-label="up ${r.mv}">▲${r.mv}</i>` : r.mv < 0 ? `<i class="sts-mv dn" aria-label="down ${-r.mv}">▼${-r.mv}</i>` : '<i class="sts-mv">–</i>'}</td>` : `<td class="r${n === 1 && max[k] && +r[k] === max[k] ? ' top' : ''}">${k === 'ppn' ? (+r[k]).toFixed(2) : k === 'avg' ? (+r[k]).toFixed(1) : r[k] || 0}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;
}
function statsTable() {
  if (!N) return '';
  return `<section class="sts"><div><h2 class="pg-t wk-t">Season stats</h2></div><div class="sts-w" id="sts">${statsInner()}</div></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sts]');
  if (!b) return;
  const k = b.dataset.sts;
  STS = { k, d: STS.k === k ? -STS.d : k === 'name' || k === 'pos' ? 1 : -1 };
  const w = document.getElementById('sts');
  if (w) w.innerHTML = statsInner();
});
