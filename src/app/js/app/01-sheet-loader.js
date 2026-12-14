/* a date cell can come through as a raw serial (46395) or ISO; always show it as 'Fri 8 Jan 2027' */
function sheetDate(v) {
  v = String(v == null ? '' : v).trim();
  if (!v) return '';
  let d = null;
  if (/^\d{5}(\.\d+)?$/.test(v)) d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 864e5);
  else if (/^\d{4}-\d{2}-\d{2}/.test(v)) d = new Date(v.slice(0, 10) + 'T00:00:00Z');
  else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(v)) {
    const [a, b, c] = v.split('/').map(Number);
    d = new Date(Date.UTC(c, b - 1, a));
  }
  if (!d || isNaN(d)) return v;
  return (
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()] +
    ' ' +
    d.getUTCDate() +
    ' ' +
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] +
    ' ' +
    d.getUTCFullYear()
  );
}
async function loadSheet(S) {
  const pub = (S.pub || '').split('?')[0];
  const urls = gid =>
    [
      pub && `${pub}?gid=${gid}&single=true&output=csv`,
      `https://docs.google.com/spreadsheets/d/${S.id}/export?format=csv&gid=${gid}`,
      `https://docs.google.com/spreadsheets/d/${S.id}/gviz/tq?tqx=out:csv&gid=${gid}`
    ].filter(Boolean);
  const get = async (gid, optional) => {
    for (const u of urls(gid)) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), optional ? 1800 : 4700);
      try {
        const r = await fetch(u, { cache: 'no-store', signal: ctl.signal });
        if (!r.ok) continue;
        const tx = await r.text();
        if (/^\s*</.test(tx)) continue;
        return parseCSV(tx);
      } catch (e) {} finally { clearTimeout(timer); }
    }
    if (optional) return [];
    throw new Error('Sheet ' + gid);
  };
  // All league data, including corrections to previous seasons, comes from the same document.
  const [seasR, players, weeksR, gamesR, results, rulesR, matchesR] = await Promise.all([
    get(S.tabs.seasons), get(S.tabs.players), get(S.tabs.weeks),
    get(S.tabs.games), get(S.tabs.results), get(S.tabs.rules),
    S.tabs.matches ? get(S.tabs.matches, true) : []
  ]);
  const sn = r => num(r.Season),
    wkn = r => num(r.Week),
    jn = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1]);
  const nicks = {},
    imgKeys = {};
  /* the player's own profile bits from the Players tab (owner, 10 Dec): Darts, Dart weight, Favourite double */
  const kit = {};
  players.forEach(p => {
    if (!p.Player) return;
    const d = String(p.Darts || '')
        .trim()
        .slice(0, 32),
      w = String(p['Dart weight'] || '')
        .replace(/[^\d.]/g, '')
        .slice(0, 5),
      f = String(p['Favourite double'] || '')
        .trim()
        .slice(0, 4);
    if (d || w || f) kit[p.Player] = { darts: d, weight: w, dbl: f };
  });
  players.forEach(p => {
    if (!p.Player) return;
    if (p.Nickname) nicks[p.Player] = p.Nickname;
    if (p['Image key']) imgKeys[p.Player] = p['Image key'].toLowerCase();
  });
  const seasons = seasR
    .filter(r => sn(r) !== null && (r.Name || '').trim())
    .map(r => ({
      no: sn(r),
      name: r.Name.trim(),
      year: num(r.Year),
      acc: /^#[0-9a-f]{6}$/i.test(r.Colour || '') ? r.Colour : null,
      start: sheetDate(r['First Friday']),
      finale: sheetDate(r['Finale date']),
      total: num(r['Total weeks']),
      logo: r['Logo file']
        ? /^https?:/.test(r['Logo file'])
          ? r['Logo file']
          : 'https://eddiecreates.github.io/bdc-assets/seasons/' + r['Logo file'].trim()
        : false,
      side: (r['Side games'] || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      champion: (r.Champion || '').trim(),
      line: (r['Champion line'] || '').trim(),
      capsule: String(r['Champion card'] || '')
        .split('|')
        .map(x => x.match(/^\s*(nick|style|photo)\s*:\s*(.*?)\s*$/i))
        .filter(Boolean)
        .reduce((o, m) => ((o[m[1].toLowerCase()] = m[2]), o), {}),
      review: (r['Season review'] || '').trim(),
      moment: (r['Signature moment'] || '').trim(),
      verdicts: String(r['Player verdicts'] || '')
        .split(/\n+/)
        .map(x => x.match(/^\s*([^:]{1,30}):\s*(.+)$/))
        .filter(Boolean)
        .reduce((o, m) => ((o[m[1].trim()] = m[2].trim()), o), {}),
      points: [
        num(r['Points 1st']),
        num(r['Points 2nd']),
        num(r['Points 3rd']),
        num(r['Points others']),
        num(r['Bonus top score']),
        num(r['Bonus flair'])
      ]
    }))
    .sort((a, b) => a.no - b.no);
  if (!seasons.length) throw new Error('No seasons');
  const nightsOf = s =>
    weeksR
      .filter(r => sn(r) === s.no && wkn(r) !== null)
      .sort((a, b) => wkn(a) - wkn(b))
      .map(n => {
        const w = wkn(n),
          rs = results.filter(r => sn(r) === s.no && wkn(r) === w && r.Player && num(r.Finish) > 0 && num(r['Total pts']) !== null);
        const by = [n['Top score by'], n['Top score by (2)']].filter(Boolean);
        return {
          n: w,
          date: sheetDate(n.Date),
          game: num(n['Main game']) || n['Main game'],
          side: n['Side game'],
          head: n.Headline || `Week ${w}`,
          report: n.Report,
          moment: n['Best moment'],
          tv: num(n['Top score']),
          by,
          top: num(n['Top score']) !== null ? { v: num(n['Top score']), p: by.join(' & ') } : null,
          hiAvg: num(n['Highest average']) !== null ? { v: num(n['Highest average']), p: n['Highest average by'] } : null,
          flair: n['Flair player'] || null,
          flairWhy: n['Flair reason'] || '',
          games: gamesR
            .filter(g => sn(g) === s.no && wkn(g) === w && g.Type)
            .map(g => ({ t: g.Type, g: g.Game, w: g.Winner, p2: g['2nd'], p3: g['3rd'], tb: g['Tiebreak for'] })),
          r: rs
            .map(r => ({
              p: r.Player,
              f: num(r.Finish),
              // the week's top scorer gets the point even where the row doesn't say so (Season 1 only recorded it on the Weeks tab)
              tv: num(r['Top score pt']) ?? (by.some(x => x.trim() === r.Player) && num(n['Top score']) !== null ? 1 : 0),
              fp: num(r['Flair pt']) || 0,
              tot: num(r['Total pts']) || 0,
              gw: num(r['Game wins']) || 0,
              v: Math.max(num(r['Best visit']) || 0, by.some(x => x.trim() === r.Player) ? num(n['Top score']) || 0 : 0),
              t180: num(r['180s']) || 0,
              b26: num(r['26s']) || 0,
              ton: num(r['100+ visits']) || 0,
              co: num(r.Checkout) || 0,
              avg: num(r.Average),
              bull: /^y/i.test(r['Bullseye finish'] || ''),
              vd: r.Verdict || ''
            }))
            .sort((a, b) => a.f - b.f)
        };
      })
      .filter(n => n.r.some(r => r.f === 1));
  seasons.forEach(s => {
    s.nights = nightsOf(s);
    s.nights.forEach(n => {
      if (!n.head || n.head === `Week ${n.n}`) {
        const w = n.r.filter(r => r.f === 1).map(r => r.p);
        n.head = w.length ? (w.length > 1 ? `${jn(w)} share week ${n.n}` : `${w[0]} wins week ${n.n}`) : `Week ${n.n}`;
      }
    });
    {
      const by = new Map();
      s.nights.forEach(n => {
        const o = by.get(n.n);
        if (!o || (!o.report && n.report) || (!o.date && n.date && !o.report)) by.set(n.n, n);
      });
      s.nights = [...by.values()].sort((a, b) => a.n - b.n);
    } // a week entered twice counts once
    s.done = !!(s.total && s.nights.length && Math.max(...s.nights.map(n => n.n)) >= s.total);
  });
  // Retain unrounded ratings at each season boundary for archive and Worlds tie breaks.
  const ratings = {}, atEnd = new Map();
  for (const season of seasons) {
    for (const week of season.nights) advanceRatings(ratings, week.r);
    atEnd.set(season.nights, { ...ratings });
  }
  const tableOf = ns => {
    const power = atEnd.get(ns) || {};

    const T = {};
    ns.forEach(n =>
      n.r.forEach(r => {
        const x = T[r.p] || (T[r.p] = { name: r.p, pts: 0, played: 0, wins: 0, best: 0 });
        x.pts += r.tot;
        x.played++;
        if (r.f === 1) x.wins++;
        x.best = Math.max(x.best, r.tot);
      })
    );
    const t = Object.values(T).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.played - b.played || (power[b.name] ?? 1000) - (power[a.name] ?? 1000));
    t.forEach(x => (x.ppn = Math.round((x.pts / x.played) * 100) / 100));
    return t;
  };
  /* current season = the first one not finished yet (the next season takes over as soon as the last one ends) */
  let cur = seasons.find(s => !s.done) || seasons[seasons.length - 1];
  /* ...but a season that has just finished stays on (its colours, table, Deck, Results) until the 1st of the month the next
     season starts, or until the next season's first results go in, whichever comes first (owner, 7 Dec 2026) */
  {
    const prev = seasons.filter(s => s.no < cur.no && s.done).pop(),
      now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date();
    const st = new Date(String(cur.start || '').replace(/^[A-Za-z]{3,}\s+/, '')),
      flip = isNaN(st) ? null : new Date(st.getFullYear(), st.getMonth(), 1);
    if (prev && !cur.nights.length && flip && now < flip) cur = prev;
  }
  const champOf = s => {
    if (s.champion) return s.champion;
    if (!s.done) return null;
    const t = tableOf(s.nights);
    return t[0] ? t[0].name : null;
  };
  /* the title is sealed before the end once nobody can catch the leader: their lead is more than the most anyone can gain
     on them in the weeks left (1st place plus both bonus points, every week) */
  const sealedOf = s => {
    if (s.done || !s.total || !s.nights.length) return null;
    const t = tableOf(s.nights),
      P = s.points || [],
      most = weeklyMaximum(P);
    return t[1] && t[0].pts - t[1].pts > (s.total - s.nights.at(-1).n) * most ? t[0].name : null;
  };
  const lineOf = (s, c) => {
    if (s.line) return s.line;
    const t = tableOf(s.nights),
      a = t.find(x => x.name === c),
      b = t.find(x => x.name !== c);
    if (!a || !b) return '';
    const m = a.pts - b.pts;
    return m > 0 ? `Won it by ${m} point${m === 1 ? '' : 's'} from ${b.name}.` : `Level on points with ${b.name}, settled on the tiebreak.`;
  };
  const archive = [],
    titles = {},
    history = {};
  seasons
    .filter(s => s.no < cur.no || (s !== cur && s.done))
    .forEach(s => {
      const ns = s.nights,
        t = tableOf(ns);
      if (!ns.length) return;
      let bw = null;
      ns.forEach(n =>
        n.r.forEach(r => {
          if (!bw || r.tot > bw.tot) bw = { tot: r.tot, p: r.p, n: n.n };
        })
      );
      const reg = t.filter(x => x.played >= 10),
        bp = reg.slice().sort((a, b) => b.ppn - a.ppn)[0],
        mw = Math.max(...t.map(x => x.wins));
      let sk = { c: 0 };
      t.forEach(x => {
        let c = 0;
        ns.forEach(n => {
          const r = n.r.find(r => r.p === x.name);
          if (!r) return;
          c = r.f === 1 ? c + 1 : 0;
          if (c > sk.c) sk = { c, p: x.name, end: n.n };
        });
      });
      const t180 = ns.flatMap(n => n.r.flatMap(r => Array.from({ length: r.t180 || 0 }, () => `${r.p} · Week ${n.n}`))); // every 180 counts, two in a week = two
      const records = [['Best single week', bw.tot, `${bw.p} · Week ${bw.n}`]].concat(
        bp ? [['Best points per week', bp.ppn, `${bp.name} · 10+ played`]] : [],
        [['Most weeks won', mw, jn(t.filter(x => x.wins === mw).map(x => x.name))]],
        sk.c ? [['Longest win streak', sk.c, `${sk.p} · weeks ${sk.end - sk.c + 1}–${sk.end}`]] : [],
        t180.length ? [['180 club', t180.length, t180.join(', ')]] : []
      );
      history[s.name] = {
        season: s.name,
        seasonNo: s.no,
        year: s.year,
        status: s.done ? '' : 'in progress',
        acc: s.acc || '#D9B64E',
        collection: {},
        weeks: ns.map(n => ({ n: n.n, head: n.head, w: n.r.filter(r => r.f === 1).map(r => r.p) })),
        table: t,
        records,
        nights: ns.map(n => ({ n: n.n, head: n.head, report: n.report, date: n.date, flair: n.flair, games: n.games, r: n.r }))
      };
      const c = champOf(s);
      if (!c) return;
      const me = t.find(x => x.name === c) || {};
      (titles[c] = titles[c] || []).push(s.name);
      archive.push({
        season: s.name,
        year: s.year,
        champion: c,
        pts: me.pts,
        logo: s.logo || '',
        nick: (s.capsule || {}).nick || nicks[c],
        capsule: Object.keys(s.capsule || {}).length
          ? { style: s.capsule.style || '', photo: s.capsule.photo || '', stars: titles[c].length }
          : null,
        stats: [
          ['Total points', me.pts ?? '—'],
          ['Weeks won', me.wins ?? '—'],
          ['Weeks played', me.played ?? '—'],
          ['Best week', me.best != null ? me.best + (me.best === 1 ? ' pt' : ' pts') : '—'],
          ['Points per week', me.ppn ?? '—']
        ],
        line: lineOf(s, c),
        review: s.review || '',
        moment: s.moment || '',
        verdicts: s.verdicts || {}
      });
    });
  /* card customisation: unlocks come from trophies (worked out on the page); players choose their style in the Players tab */
  const looks = {};
  players.forEach(p => {
    if (p.Player) looks[p.Player] = { bg: (p.Background || '').trim(), fin: (p.Finish || '').trim(), gl: (p.Glow || '').trim(), bdg: (p.Badges || '').trim() };
  });
  const cz = { looks, seasons: seasons.filter(s => s.nights.length).map(s => ({ no: s.no, name: s.name, acc: s.acc })) };
  const all = cur.nights.flatMap(n => n.r),
    full = all.some(
      r => r.avg !== null
    ); /* a season has stats if any week does: weeks without a board photo keep avg null and are left out of averages */
  const flairCounts = {};
  cur.nights.forEach(n => {
    if (n.flair) flairCounts[n.flair] = (flairCounts[n.flair] || 0) + 1;
  });
  const fin = cur.finale.replace(/^[A-Za-z]{3,}\s+/, '').replace(/\s+\d{4}$/, '');
  const playersNow = players.filter(p => p.Player && p.Status !== 'Left').map(p => p.Player);
  return {
    season: cur.name,
    seasonNo: cur.no,
    year: cur.year,
    acc: cur.acc,
    logo: cur.logo,
    total: cur.total,
    start: cur.start,
    next: (n => (n ? { name: n.name, no: n.no, start: n.start, acc: n.acc, side: n.side, points: n.points } : null))(seasons.find(s => s.no > cur.no)),
    finale: cur.finale,
    finaleLabel: fin ? 'Last week ' + fin : '',
    sideGames: cur.side,
    nicks,
    kit,
    imgKeys,
    later: seasons
      .filter(s => s.no > cur.no)
      .slice(1)
      .map(s => ({ name: s.name, no: s.no, start: s.start, acc: s.acc })),
    matches: matchesR
      .filter(r => (r['Player 1'] || '').trim() && (r['Player 2'] || '').trim())
      .map(r => ({
        stage: (r.Stage || '').trim(),
        group: (r.Group || '').trim().toUpperCase(),
        a: r['Player 1'].trim(),
        b: r['Player 2'].trim(),
        la: num(r['Legs 1']),
        lb: num(r['Legs 2']),
        date: r.Date || ''
      })),
    players: playersNow,
    nights: cur.nights,
    full,
    flairCounts,
    archive,
    titles,
    champion: champOf(cur) || sealedOf(cur),
    sealed: sealedOf(cur),
    history,
    points: cur.points,
    moment: cur.moment || '',
    cz,
    rules: rulesR.filter(r => (r.Section || '').trim() && (r.Text || '').trim()).map(r => [r.Section.trim(), r.Text.trim()])
  };
}

