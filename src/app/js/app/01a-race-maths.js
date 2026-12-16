/* BDC_RACE: the league's race maths in one place (P0, 16 Dec 2026). Every claim the site makes about the title or a
   place (the finale bar, the ticker, your summary, the loader's sealed title and play-off) comes from here.
   One week left can move a player at most M = 1st place + top-score point + flair point closer to another, because the
   other may be absent and score 0. A gap bigger than k × M can't be closed; a gap of exactly k × M can only be drawn level.
   Level on points: the title goes to a play-off (bull-off or highest score, recorded by hand in Seasons › Champion);
   every other place keeps the usual tie-break (wins, fewer weeks played, then power). */
const BDC_RACE = (() => {
  const most = P => {
    const v = (i, d) => (P && P[i] != null && !isNaN(P[i]) ? +P[i] : d);
    return v(0, 5) + v(4, 1) + v(5, 1);
  };
  /* can the lower player b still reach the higher player a in k weeks? 'pass' | 'tie' | 'no' */
  const reach = (a, b, k, M) => {
    const room = k * M,
      g = a - b;
    return g < room ? 'pass' : g === room ? 'tie' : 'no';
  };
  /* best and worst place each player can still finish, from the points table t (any order) */
  const ranges = (t, k, M) =>
    t.map(x => {
      const above = t.filter(y => y !== x && y.pts > x.pts + k * M).length,
        tieTop = t.some(y => y !== x && y.pts === x.pts + k * M),
        below = t.filter(y => y !== x && y.pts + k * M >= x.pts).length;
      return { name: x.name, pts: x.pts, best: above + 1, tieOnly: tieTop, worst: below + 1 };
    });
  /* the leader can't be caught: their lead over everyone else is more than k × M */
  const sealed = (t, k, M) => {
    const s = t.slice().sort((a, b) => b.pts - a.pts);
    return s.length > 1 && k > 0 && s[0].pts - s[1].pts > k * M ? s[0].name : null;
  };
  /* who can still finish in each of the top `upto` places. A place is settled when only one player can end in it. */
  const places = (t, k, M, upto = 3) => {
    const R = ranges(t, k, M),
      out = [];
    for (let p = 1; p <= Math.min(upto, t.length); p++) {
      const who = R.filter(r => r.best <= p && r.worst >= p).sort((a, b) => b.pts - a.pts);
      out.push({ pos: p, who, settled: who.length === 1 ? who[0].name : null });
    }
    return out;
  };
  /* The title decision, once per season.
     done: every scheduled week has validated results. t: points table. field: the Seasons › Champion cell.
     -> { status: 'open' | 'sealed' | 'won' | 'playoff' | 'error', champion, leaders, note } */
  const norm = s =>
    String(s || '')
      .trim()
      .toLowerCase();
  const decide = ({ done, t, k, M, field, nicks }) => {
    const s = (t || []).slice().sort((a, b) => b.pts - a.pts);
    if (!s.length) return { status: 'open', champion: null, leaders: [], note: '' };
    const top = s[0].pts,
      leaders = s.filter(x => x.pts === top).map(x => x.name);
    if (!done) {
      const c = sealed(s, k, M);
      return c ? { status: 'sealed', champion: c, leaders: [c], note: '' } : { status: 'open', champion: null, leaders, note: '' };
    }
    const f = norm(field);
    // the Champion cell names a player (or their nickname); it must match exactly one of the tied leaders
    const hit = f ? leaders.filter(n => norm(n) === f || norm((nicks || {})[n]) === f) : [];
    if (leaders.length === 1) {
      if (!f || hit.length === 1) return { status: 'won', champion: leaders[0], leaders, note: '' };
      return { status: 'error', champion: null, leaders, note: `The Champion cell says "${String(field).trim()}", but ${leaders[0]} finished top.` };
    }
    if (!f) return { status: 'playoff', champion: null, leaders, note: '' };
    if (hit.length === 1) return { status: 'won', champion: hit[0], leaders, note: 'playoff' };
    return { status: 'error', champion: null, leaders, note: `The Champion cell says "${String(field).trim()}", which isn't one of the tied leaders.` };
  };
  const pw = n => n + (n === 1 ? ' point' : ' points'),
    weeksW = k => (k === 1 ? 'one week' : k + ' weeks'),
    jn = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  /* plain-words summary of what's at stake, from the same maths: { lead, places: [strings] } */
  const stakes = (t, k, P, title) => {
    const M = most(P),
      s = (t || []).slice().sort((a, b) => b.pts - a.pts);
    if (s.length < 2 || k < 1) return { lead: '', places: [] };
    const [a, b] = s,
      g = a.pts - b.pts;
    let lead = '';
    if (title && title.status === 'sealed') lead = `${a.name} is champion, ${pw(g)} clear with ${weeksW(k)} left.`;
    else if (g === 0) {
      const lv = s.filter(x => x.pts === a.pts).map(x => x.name);
      lead = `${jn(lv)} ${lv.length > 2 ? 'are all' : 'are'} level on ${a.pts} at the top with ${weeksW(k)} to go. Level at the end means a play-off.`;
    } else {
      const r = reach(a.pts, b.pts, k, M);
      lead =
        r === 'tie'
          ? `${b.name} can only draw level with ${a.name} (${pw(g)} behind, ${weeksW(k)} left). Level means a play-off for the title.`
          : k <= 4
            ? `${b.name} needs to outscore ${a.name} by ${g + 1} over ${k === 1 ? 'the last week' : 'the last ' + k + ' weeks'} to win outright, or by ${g} to force a play-off.`
            : `${a.name} leads ${b.name} by ${pw(g)} with ${weeksW(k)} left.`;
    }
    const out = [];
    // places below the top are only worth a word in the run-in (three weeks or fewer); 2nd only once the title is sealed
    if (k > 3) return { lead, places: out };
    places(s, k, M, 3).forEach(pl => {
      if (pl.pos === 1 || (pl.pos === 2 && !(title && title.status === 'sealed'))) return;
      const ord = pl.pos === 2 ? '2nd' : '3rd';
      if (pl.settled) {
        // only worth saying when the place was the obvious next fight
        if (title && title.status === 'sealed') out.push(`${pl.settled} has ${ord} sewn up.`);
        return;
      }
      const w = pl.who;
      if (w.length < 2) return;
      const hi = w[0],
        rest = w.slice(1).map(x => {
          const d = hi.pts - x.pts;
          if (d === 0) return `${x.name} is level with ${hi.name}`;
          const r = reach(hi.pts, x.pts, k, M);
          return r === 'tie'
            ? `${x.name} (${x.pts}) can only draw level, by outscoring ${hi.name} by ${d}`
            : k <= 4
              ? `${x.name} (${x.pts}) must outscore ${hi.name} by ${d} to draw level or ${d + 1} to pass`
              : `${x.name} is ${pw(d)} behind`;
        });
      out.push(`${ord} is open. ${hi.name} has ${hi.pts}; ${rest.join('; ')}.`);
    });
    return { lead, places: out };
  };
  return { most, reach, ranges, sealed, places, decide, stakes };
})();
/* /BDC_RACE */
