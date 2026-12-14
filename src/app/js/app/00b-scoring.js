// All comparisons use ratings at the start of the week, so row order never affects a result.
function advanceRatings(ratings, rows) {
  const initial = rows.map(r => ratings[r.p] ?? 1000);
  const k = 48 / Math.max(1, rows.length - 1);
  rows.forEach((a, i) => {
    let change = 0;
    rows.forEach((b, j) => {
      if (i === j) return;
      const expected = 1 / (1 + 10 ** ((initial[j] - initial[i]) / 400));
      const score = a.f === b.f ? 0.5 : a.f < b.f ? 1 : 0;
      change += k * (score - expected);
    });
    ratings[a.p] = initial[i] + change;
  });
}
function weeklyMaximum(points) {
  return (points[0] ?? 5) + (points[4] ?? 1) + (points[5] ?? 1);
}

// Rank by completed games only. A play-off breaks a tie without adding a game win.
function scoreFriday(entry, points = []) {
  const scoring = [5, 3, 2, 1, 1, 1].map((value, i) => points[i] ?? value);
  const wins = [entry.mainW, entry.sideW, ...entry.extra.map(g => g.w)].filter(Boolean);
  const rows = entry.played.map(player => ({
    player, games: wins.filter(p => p === player).length
  })).sort((a,b) => b.games - a.games);
  const podium = ['1st','2nd','3rd'];
  for (let i=0; i<Math.min(3,rows.length); i++) {
    const tied = rows.slice(i).filter(row => row.games === rows[i].games);
    if (tied.length < 2) continue;
    const playoff = entry.tbs.find(t => t.place === podium[i] && tied.some(row => row.player === t.w)
      && tied.some(row => row.player !== t.w && t.l?.includes(row.player)));
    if (!playoff) return {message: 'Play-off for ' + podium[i] + ' · ' + tied.map(row=>row.player).join(', ')};
    rows.splice(i,0,rows.splice(rows.findIndex(row=>row.player===playoff.w),1)[0]);
  }
  return {rows: rows.map((r,i) => ({
    ...r, finish: Math.min(4,i+1),
    total: scoring[Math.min(i,3)] + (entry.tsBy.includes(r.player) ? scoring[4] : 0)
      + (r.player === entry.fl ? scoring[5] : 0)
  }))};
}
