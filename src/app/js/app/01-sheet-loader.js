/* ---------- master sheet loader: every season in one spreadsheet ---------- */
const S1LIVE = { id: '1KCquKO9-8gVq9okGHgiHhPKBJf-4FdLUpSs3v9nTYPc', gid: 661126630, no: 1, names: { Will: 'Willy', Ange: 'Anj' } };
function csvRows(text) {
  const rows = [];
  let row = [],
    cell = '',
    q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
/* Season 1's old sheet: used only to top up weeks the master sheet hasn't got yet */
async function s1Grid() {
  const base = `https://docs.google.com/spreadsheets/d/${S1LIVE.id}`;
  for (const u of [
    `${base}/gviz/tq?tqx=out:csv&gid=${S1LIVE.gid}&range=B6:BB20&headers=1`,
    `${base}/export?format=csv&gid=${S1LIVE.gid}`
  ]) {
    try {
      const ctl = new AbortController(),
        t = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch(u, { cache: 'no-store', signal: ctl.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const tx = await r.text();
      if (/^\s*</.test(tx)) continue;
      const rows = csvRows(tx),
        hi = rows.findIndex(r => r.some(c => c.trim() === 'Player'));
      if (hi < 0) continue;
      const head = rows[hi],
        pc = head.findIndex(c => c.trim() === 'Player'),
        wk = [];
      head.forEach((c, i) => {
        const m = /^W(\d+)$/.exec(c.trim());
        if (m) wk.push([i, +m[1]]);
      });
      const pl = [];
      for (let i = hi + 1; i < rows.length; i++) {
        const n = (rows[i][pc] || '').trim();
        if (!n || /^\d+$/.test(n) || /^(week|cumulative|total)/i.test(n)) break;
        pl.push({ p: S1LIVE.names[n] || n, v: rows[i] });
      }
      const out = [];
      wk.forEach(([ci, w]) => {
        const r = pl
          .map(x => ({ p: x.p, tot: Number(String(x.v[ci] || '').replace(/,/g, '')) || 0 }))
          .filter(x => x.tot > 0)
          .sort((a, b) => b.tot - a.tot);
        if (!r.length) return;
        r.forEach((x, i) => (x.f = i && x.tot === r[i - 1].tot ? r[i - 1].f : i + 1));
        out.push({ n: w, r });
      });
      return out;
    } catch (e) {}
  }
  return null;
}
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
      try {
        const r = await fetch(u, { cache: 'no-store' });
        if (!r.ok) continue;
        const tx = await r.text();
        if (/^\s*</.test(tx)) continue;
        return parseCSV(tx);
      } catch (e) {}
    }
    if (optional) return [];
    throw new Error('Sheet ' + gid);
  };
  /* finished seasons are frozen in bdc-assets (seasons/frozen.json): they load from there and never change */
  const frozenP = (async () => {
    try {
      if (typeof IMG_BASE === 'undefined') return null;
      const ctl = new AbortController(),
        t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(IMG_BASE + 'seasons/frozen.json', { signal: ctl.signal });
      clearTimeout(t);
      return r.ok ? (await r.json()).seasons || null : null;
    } catch (e) {
      return null;
    }
  })();
  let [seasR, players, weeksR, gamesR, results, rulesR, grid, frozen] = await Promise.all([
    get(S.tabs.seasons),
    get(S.tabs.players),
    get(S.tabs.weeks),
    get(S.tabs.games, true),
    get(S.tabs.results),
    get(S.tabs.rules, true),
    s1Grid().catch(() => null),
    frozenP
  ]);
  const matchesR = S.tabs.matches ? await get(S.tabs.matches, true) : []; // World Championship results (owner, 10 Dec)
  if (frozen)
    Object.keys(frozen).forEach(k => {
      const no = +k,
        f = frozen[k],
        keep = rows => rows.filter(r => num(r.Season) !== no);
      if (f.season) seasR = keep(seasR).concat([f.season]);
      if (f.weeks) weeksR = keep(weeksR).concat(f.weeks);
      if (f.games) gamesR = keep(gamesR).concat(f.games);
      if (f.results) results = keep(results).concat(f.results);
    });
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
  /* Results are checked before they count (P0, 16 Dec 2026). A week only scores when every row has a Finish and Total pts,
     no player appears twice with different numbers (an exact repeat counts once), and, where the Weeks tab's Players
     column says how many played, that many players are there. Anything else is "results being updated": the week is
     left out of the table (the last good standings stay) and never guessed at. A blank Players cell = as before. */
  const KEYF = ['Finish', 'Place pts', 'Top score pt', 'Flair pt', 'Total pts', 'Game wins', 'Tiebreaks won', 'Best visit', '180s', '100+ visits', 'Checkout', 'Average', 'Bullseye finish', '26s', 'Verdict'];
  const weekRows = (no, w) => {
    const by = new Map(),
      clash = new Set();
    results
      .filter(r => sn(r) === no && wkn(r) === w && String(r.Player || '').trim())
      .forEach(r => {
        const p = String(r.Player).trim(),
          sig = KEYF.map(k => String(r[k] == null ? '' : r[k]).trim()).join('|'),
          o = by.get(p);
        if (!o) by.set(p, { r: Object.assign({}, r, { Player: p }), sig });
        else if (o.sig !== sig) clash.add(p);
      });
    const rows = [...by.values()].map(x => x.r),
      gaps = rows.filter(r => num(r.Finish) === null || num(r['Total pts']) === null).map(r => r.Player);
    return { rows, clash: [...clash], gaps };
  };
  const nightsOf = s =>
    weeksR
      .filter(r => sn(r) === s.no && wkn(r) !== null)
      .sort((a, b) => wkn(a) - wkn(b))
      .map(n => {
        const w = wkn(n),
          chk = weekRows(s.no, w),
          dec = num(n.Players);
        if (!chk.rows.length) return { n: w, r: [] };
        const why = chk.clash.length
          ? `${chk.clash.join(', ')} entered twice with different numbers`
          : chk.gaps.length
            ? `${chk.gaps.join(', ')} missing a finish or points`
            : dec !== null && dec !== chk.rows.length
              ? `${chk.rows.length} of ${dec} players in`
              : '';
        if (why) {
          (s.pending = s.pending || []).push({ n: w, why });
          return { n: w, r: [] };
        }
        const rs = chk.rows;
        const by = [n['Top score by'], n['Top score by (2)']].filter(Boolean);
        return {
          n: w,
          date: sheetDate(n.Date),
          game: num(n['Main game']) || n['Main game'],
          side: n['Side game'],
          head: n.Headline || `Week ${w}`,
          report: n.Report,
          bodge: n["Bodge's Verdict"] || n['Bodge’s Verdict'] || '',
          pose: n['Bodge Pose'] || '',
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
              tv: num(r['Top score pt']) || (by.some(x => x.trim() === r.Player) && num(n['Top score']) !== null ? 1 : 0),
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
              vd: r.Verdict || '',
              // optional board stats left blank (not zero): shown as a dash, never as a 0 (P0, 16 Dec 2026)
              nil: [['v', 'Best visit'], ['t180', '180s'], ['ton', '100+ visits'], ['co', 'Checkout'], ['b26', '26s']]
                .filter(([, k]) => String(r[k] == null ? '' : r[k]).trim() === '')
                .map(([x]) => x)
            }))
            .sort((a, b) => a.f - b.f)
        };
      })
      .filter(n => n.r.length);
  const bare = (w, r) => ({
    n: w,
    date: '',
    game: '',
    side: '',
    head: '',
    report: '',
    moment: '',
    tv: null,
    by: [],
    top: null,
    hiAvg: null,
    flair: null,
    flairWhy: '',
    games: [],
    r: r.map(x => ({ p: x.p, f: x.f, tv: 0, fp: 0, tot: x.tot, gw: 0, v: 0, t180: 0, ton: 0, co: 0, avg: null, bull: false, vd: '' }))
  });
  seasons.forEach(s => {
    s.pending = [];
    s.nights = nightsOf(s);
    // results with no Weeks row yet are being entered
    [...new Set(results.filter(r => sn(r) === s.no && wkn(r) !== null && String(r.Player || '').trim()).map(wkn))]
      .filter(w => !weeksR.some(r => sn(r) === s.no && wkn(r) === w) && !s.pending.some(x => x.n === w))
      .forEach(w => s.pending.push({ n: w, why: 'no Weeks row yet' }));
    if (s.no === S1LIVE.no && grid && grid.length && !(frozen && frozen[s.no])) {
      const have = new Set(s.nights.map(n => n.n).concat(s.pending.map(x => x.n)));
      grid.filter(g => !have.has(g.n)).forEach(g => s.nights.push(bare(g.n, g.r)));
      s.nights.sort((a, b) => a.n - b.n);
    }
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
    {
      // weeks with no date (most of Season 1) count back a Friday per week from the nearest later dated week (owner, 13 Dec 2026)
      const parse = v => {
        const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(v || '');
        const mo = m ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 : -1;
        return mo < 0 ? null : Date.UTC(+m[3], mo, +m[1]);
      };
      for (let i = s.nights.length - 1, ref = null; i >= 0; i--) {
        const n = s.nights[i], t = parse(n.date);
        if (t) ref = { t, n: n.n };
        else if (ref) n.date = sheetDate(new Date(ref.t - (ref.n - n.n) * 7 * 864e5).toISOString().slice(0, 10));
      }
    }
    s.pending = s.pending.filter(x => !s.nights.some(n => n.n === x.n)).sort((a, b) => a.n - b.n);
    /* the schedule: every week of the season, from Total weeks and the dates, classified before anything is scored */
    {
      const now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date(),
        day = v => {
          const m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(v || '');
          const mo = m ? 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 : -1;
          return mo < 0 ? null : Date.UTC(+m[3], mo, +m[1]);
        },
        st = day(s.start),
        fi = day(s.finale),
        topN = s.nights.length ? Math.max(...s.nights.map(n => n.n)) : 0;
      s.schedule = [];
      for (let w = 1; w <= (s.total || topN); w++) {
        const n = s.nights.find(x => x.n === w),
          t = (n && day(n.date)) || (st !== null ? st + (w - 1) * 7 * 864e5 : fi !== null && s.total ? fi - (s.total - w) * 7 * 864e5 : null),
          played = t !== null ? now.getTime() > t + 13 * 36e5 : w < topN;
        s.schedule.push({ n: w, date: t !== null ? sheetDate(new Date(t).toISOString().slice(0, 10)) : '', st: n ? 'done' : s.pending.some(x => x.n === w) ? 'updating' : played || w < topN ? 'awaiting' : 'future' });
      }
    }
    // a season is over only when every scheduled week has checked results (a date or a late week alone can't close it)
    s.done = !!(s.total && s.schedule.length === s.total && s.schedule.every(x => x.st === 'done'));
    s.left = s.total ? s.total - s.nights.length : 0;
  });
  const tableOf = ns => {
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
    const t = Object.values(T).sort((a, b) => b.pts - a.pts || b.wins - a.wins || a.played - b.played);
    t.forEach(x => (x.ppn = Math.round((x.pts / x.played) * 100) / 100));
    return t;
  };
  /* current season = the first one not finished yet (the next season takes over as soon as the last one ends) */
  // (a season with missing results stays on until they're in, unless a later season has already started)
  let cur = seasons.find(s => !s.done && !seasons.some(t => t.no > s.no && t.nights.length)) || seasons[seasons.length - 1];
  /* ...but a season that has just finished stays on (its colours, table, Deck, Results) until the 1st of the month the next
     season starts, or until the next season's first results go in, whichever comes first (owner, 7 Dec 2026) */
  {
    const prev = seasons.filter(s => s.no < cur.no && s.done).pop(),
      now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date();
    const st = new Date(String(cur.start || '').replace(/^[A-Za-z]{3,}\s+/, '')),
      flip = isNaN(st) ? null : new Date(st.getFullYear(), st.getMonth(), 1);
    if (prev && !cur.nights.length && flip && now < flip) cur = prev;
  }
  /* the title, decided once per season (BDC_RACE.decide): a sole leader at the end wins; leaders level on points need a
     play-off, recorded by hand in Seasons › Champion, which must name exactly one of them; anything else is flagged and
     no title is shown. Before the end the title is sealed only when the lead is more than anyone can still gain. */
  seasons.forEach(s => {
    s.title = BDC_RACE.decide({ done: s.done, t: tableOf(s.nights), k: s.left, M: BDC_RACE.most(s.points), field: s.champion, nicks });
  });
  const champOf = s => (s.title.status === 'won' ? s.title.champion : null);
  const sealedOf = s => (s.title.status === 'sealed' ? s.title.champion : null);
  const lineOf = (s, c) => {
    if (s.line) return s.line;
    const t = tableOf(s.nights),
      a = t.find(x => x.name === c),
      b = t.find(x => x.name !== c);
    if (!a || !b) return '';
    const m = a.pts - b.pts;
    const lv = t.filter(x => x.name !== c && x.pts === a.pts).map(x => x.name);
    return m > 0 ? `Won it by ${m} point${m === 1 ? '' : 's'} from ${b.name}.` : `Level on points with ${jn(lv)}, won the play-off.`;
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
        status: s.title.status === 'playoff' ? 'play-off to come' : s.title.status === 'error' ? 'title on hold' : s.done ? '' : 'in progress',
        title: s.title,
        schedule: s.schedule,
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
  if (!full)
    all.forEach(r => {
      if (r.avg === null) r.avg = 0;
    });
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
    next: (n => (n ? { name: n.name, no: n.no, start: n.start, acc: n.acc } : null))(seasons.find(s => s.no > cur.no)),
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
    title: cur.title,
    done: cur.done,
    left: cur.left,
    schedule: cur.schedule,
    pending: cur.pending,
    history,
    points: cur.points,
    moment: cur.moment || '',
    review: cur.review || '',
    verdicts: cur.verdicts || {},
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
    : `<section style="text-align:center;padding:80px 0"><h1>Couldn't load the results</h1><p style="color:var(--soft)">Check your connection and try again.</p><button type="button" class="btn" onclick="location.reload()">Try again</button></section>`;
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
function demoData() {
  if (!SNAPSHOT) return null;
  let m = 'mid';
  try {
    m = localStorage.getItem('darts_demo') || 'mid';
  } catch (e) {}
  const bar = document.createElement('div');
  bar.className = 'demo-bar';
  bar.innerHTML = `<span>Preview data</span><button data-demo="mid" class="${m === 'mid' ? 'on' : ''}">Mid-season</button><button data-demo="fin" class="${m === 'fin' ? 'on' : ''}">Season finished</button><button data-pack>Friday pack</button><span class="sws">${[
    ['#2FBF85', 'Green'],
    ['#4C7DFF', 'Blue'],
    ['#9B6BFF', 'Purple'],
    ['#FF6B3D', 'Orange'],
    ['#E8457A', 'Pink']
  ]
    .map(([c, n]) => `<button class="sw" data-acc="${c}" style="--c:${c}" title="${n}" aria-label="Try ${n}"></button>`)
    .join('')}</span>`;
  bar.onclick = e => {
    const sw = e.target.closest('[data-acc]');
    if (sw) {
      bdcAcc(sw.dataset.acc, true);
      return;
    }
    if (e.target.closest('[data-pack]')) {
      if (m === 'fin') {
        try {
          localStorage.setItem('darts_demo', 'mid');
          sessionStorage.setItem('bdc_open_pack', '1');
        } catch (x) {}
        location.hash = 'home';
        location.reload();
        return;
      }
      if (window.__fp) window.__fp();
      return;
    }
    const b = e.target.closest('[data-demo]');
    if (!b) return;
    try {
      localStorage.setItem('darts_demo', b.dataset.demo);
    } catch (x) {}
    location.hash = 'home';
    location.reload();
  };
  document.body.appendChild(bar);
  return m === 'fin' ? Object.assign({}, SNAPSHOT, { nights: [], start: 'Fri 8 Jan 2027', total: 17 }) : SNAPSHOT;
}
