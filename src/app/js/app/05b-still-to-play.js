/* ---------- Still to play for (owner, 13 Dec 2026): once the title is sealed, Home shows what the weeks left still decide:
   who can still make the podium (best and worst finish each can reach), who can pass whom in one week, and who is one
   result from a trophy. Gains assume the most anyone can take off a rival in a week: 1st place plus both bonus points. */
function stillToPlay() {
  if (!L.sealed || !N || !standings[2]) return '';
  const left = (L.total || N) - N;
  if (left < 1) return '';
  const P = L.points || [],
    most = (P[0] || 5) + (P[4] || 0) + (P[5] || 0),
    reach = left * most,
    t = standings;
  // best finish: everyone still ahead of your best total stays ahead; worst: everyone who can reach you might pass you
  const podium = t
    .slice(1)
    .map(s => {
      const best = 1 + t.filter(o => o !== s && o.pts > s.pts + reach).length,
        worst = 1 + t.filter(o => o !== s && o.pts + reach >= s.pts).length;
      return { s, best: Math.max(2, best), worst };
    })
    .filter(x => x.best <= 3);
  const rng = x => (x.best === x.worst ? `${ordn(x.best)}, locked in` : `${ordn(x.best)} to ${ordn(x.worst)}`);
  const pod = podium
    .map(
      x =>
        `<div class="stp-r" data-open="${esc(x.s.name)}"><i>${x.s.rank}</i><b>${esc(x.s.name)}</b><span>${ptsW(x.s.pts)}</span><em>${rng(x)}</em></div>`
    )
    .join('');
  // one week's reach: neighbours close enough that Friday alone can swap them
  const pass = [];
  for (let i = 1; i < t.length - 1; i++) {
    const a = t[i],
      b = t[i + 1],
      g = a.pts - b.pts;
    if (g <= most) pass.push(`<li><p><b>${esc(b.name)}</b> can pass <b>${esc(a.name)}</b></p><span>${g ? g + ' behind' : 'level on points'}</span></li>`);
  }
  // one result from a trophy (counted trophies only; board-stat trophies wait for Season 2)
  const M = lifetimeMedals(),
    near = [];
  t.forEach(s => {
    (M[s.name] || []).forEach(m => {
      if (m.got || (!L.full && TR_STATS.includes(m.id)) || TR_BEST[m.id] || m.id === 'ten') return;
      const pr = trProg(s.name, m),
        a = ACH.find(x => x[0] === m.id);
      if (pr && a && pr[1] - pr[0] === 1) near.push({ p: s.name, a, pr });
    });
  });
  const tro = near
    .slice(0, 6)
    .map(x => `<div class="stp-t" data-open="${esc(x.p)}"><b>${esc(x.p)}</b><span>${esc(x.a[1])}<small>${esc(x.a[2])}</small></span>${trBar(x.a[0], x.pr)}</div>`)
    .join('');
  const wk = left === 1 ? 'the last week' : `the last ${left} weeks`;
  return `<section class="stp mo"><div class="stp-h"><h2 class="pg-t wk-t">Still to play for</h2><p>${esc(L.sealed)} has the title. Here's what ${wk} still decide${left === 1 ? 's' : ''}.</p></div>
<div class="stp-g"><div class="stp-b"><h3>Podium race</h3><small>Where each can still finish</small>${pod || '<p class="stp-0">The podium is settled.</p>'}</div>
<div class="stp-b"><h3>One week from passing</h3><small>Close enough to swap on Friday</small>${pass.length ? `<ul>${pass.slice(0, 6).join('')}</ul>` : '<p class="stp-0">Nobody is close enough to swap places.</p>'}</div>
${tro ? `<div class="stp-b stp-wide"><h3>One result from a trophy</h3><small>A good Friday gets these</small><div class="stp-tl">${tro}</div></div>` : ''}</div></section>`;
}