function waiting(d) {
  document.body.classList.remove('boot');
  const app = document.getElementById('app'),
    esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  if (d && d.acc) document.documentElement.style.setProperty('--acc', d.acc);
  const sb = document.getElementById('ssub');
  if (sb && d) sb.textContent = d.season + (d.start ? ' · starts ' + d.start : '');
  ['nav', 'menu'].forEach(id => {
    const x = document.getElementById(id);
    if (x) x.style.display = 'none';
  });
  const fl = document.getElementById('ftl');
  if (fl && d) fl.textContent = d.season + ' · Updated every Friday';
  app.innerHTML = d
    ? `<section style="text-align:center;padding:80px 0;display:flex;flex-direction:column;align-items:center;gap:18px"><div style="font-size:12px;letter-spacing:.14em;font-weight:700;color:var(--acc);text-transform:uppercase">${esc(d.season)}</div><h1 class="hero-t" style="text-align:center">Season starts<br><span class="wk">${esc(d.start || 'soon')}</span></h1><p style="color:var(--soft);max-width:520px;margin:0">${d.total ? esc(d.total) + ' Fridays. ' : ''}First results land here after week 1.</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:640px">${(d.players || []).map(p => `<span class="chip">${esc(p)}</span>`).join('')}</div></section>`
    : `<section style="text-align:center;padding:80px 0"><h1>Couldn't load the results</h1><p style="color:var(--soft)">Check your connection and refresh.</p></section>`;
}
function bdcAcc(c, save) {
  const h = c.replace('#', ''),
    r = parseInt(h.slice(0, 2), 16) / 255,
    g = parseInt(h.slice(2, 4), 16) / 255,
    b = parseInt(h.slice(4, 6), 16) / 255,
    lin = v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
    lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  document.documentElement.style.setProperty('--acc', c);
  document.documentElement.style.setProperty('--acc-ink', lum > 0.3 ? '#06140E' : '#ffffff');
  document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x.dataset.acc.toLowerCase() === c.toLowerCase()));
  if (save)
    try {
      localStorage.setItem('bdc_demo_acc', c);
    } catch (e) {}
}
