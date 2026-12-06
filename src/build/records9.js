/* season records: always 10 plaques (owner, 5 Dec) */
function seasonRecs() {
  const recs = seasonRecs0().slice(0, 10), have = new Set(recs.map(r => r[0]));
  const all = []; L.nights.forEach(n => n.r.forEach(r => all.push(Object.assign({ n: n.n }, r))));
  const cnt = f => { const c = {}; all.forEach(r => { if (f(r)) c[r.p] = (c[r.p] || 0) + 1; }); const mx = Math.max(0, ...Object.values(c)); return { mx, who: Object.keys(c).filter(p => c[p] === mx) }; };
  const hn = all.slice().sort((a, b) => b.tot - a.tot || a.n - b.n)[0], tops = hn ? all.filter(r => r.tot === hn.tot) : [];
  const sec = cnt(r => r.f === 2), thr = cnt(r => r.f === 3), ones = cnt(r => r.f > 3);
  const turn = L.nights.map(n => ({ n: n.n, c: n.r.length })).sort((a, b) => b.c - a.c || a.n - b.n)[0];
  const pool = [
    hn && ['Best single week', hn.tot + ' pts', tops.length === 1 ? `${hn.p} · Week ${hn.n}` : `${[...new Set(tops.map(r => r.p))].joinAnd()} · ${tops.length} times`],
    sec.mx && ['Always the bridesmaid', sec.mx, `${sec.who.joinAnd()} · 2nd place finishes`],
    thr.mx && ['Bronze collector', thr.mx, `${thr.who.joinAnd()} · 3rd place finishes`],
    turn && ['Biggest turnout', turn.c, `Week ${turn.n} · players at the oche`],
    ones.mx && ['Just happy to be here', ones.mx, `${ones.who.joinAnd()} · weeks off the podium`]
  ].filter(Boolean);
  for (const r of pool) { if (recs.length >= 10) break; if (!have.has(r[0])) { recs.push(r); have.add(r[0]); } }
  const F = ['Best points per week', 'Most weeks won'];
  return recs.filter(r => F.includes(r[0])).sort((a, b) => F.indexOf(a[0]) - F.indexOf(b[0])).concat(recs.filter(r => !F.includes(r[0])));
}
