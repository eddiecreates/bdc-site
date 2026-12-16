/* ---------- Results: week drop-down; Rules: points graphic (owner list, 5 Dec 2026) ---------- */
function weekPicker(sel) {
  const opt = L.nights
    .map((n, i) => {
      const w = (n.r || [])
        .filter(r => r.f === 1)
        .map(r => r.p)
        .join(' & ');
      return { n: n.n, h: `<option value="${i}"${i === sel ? ' selected' : ''}>Week ${n.n}${n.date ? ' · ' + esc(n.date.replace(/^\w+\s/, '')) : ''}${w ? ' · ' + esc(w) : ''}</option>` };
    })
    // weeks that were played but aren't in yet (or are being corrected) stay in the list, greyed out (P0, 16 Dec 2026)
    .concat(
      (L.schedule || [])
        .filter(x => x.st === 'updating' || (x.st === 'awaiting' && x.n < Math.max(0, ...L.nights.map(n => n.n))))
        .map(x => ({ n: x.n, h: `<option value="" disabled>Week ${x.n} · ${x.st === 'updating' ? 'results being updated' : 'awaiting results'}</option>` }))
    )
    .sort((a, b) => b.n - a.n)
    .map(x => x.h)
    .join('');
  return `<div class="wkp-all"><label><select data-night-sel aria-label="Pick a week">${opt}</select></label></div>`;
}
function rulesGraphic() {
  const pt = (L.points || []).map((v, i) => (v == null || v === '' ? [5, 3, 2, 1, 1, 1][i] : +v)),
    g = i => pt[i] ?? [5, 3, 2, 1, 1, 1][i];
  const t = (n, l, s, cls) => `<div class="rg-t ${cls || ''}"><b>${n}</b><span>${l}</span><small>${s}</small></div>`;
  return `<div class="rg" aria-label="How points work">${t(g(0), '1st', 'Weekly winner', 'rg-1')}${t(g(1), '2nd', 'So close')}${t(g(2), '3rd', 'On the podium')}${t(g(3), 'Everyone else', 'Throw a dart, get a point')}<i class="rg-plus" aria-hidden="true">+</i>${t('+' + g(4), 'Top visit', 'Best 3 darts of the week', 'rg-b')}${t('+' + g(5), 'Flair', 'Majority vote, rare', 'rg-b')}</div>`;
}
document.addEventListener('change', e => {
  if (e.target.matches && e.target.matches('[data-night-sel]')) {
    S.night = +e.target.value;
    render();
  }
});

/* Rules: how ties and the Power table work, and what Season 1 counted (owner, 7 Dec). Written from the code, so it stays true. */
function rulesSettled() {
  const it = [
    [
      'Level on points',
      'Level for any place: most weeks won goes higher, then fewer weeks played, then the higher power rating that week. Level at the top after the last week: nobody is champion until a play-off (bull-off or highest score) is played. The winner keeps the same points.'
    ],
    [
      'Power table',
      'To be ranked you need to have played 5 of the last 10 weeks (counting back into last season if needed), so the ranking stays up between seasons. Card backs rank everyone who has ever played (all-time), so the two numbers can differ.'
    ],
    [
      'GGPWDC (Season 1)',
      'The first season counted points only. No visits, checkouts or averages were recorded, so the trophies that need them count from Season 2.'
    ]
  ];
  return `<section class="rl-set">${it.map(([h, t]) => `<div><b>${esc(h)}</b><p>${esc(t)}</p></div>`).join('')}</section>`;
}
