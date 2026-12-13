/* ---------- state + pages ---------- */
const S = { av: 'champs', dv: 'cards', sort: 'rank', night: N - 1, all: false, focus: null, hw: null, a: null, b: null };
let seen = null;
try {
  const v = localStorage.getItem('ggpwdc_seen');
  seen = v === null ? null : +v;
  localStorage.setItem('ggpwdc_seen', String(N));
} catch (e) {}
const nameBtn = (p, extra = '') => `<button class="namebtn" data-open="${esc(p)}" style="${extra}">${esc(p)}</button>`;
const posCls = i => 'pos' + (i === 0 ? ' p1' : i < 3 ? ' p' + (i + 1) : '');
function seasonRecs0() {
  const all = [];
  L.nights.forEach(n => n.r.forEach(r => all.push(Object.assign({ n: n.n }, r))));
  const maxBy = k => all.slice().sort((a, b) => (b[k] || 0) - (a[k] || 0))[0],
    t180 = all.flatMap(r => Array.from({ length: r.t180 || 0 }, () => r));
  const mw = P.slice().sort((a, b) => ST[b].wins - ST[a].wins)[0],
    mwho = P.filter(p => ST[p].wins === ST[mw].wins).joinAnd();
  let recs;
  if (L.full) {
    const hv = maxBy('v'),
      hc = maxBy('co'),
      ha = maxBy('avg');
    recs = [
      ['Highest average', ha.avg, `${ha.p} · Week ${ha.n}`],
      hc && hc.co ? ['Highest checkout', hc.co, `${hc.p} · Week ${hc.n}`] : ['Highest score', hv.v, `${hv.p} · Week ${hv.n}`],
      ['180s', t180.length, t180.map(r => r.p).join(', ') || 'Nobody yet'],
      ['Most wins', ST[mw].wins, mwho],
      ['Best week average', ha.avg, `${ha.p} · Week ${ha.n}`]
    ];
    if (HAS_GAMES) {
      const sk = P.slice().sort((a, b) => sWins(b) - sWins(a))[0],
        cl = P.slice().sort((a, b) => tbWins(b) - tbWins(a))[0],
        skw = P.filter(p => sWins(p) === sWins(sk) && sWins(p) > 0),
        clw = P.filter(p => tbWins(p) === tbWins(cl) && tbWins(p) > 0);
      recs = recs.slice(0, 4).concat([
        ['Side game king', sWins(sk), skw.joinAnd() || 'Nobody yet'],
        ['Clutch (tiebreaks won)', tbWins(cl), clw.joinAnd() || 'Nobody yet']
      ]);
    }
  } else {
    const hn = maxBy('tot'),
      ma = P.slice().sort((a, b) => ST[b].played - ST[a].played)[0],
      bp = P.filter(p => ST[p].played >= 10).sort((a, b) => ST[b].ppn - ST[a].ppn)[0],
      big = L.nights.map(n => ({ n: n.n, t: n.r.reduce((a, r) => a + r.tot, 0), c: n.r.length })).sort((a, b) => b.t - a.t)[0];
    const h = Math.floor(N / 2),
      ppnOf = (p, a, b) => {
        const x = L.nights.slice(a, b).flatMap(n => n.r.filter(r => r.p === p).map(r => r.tot));
        return x.length >= 4 ? x.reduce((s, v) => s + v, 0) / x.length : null;
      };
    const imp = P.map(p => ({ p, a: ppnOf(p, 0, h), b: ppnOf(p, h, N) }))
      .filter(x => x.a !== null && x.b !== null)
      .map(x => Object.assign(x, { d: x.b - x.a }))
      .sort((a, b) => b.d - a.d)[0];
    const fc = L.flairCounts || {},
      fmax = Math.max(0, ...Object.values(fc)),
      fwho = Object.keys(fc).filter(p => fc[p] === fmax);
    const strk = P.map(p => {
        let s = 0,
          m = 0,
          end = 0;
        L.nights.forEach(n => {
          const r = n.r.find(r => r.p === p);
          if (r && r.f === 1) {
            s++;
            if (s > m) {
              m = s;
              end = n.n;
            }
          } else s = 0;
        });
        return { p, m, end };
      }).sort((a, b) => b.m - a.m),
      sm = strk[0].m,
      swho = strk.filter(x => x.m === sm);
    recs = [
      ['Best points per week', ST[bp].ppn, `${bp} · 10+ played`],
      ...(L.full
        ? [['180 club', t180.length, t180.map(r => `${r.p} · Week ${r.n}`).join(', ') || 'Nobody yet']]
        : [['Ever present', ST[ma].played, `${ma} · ${ST[ma].played} of ${N} weeks`]]),
      ['Most weeks won', ST[mw].wins, mwho],
      [
        'Biggest improvement',
        imp && imp.d > 0 ? '+' + imp.d.toFixed(2) : '—',
        imp && imp.d > 0 ? `${imp.p} · ${imp.a.toFixed(2)} → ${imp.b.toFixed(2)} pts a week` : 'Nobody yet'
      ],
      ...(L.full
        ? [['Total flairs', fmax, fmax ? fwho.joinAnd() : 'Nobody yet']]
        : [
            (() => {
              const pc = {};
              L.nights.forEach(n =>
                n.r.forEach(r => {
                  if (r.f <= 3) pc[r.p] = (pc[r.p] || 0) + 1;
                })
              );
              const mx = Math.max(0, ...Object.values(pc));
              return [
                'Most podiums',
                mx,
                Object.keys(pc)
                  .filter(q => pc[q] === mx)
                  .joinAnd()
              ];
            })()
          ]),
      [
        'Longest win streak',
        sm,
        swho.length === 1 ? `${swho[0].p} · weeks ${swho[0].end - sm + 1}–${swho[0].end}` : swho.map(x => x.p).joinAnd()
      ],
      (() => {
        const run = {},
          best = {};
        L.nights.forEach(n => {
          Object.keys(run).forEach(q => {
            if (!n.r.some(r => r.p === q)) run[q] = 0;
          });
          n.r.forEach(r => {
            run[r.p] = (run[r.p] || 0) + 1;
            if (!best[r.p] || run[r.p] > best[r.p].c) best[r.p] = { c: run[r.p], end: n.n };
          });
        });
        const top = Object.keys(best).sort((a, b) => best[b].c - best[a].c)[0];
        if (!top) return ['Iron man', '—', 'Nobody yet'];
        const c = best[top].c,
          who = Object.keys(best).filter(q => best[q].c === c);
        return [
          'Iron man',
          c,
          who.length === 1
            ? `${top} · weeks ${best[top].end - c + 1}–${best[top].end}${run[top] === c ? ', still going' : ''}`
            : `${who.joinAnd()} · ${c} weeks in a row`
        ];
      })()
    ];
  }
  return recs;
}
const SEEN_KEY = 'darts_seen';
const condOf = r => '';
function seenSnap() {
  const ranks = {},
    stk = {};
  P.forEach(p => {
    ranks[p] = ST[p].rank;
    stk[p] = collectionOf(p).reduce((a, x) => a + (x.n || 0), 0);
  });
  return { season: SEASON, n: last.n, idx: N, ranks, stk };
}
function seenGet() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null');
  } catch (e) {
    return null;
  }
}
function seenSave() {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(seenSnap()));
  } catch (e) {}
}
function sinceHTML() {
  if (!N) return '';
  const o = seenGet();
  if (!o || o.season !== SEASON) {
    seenSave();
    return '';
  }
  if (!(o.idx < N)) return '';
  const items = [],
    weeks = L.nights.slice(o.idx);
  weeks.forEach(n => {
    const w = n.r.find(r => r.f === 1);
    if (w) items.push(`<span class="slk-i">Week ${n.n}: <b>${esc(w.p)}</b> won</span>`);
  });
  const moves = P.map(p => ({ p, was: o.ranks[p], now: ST[p].rank }))
    .filter(x => x.was && x.was !== x.now)
    .sort((a, b) => Math.abs(b.was - b.now) - Math.abs(a.was - a.now));
  moves
    .slice(0, 6)
    .forEach(x =>
      items.push(
        `<span class="slk-i"><b>${esc(x.p)}</b> <span class="${x.now < x.was ? 'up' : 'dn'}">${x.now < x.was ? '▲' : '▼'} ${Math.abs(x.was - x.now)}</span> now ${ordn(x.now)}</span>`
      )
    );
  P.filter(p => !o.ranks[p]).forEach(p => items.push(`<span class="slk-i"><b>${esc(p)}</b> joined</span>`));
  P.forEach(p => {
    const was = condOf(o.ranks[p] || 99),
      now = condOf(ST[p].rank);
    if (o.ranks[p] && was !== now && now) items.push(`<span class="slk-i"><b>${esc(p)}</b>'s card is now ${now.toLowerCase()}</span>`);
  });
  const ns = P.map(p => ({ p, d: collectionOf(p).reduce((a, x) => a + (x.n || 0), 0) - (o.stk[p] || 0) }))
    .filter(x => x.d > 0)
    .sort((a, b) => b.d - a.d);
  if (ns.length)
    items.push(
      `<span class="slk-i">New stickers: ${ns
        .slice(0, 4)
        .map(x => `<b>${esc(x.p)}</b> +${x.d}`)
        .join(', ')}</span>`
    );
  return `<section class="slk" id="slk"><button class="slk-x" data-seen aria-label="Dismiss">×</button><div class="slk-h"><h2 class="pg-t wk-t">Since you last looked</h2><span>Week ${o.n} → week ${last.n}</span></div><div class="slk-g">${items.join('')}</div></section>`;
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-seen]')) return;
  seenSave();
  const b = document.getElementById('slk');
  if (b) {
    b.style.transition = 'opacity .3s,transform .3s';
    b.style.opacity = 0;
    b.style.transform = 'translateY(-8px)';
    setTimeout(() => b.remove(), 300);
  }
});
/* "+2: 1 attendance + 1 top visit": shown when a bonus point is part of the total (owner, 7 Dec) */
function ptsWhy(r) {
  if (!r.tv && !r.fp) return '';
  const place = r.tot - (r.tv || 0) - (r.fp || 0),
    bits = [`${place} ${r.f === 1 ? 'for 1st' : r.f === 2 ? 'for 2nd' : r.f === 3 ? 'for 3rd' : 'attendance'}`];
  if (r.tv) bits.push(`${r.tv} top visit`);
  if (r.fp) bits.push(`${r.fp} flair`);
  return `<small class="wr-why">+${r.tot}: ${bits.join(' + ')}</small>`;
}
function weekBox(n, isLast, title) {
  const rows = n.r
    .slice()
    .sort((a, b) => a.f - b.f)
    .map((r, i) => {
      const st = isLast
        ? stickersFor(r.p).filter(
            x => ['holo', 'champ', 'flame', 'paper'].indexOf(x.kind) < 0 || x.label === 'FLAIR' || /^180/.test(x.label)
          )
        : [];
      const tags = (
        isLast
          ? st.slice(0, 2).map(x => `<span class="wr-t k-${x.kind}">${esc(x.label)}</span>`)
          : (r.tv ? ['<span class="wr-t">TOP SCORE</span>'] : []).concat(r.fp ? ['<span class="wr-t">FLAIR</span>'] : [])
      ).join('');
      const rk = ST[r.p] ? ST[r.p].rank : 9,
        tier = rk === 1 ? 'g' : rk === 2 ? 's' : rk === 3 ? 'b' : '';
      const img = `<button class="wr-mini wr-res ${tier ? 'mt-' + tier : ''}" data-open="${esc(r.p)}" aria-label="${esc(r.p)}: full career">${IMAGES[r.p] ? `<img src="${IMAGES[r.p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(r.p[0])}</span>`}<i>${esc(r.p)}</i></button>`;
      const sub = L.full
        ? `${placeLabel(r.f)} · ${r.avg == null ? 'no stats' : 'avg ' + r.avg} · best ${r.v}`
        : placeLabel(r.f) + (r.gw ? ` · ${r.gw} game win${r.gw > 1 ? 's' : ''}` : '');
      return `<div class="wr"><div class="wr-sm"><span class="${posCls(i)}" style="width:28px;height:28px;flex:none">${r.f}</span>${img}<span class="wr-n"><b>${esc(r.p)}</b><small>${sub}</small>${ptsWhy(r)}</span><span class="wr-ts">${tags}</span>${pwrChg(r.p, L.nights.indexOf(n))}<span class="wr-p num">+${r.tot}</span></div>${r.vd ? `<div class="wr-b"><p>${esc(r.vd)}</p></div>` : ''}</div>`;
    })
    .join('');
  return `<div class="box wkbox"><div class="wk-hd" style="align-items:center"><h2 class="pg-t wk-t">${title || 'Everyone\u2019s week'}</h2>${title ? '' : `<div class="kick">Week <b>${n.n}</b> · ${n.r.some(r => r.vd) ? 'the verdicts' : 'the points'}</div>`}</div><div class="wk">${rows}</div></div>`;
}
function heroTitle(P, w) {
  w = w || last;
  let t = esc(w.head || '')
    .replace(new RegExp('\\s*\\b(?:in\\s+)?week\\s+' + w.n + '\\b', 'i'), '')
    .trim();
  /* a plain "X wins" headline gets a different verb each week, fixed per week (owner, 9 Dec) */
  const VERBS = ['wins it', 'takes it', 'cleans up', 'strikes', 'delivers', 'on top'],
    bare = /^(.+?)\s+(?:wins|takes)(?:\s+it)?$/i.exec(t);
  if (bare) t = `${bare[1]} ${VERBS[(w.n * 5 + 1) % VERBS.length]}`;
  else if (/\b(wins|win|share|shares|takes|take)$/i.test(t)) t += '<span class="hw-it"> it</span>';
  if (!t) t = 'Week ' + w.n;
  t = P.reduce((h, p) => h.replace(new RegExp(`\\b${p}\\b`), `<span class="hl">${p}</span>`), t);
  return `<div class="hero-w"><div class="hw-n" aria-hidden="true"><small>Week</small><b>${w.n}</b></div><h1 class="hero-t"><span class="sr-o">Week ${w.n}: </span>${t}</h1></div>`;
}
/* the title is mathematically won before the last week: a gold banner leads Home until the season ends */
function sealedBanner() {
  if (!L.sealed || !standings[1]) return '';
  const left = (L.total || N) - N,
    lead = standings[0].pts - standings[1].pts;
  return `<a class="chb" href="#player/${encodeURIComponent(L.sealed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0V4zM7 5H4v1.5A3.5 3.5 0 0 0 7.5 10M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10M12 12v4M8.5 20h7M9.5 16h5v4h-5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span class="chb-t"><small>${esc(SEASON)} champion</small><b>${esc(L.sealed)}</b><em>Can't be caught: ${lead} points clear with ${left} week${left === 1 ? '' : 's'} left.</em></span><span class="chb-go">Career</span></a>`;
}
function home0() {
  const winner = last.r.slice().sort((a, b) => a.f - b.f)[0].p,
    prev = N > 1 ? tableAt(N - 1) : [];
  const t1 =
    L.full && byAvg.length
      ? ['Highest average', `${byAvg[byAvg.length - 1].avg} · ${byAvg[byAvg.length - 1].p}`]
      : last.top
        ? ['Top score', `${last.top.p} · ${last.top.v}`]
        : ['Top of the table', `${(standings[0] || {}).name || ''} · ${(standings[0] || {}).pts || 0}`];
  const t2 = L.full && byAvg.length ? ['Wooden spoon', `${spoon.p} · ${spoon.avg}`] : ['Players', last.r.length];
  const t3 = L.full
    ? ['Best visit', `${last.tv} · ${(last.by || []).joinAnd()}`]
    : ['Lead at the top', `${ptsW(standings[0].pts - (standings[1] ? standings[1].pts : 0))} · ${standings[0].name}`];
  const pod = [standings[1], standings[0], standings[2]]
    .filter(Boolean)
    .map(
      (s, i) =>
        `<div class="fan-c ${['l', 'm', 'r'][i]}">${cardHTML(cardOf(s.name), { 1: 180, 2: 162, 3: 144 }[s.rank] * (innerWidth < 560 ? 0.7 : 1), { compact: true, delay: 300 + i * 120 })}</div>`
    )
    .join('');
  const rows = standings
    .map((s, i) => {
      const pi = prev.findIndex(x => x.name === s.name),
        d = pi < 0 ? null : pi - i;
      const mv =
        d === null
          ? N > 1
            ? '<span class="mv nw">NEW</span>'
            : ''
          : d > 0
            ? `<span class="mv up">▲${d}</span>`
            : d < 0
              ? `<span class="mv dn">▼${-d}</span>`
              : '';
      const form = L.nights
        .slice(-5)
        .map(n => {
          const r = n.r.find(x => x.p === s.name);
          return !r
            ? '<span class="x"></span>'
            : r.f === 1
              ? '<span class="w">W</span>'
              : `<span class="${r.f <= 3 ? 'p' : ''}">${r.f}</span>`;
        })
        .join('');
      return `<tr class="rise" style="animation-delay:${200 + i * 45}ms"><td style="padding-left:16px;color:var(--muted)">${s.rank}</td><td style="white-space:nowrap">${nameBtn(s.name, 'font-weight:600')}${mv}</td><td class="r hsm" style="color:var(--soft)">${s.wins}</td><td><div class="form">${form}</div></td><td class="r gap">${i ? '−' + (standings[0].pts - s.pts) : '—'}</td><td class="r num" style="padding-right:16px;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:16px" data-count="${s.pts}">${s.pts}</td></tr>`;
    })
    .join('');
  const recs = seasonRecs();
  return `<div class="stack">${sealedBanner()}
<section class="hero" style="display:flex;flex-wrap:wrap;gap:48px;align-items:center">
<div class="hero-x" style="flex:999 1 520px;display:flex;flex-direction:column;gap:22px">
<div class="m-only hero-fc">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), Math.max(148, Math.min(240, Math.floor((Math.min(innerWidth, 560) - 42) * 0.59))), { delay: 150, pop: true })}</div><div class="m-only hero-k">${[last.date ? esc(last.date) : '', L.full && last.game ? last.game : ''].filter(Boolean).join(' · ')}</div>
${heroTitle(P)}${last.games && last.games.length ? `<div class="gms hgms">${last.games.map(gameRow).join('')}</div>` : ''}
${last.report ? `<div class="hx-lede">${esc(firstLine(last.report))}</div>` : ''}<div class="hx-act"><a class="btn hx-read hx-main" href="${wkHash(last.n)}">Read the full week</a><button type="button" class="btn share-wk hx-share" data-share-week="${last.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Share</button></div>${nextFriday()}
<div class="tks wst"><div class="wst-card">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), 140, { pop: true })}</div>${weekStickers(last)}</div>
</div>
<div class="hero-c hero-big d-only">${weekTrophyHTML(winner, last.n)}${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), Math.round(Math.min(374, Math.max(224, innerWidth * 0.2465))), { delay: 150, pop: true })}</div>
</section>
${sinceHTML()}${stillToPlay()}${leadTable()}${seasonPanels()}

</div>`;
}
function drawRace() {
  const box = document.getElementById('race');
  if (!box) return;
  const RC = [
    'var(--acc)',
    '#E9ECF1',
    '#5B8DEF',
    '#E0607E',
    '#9B7BEA',
    '#3FC1C9',
    '#F08A4B',
    '#A3D86B',
    '#D98CC8',
    '#8FA3BF',
    '#C08A5A',
    '#6FD3A8',
    '#B0B6C2',
    '#7E8593'
  ];
  const all = standings.map(x => x.name),
    col = p => RC[all.indexOf(p) % RC.length];
  if (!S.race) S.race = 'all';
  const shown = S.race === 'all' || !Array.isArray(S.race) ? all : all.filter(p => S.race.includes(p));
  const PW = S.rm === 'pwr' && PWR_WEEKS.length >= N;
  const cum = {};
  all.forEach(p => (cum[p] = []));
  for (let k = 1; k <= N; k++) {
    const t = PW ? null : tableAt(k);
    all.forEach(p => {
      if (PW) {
        const o = PWR_WEEKS[k - 1] || {},
          v = o[PWR_AKA[p] || p] ?? o[p];
        cum[p].push(v == null ? 1000 : Math.round(v));
        return;
      }
      const r = t.find(x => x.name === p);
      cum[p].push(r ? r.pts : 0);
    });
  }
  const RZ = S.raceZ || 1,
    BOT = Math.round(60 + 200 * RZ),
    MID = Math.round(60 + 100 * RZ),
    VW = box.clientWidth > 760 ? Math.round(290 * Math.min(4, box.clientWidth / 300)) : 620,
    sv = shown.flatMap(p => cum[p]),
    minY = PW ? Math.floor((Math.min(1000, ...sv) - 5) / 10) * 10 : 0,
    maxY = PW
      ? Math.max(minY + 20, Math.ceil((Math.max(1000, ...sv) + 5) / 10) * 10)
      : Math.max(5, Math.ceil(Math.max(0, ...shown.map(p => cum[p][N - 1] || 0)) / 10) * 10),
    step = (VW - 80) / Math.max(1, N - 1),
    X = i => 60 + i * step,
    Y = v => BOT - ((v - minY) / (maxY - minY)) * (BOT - 60);
  const lines = shown
    .slice()
    .reverse()
    .map(
      p =>
        `<polyline class="draw" points="${cum[p].map((v, j) => `${X(j)},${Y(v)}`).join(' ')}" fill="none" stroke="${col(p)}" stroke-opacity="${!S.focus || S.focus === p ? 1 : 0.15}" stroke-width="${all.indexOf(p) ? 2.3 : 3.4}" stroke-linejoin="round"/>`
    )
    .join('');
  const labels = L.nights
    .map((n, i) =>
      i === 0 || (i + 1) % 4 === 0
        ? `<text x="${X(i)}" y="${BOT + 22}" fill="#7E8593" font-size="11" text-anchor="middle">W${n.n}</text>`
        : ''
    )
    .join('');
  const cols = L.nights
    .map((n, i) => `<rect data-hw="${i}" x="${X(i) - step / 2}" y="30" width="${step}" height="${BOT - 20}" fill="transparent"/>`)
    .join('');
  box.innerHTML = `<div class="rc-bar"><span class="rc-mode" role="tablist"><button data-rm="pts" role="tab" aria-selected="${!PW}" class="${PW ? '' : 'on'}">Points</button><button data-rm="pwr" role="tab" aria-selected="${PW}" class="${PW ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>Power</button></span><button data-race="all" class="${S.race === 'all' ? 'on' : ''}">Everyone</button></div><svg viewBox="0 0 ${VW} ${BOT + 30}" role="img" aria-label="${PW ? 'Power rating' : 'Points'} by week" style="width:100%;height:auto;margin-top:8px"><line x1="40" y1="${BOT}" x2="${VW - 20}" y2="${BOT}" stroke="#262B35"/><line x1="40" y1="${MID}" x2="${VW - 20}" y2="${MID}" stroke="#1A1E26"/><line x1="40" y1="60" x2="${VW - 20}" y2="60" stroke="#1A1E26"/><text x="8" y="${BOT + 4}" fill="#7E8593" font-size="11">${minY}</text><text x="8" y="${MID + 4}" fill="#7E8593" font-size="11">${Math.round((minY + maxY) / 2)}</text><text x="8" y="64" fill="#7E8593" font-size="11">${maxY}</text>${labels}${lines}<line id="hl" x1="0" y1="40" x2="0" y2="${BOT}" stroke="#4A505C" stroke-dasharray="3 3" style="display:none"/>${cols}</svg>`;
  {
    const k = document.getElementById('rck');
    if (k) k.textContent = PW ? 'Power rating by week' : 'Total points';
  }
  const lg = document.getElementById('legend');
  lg.className = 'legend rc-lg';
  lg.innerHTML = all
    .map(
      p =>
        `<button data-rp="${esc(p)}" class="${shown.includes(p) ? 'on' : 'off'}" aria-pressed="${shown.includes(p)}"><span style="width:10px;height:10px;border-radius:50%;background:${col(p)}"></span>${esc(p)}</button>`
    )
    .join('');
  const ro = document.getElementById('readout'),
    hl = document.getElementById('hl');
  const setHw = i => {
    if (i === null) {
      ro.textContent = TOUCH ? '' : '';
      hl.style.display = 'none';
      return;
    }
    ro.textContent =
      `Week ${L.nights[i].n}  ·  ` +
      shown
        .map(p => [p, cum[p][i]])
        .sort((a, b) => b[1] - a[1])
        .map(([p, v]) => `${p} ${v}`)
        .join('  ·  ');
    hl.setAttribute('x1', X(i));
    hl.setAttribute('x2', X(i));
    hl.style.display = '';
  };
  setHw(null);
  box.querySelector('svg[role=img]').addEventListener('mouseover', e => {
    const r = e.target.closest('rect[data-hw]');
    if (r) setHw(+r.dataset.hw);
  });
  box.querySelector('svg[role=img]').addEventListener('mouseleave', () => setHw(null));
}
function countUp() {
  const els = [...document.querySelectorAll('[data-count]')];
  if (!els.length || !window.requestAnimationFrame) return;
  const t0 = performance.now();
  const step = now => {
    const t = document.body.classList.contains('calm') ? 1 : Math.min(1, (now - t0) / 1000),
      e = 1 - Math.pow(1 - t, 3);
    els.forEach(el => {
      const v = el.dataset.count,
        n = parseFloat(v);
      if (isNaN(n)) return;
      const dec = v.indexOf('.') > -1 ? v.split('.')[1].length : 0;
      el.textContent = (v[0] === '+' ? '+' : '') + (n * e).toFixed(dec);
    });
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function deck() {
  const order = standings.map(x => x.name),
    cw = innerWidth < 560 ? 136 : 210;
  const seg = `<div class="seg2" role="tablist"><button data-dv="cards" class="${S.dv !== 'album' ? 'on' : ''}">Cards</button><button data-dv="album" class="${S.dv === 'album' ? 'on' : ''}">Achievements</button></div>`;
  const ghosts = [...new Set((L.players || []).concat(L.veterans || [], Object.keys(IMAGES)))].filter(
    p => order.indexOf(p) < 0 && everPlayed(p)
  );
  const ME_ = typeof meName === 'function' ? meName() : null,
    youT = p => (p === ME_ ? '<span class="hd-you sl-you">You</span>' : '');
  const sleeves = order
    .map(
      (p, i) =>
        `<div class="sl rise ${i < 3 ? 'sl-' + (i + 1) : ''}" data-p="${esc(p)}" style="animation-delay:${60 + i * 50}ms">${youT(p)}${cardHTML(cardOf(p), cw, { delay: 80 + i * 60 })}<div class="sl-tag sl-tag3"><span>#${i + 1}</span><a class="sl-full" href="${playerHref(p)}">Full career</a><b>${ptsW(ST[p].pts)}</b></div></div>`
    )
    .concat(
      ghosts.map(
        p =>
          `<div class="sl sl-ghost" data-p="${esc(p)}"><button class="sl-ph gh-ph" aria-label="${esc(p)}: missing. Open career">${posterHTML(p)}</button><div class="sl-tag"><span style="font-weight:600;color:var(--soft)">${esc(p)}</span><b style="color:var(--muted);font-size:12px;margin-left:8px">Not played this season</b></div><a class="sl-full" href="${playerHref(p)}">Full career</a></div>`
      )
    );
  const over = !!(L.total && N >= L.total),
    podium = over
      ? [1, 0, 2]
          .filter(i => order[i])
          .map(
            i =>
              `<div class="dk-pc dk-p${i + 1}" data-p="${esc(order[i])}">${youT(order[i])}<div class="dk-pm">${['1st', '2nd', '3rd'][i]}</div>${cardHTML(cardOf(order[i]), cw < 160 ? (i === 0 ? cw : Math.round(cw * 0.76)) : i === 0 ? Math.round(cw * 1.25) : cw)}<div class="sl-tag sl-tag3"><span>#${i + 1}</span><a class="sl-full" href="${playerHref(order[i])}">Full career</a><b>${ptsW(ST[order[i]].pts)}</b></div></div>`
          )
          .join('')
      : '';
  if (over) sleeves.splice(0, Math.min(3, order.length));
  const pad = (3 - (sleeves.length % 3)) % 3;

  return `<div class="stack" style="gap:28px"><h1 class="pg-t pg-deck">The Deck</h1>${N ? `<div class="prt-wrap"><button type="button" class="prt-go" data-print="">${PRT_ICON}Print the Deck</button></div>` : ''}${podium ? `<div class="dk-pod" style="--cw:${cw}px">${podium}</div>` : ''}
<div class="binder" style="--cw:${cw}px"><div class="bd-rings" aria-hidden="true">${'<i></i>'.repeat(6)}</div><div class="bd-grid">${sleeves.join('')}</div></div></div>`;
}
function nights() {
  const sel = S.night,
    cur = L.nights[sel],
    after = tableAt(sel + 1),
    before = sel > 0 ? tableAt(sel) : [];
  const list = L.nights.map((n, i) => ({ n, i })).reverse(),
    shown = list;
  const nav = shown
    .map(
      ({ n, i }) =>
        `<button data-night="${i}" style="text-align:left;padding:12px 14px;border-radius:10px;cursor:pointer;color:var(--ink);background:${i === sel ? '#171C23' : 'transparent'};border:1px solid ${i === sel ? 'var(--acc)' : '#1E222B'}"><span style="display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted)"><span>Week ${n.n}${seen !== null && n.n > seen ? ' <span style="margin-left:6px;padding:1px 6px;border-radius:5px;background:var(--acc);color:var(--acc-ink);font-size:10px;font-weight:800">NEW</span>' : ''}</span><span>${L.full ? n.game : n.r.length + ' played'}</span></span><span style="display:block;font-size:14px;font-weight:600;margin-top:4px">${esc(n.head)}</span></button>`
    )
    .join('');
  const res = cur.r
    .slice()
    .sort((a, b) => a.f - b.f)
    .map(
      (r, i) =>
        `<div style="display:flex;align-items:center;gap:12px;padding:11px 18px;border-top:1px solid #1E222B"><span class="${posCls(i)}" style="width:28px;height:28px">${r.f}</span><span style="flex:1">${nameBtn(r.p, 'font-weight:600;font-size:15px')}</span>${r.tv ? '<span style="padding:3px 8px;border-radius:999px;background:#1F2630;font-size:11px;font-weight:600">Best visit</span>' : ''}${r.fp ? '<span style="padding:3px 8px;border-radius:999px;background:#1F2630;font-size:11px;font-weight:600">Flair</span>' : ''}<span class="num" style="font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:16px;min-width:34px;text-align:right">+${r.tot}</span></div>`
    )
    .join('');
  const tab = after
    .map((s, i) => {
      const bi = before.findIndex(b => b.name === s.name),
        d = bi < 0 ? null : bi - i;
      return `<tr><td style="padding-left:18px;width:40px;color:var(--muted)">${i + 1}</td><td>${nameBtn(s.name, 'font-weight:600')}</td><td>${d === null ? '<span class="mv nw" style="margin:0">New</span>' : d > 0 ? `<span class="mv up" style="margin:0">▲ ${d}</span>` : d < 0 ? `<span class="mv dn" style="margin:0">▼ ${-d}</span>` : '<span style="color:#7E8593">–</span>'}</td><td class="r gap">${i ? '−' + (after[0].pts - s.pts) : 'Leader'}</td><td class="r" style="padding-right:18px;font-family:'Barlow Condensed',sans-serif;font-weight:700">${s.pts}</td></tr>`;
    })
    .join('');
  return `<div style="display:flex;flex-wrap:wrap;gap:32px;align-items:stretch">
<div style="flex:999 1 640px;display:flex;flex-direction:column;gap:24px">${weekPicker(sel)}
<div class="rs-top" style="display:flex;flex-direction:column;gap:14px"><div style="display:flex;flex-wrap:wrap;gap:8px">${L.full ? `<span class="chip">${esc(cur.date)}</span><span class="chip">${cur.game} · double out</span>` : ''}</div>
<div class="rs-ttl">${heroTitle(P, cur)}</div><div class="rs-share"><button type="button" class="btn share-wk hx-share" data-share-week="${cur.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Share this week</button></div>${cur.report ? `<p style="margin:0;font-size:16px;line-height:1.7;color:var(--soft);max-width:760px;white-space:pre-line">${esc(cur.report)}</p>` : ''}${(() => {
    const w = (cur.r.find(r => r.f === 1) || {}).p;
    if (w && innerWidth <= 1000 && CUT[w]) return `<img class="rs-ghost" src="${IMG_BASE}players/${CUT[w]}-cut.webp" alt="" aria-hidden="true" decoding="async">`; // phones: no room for the card, so the winner fades in behind the title (owner, 10 Dec)
    return w && innerWidth > 1000
      ? `<div class="rs-card">${cardHTML(Object.assign(cardAt(w, sel + 1), { sub: `Week ${cur.n} winner`, backNote: sel < N - 1 ? `As of week ${cur.n}` : '' }), Math.round(Math.min(340, Math.max(250, innerWidth * 0.2))), { pop: true, delay: 120 })}</div>`
      : '';
  })()}</div>
${cur.games && cur.games.length ? `<div class="box" style="padding:16px 18px;display:flex;flex-direction:column;gap:10px"><div class="lbl" style="letter-spacing:.08em;font-weight:600">How the week went</div><div class="gms gms-flow">${cur.games.map(gameRow).join('')}</div></div>` : ''}${weekBox(cur, sel === N - 1, 'Results')}
</div></div>`;
}
function compare() {
  const names = standings.map(x => x.name);
  if (!S.a && !S.b) {
    try {
      const c = JSON.parse(localStorage.getItem('bdc_compare') || 'null');
      if (c && names.includes(c[0]) && names.includes(c[1])) {
        S.a = c[0];
        S.b = c[1];
      }
    } catch (e) {}
  }
  const a = S.a || names[0],
    b = S.b || names[1];
  const MET = !!S.met,
    NN = MET ? L.nights.filter(n => n.r.some(r => r.p === a) && n.r.some(r => r.p === b)) : L.nights,
    NM = L.nights.filter(n => n.r.some(r => r.p === a) && n.r.some(r => r.p === b)).length;
  const XS = {};
  [a, b].forEach(p => {
    if (!MET) {
      XS[p] = ST[p];
      return;
    }
    const rs = [];
    NN.forEach(n => {
      const r = n.r.find(x => x.p === p);
      if (r) rs.push(Object.assign({ n: n.n }, r));
    });
    const sum = k => rs.reduce((q, r) => q + (r[k] || 0), 0),
      av = rs.filter(r => r.avg != null),
      mx = k => (rs.length ? Math.max(...rs.map(r => r[k] || 0)) : 0);
    XS[p] = Object.assign({}, ST[p], {
      rs,
      played: rs.length,
      wins: rs.filter(r => r.f === 1).length,
      pts: sum('tot'),
      avg: (av.length ? av.reduce((x, r) => x + r.avg, 0) / av.length : 0).toFixed(1),
      t180: sum('t180'),
      ton: sum('ton'),
      best: mx('v'),
      co: mx('co'),
      ppn: rs.length ? (sum('tot') / rs.length).toFixed(2) : '0.00',
      bestNight: mx('tot')
    });
  });
  const best = p => {
    let bs = 0,
      c = 0;
    NN.forEach(n => {
      const r = n.r.find(x => x.p === p);
      if (!r) return;
      if (r.f === 1) {
        c++;
        bs = Math.max(bs, c);
      } else c = 0;
    });
    return bs;
  };
  const pod = p => XS[p].rs.filter(r => r.f <= 3).length;
  const fl = p => (!MET && L.flairCounts ? L.flairCounts[p] || 0 : NN.filter(n => n.flair === p).length);
  const cnt = (p, f) => XS[p].rs.filter(f).length;
  const spoons = p =>
    NN.filter(n => {
      const s = n.r.filter(r => r.avg != null).sort((x, y) => x.avg - y.avg)[0];
      return s && s.p === p;
    }).length;
  let rows = [
    ['Power rating', p => (PWR[p] ? PWR[p].r : 1000), false, true],
    ['Total points', p => XS[p].pts],
    ['1st places', p => XS[p].wins],
    ['Podiums', pod],
    ['Weeks played', p => XS[p].played],
    ['Points per week', p => +XS[p].ppn],
    ['Best week', p => XS[p].bestNight],
    ['Best win streak', best],
    ['180s', p => XS[p].t180],
    ['Flair points', fl]
  ];
  if (L.full)
    rows = rows.concat([
      ['Average of weekly averages', p => +XS[p].avg],
      ['Best visit', p => XS[p].best],
      ['100+ visits', p => XS[p].ton],
      ['Highest checkout', p => XS[p].co],
      ['50+ average weeks', p => cnt(p, r => r.avg >= 50)],
      ['Bullseye finishes', p => cnt(p, r => r.bull)],
      ['Ton Club weeks', p => cnt(p, r => r.ton >= 3)],
      ['Wooden spoons', spoons, true]
    ]);
  if (MET) rows = rows.filter(r => r[0] !== 'Weeks played');
  let wa = 0,
    wb = 0;
  const cmp = rows
    .map(([k, f, low, rel]) => {
      const va = f(a),
        vb = f(b),
        m0 = rel ? Math.min(va, vb, 1000) - 40 : 0,
        m = Math.max(va, vb) - m0 || 1,
        aw = low ? va < vb : va > vb,
        bw = low ? vb < va : vb > va;
      if (aw) wa++;
      if (bw) wb++;
      const fv = v => (k === 'Points per week' ? (+v).toFixed(2) : v);
      return `<div class="cmp"><span class="num r" style="font-weight:700;font-family:'Barlow Condensed',sans-serif;font-size:18px;color:${aw ? 'var(--acc)' : 'var(--ink)'}">${fv(va)}</span><div class="bar" style="justify-content:flex-end"><i style="width:${((va - m0) / m) * 100}%;background:${aw ? 'var(--acc)' : '#3A404C'}"></i></div><span style="text-align:center;font-size:13px;color:var(--muted)">${k}</span><div class="bar"><i style="width:${((vb - m0) / m) * 100}%;background:${bw ? '#C9CED8' : '#3A404C'}"></i></div><span class="num" style="font-weight:700;font-family:'Barlow Condensed',sans-serif;font-size:18px;color:${bw ? '#fff' : 'var(--ink)'}">${fv(vb)}</span></div>`;
    })
    .join('');
  const opts = (sel, ex) =>
    names
      .filter(n => n !== ex)
      .map(n => `<option ${n === sel ? 'selected' : ''}>${esc(n)}</option>`)
      .join('');
  const verdict = wa === wb ? 'Dead level' : `${esc(wa > wb ? a : b)} leads ${Math.max(wa, wb)} of ${rows.length} stats`;
  const cw = innerWidth < 420 ? 150 : innerWidth < 761 ? 180 : innerWidth < 1100 ? 220 : 252;
  return `<div class="stack" style="gap:32px">
<div class="tp-h"><div class="kick" style="margin:0">Tale of the tape</div><div class="tp-vs"><span>${esc(a)}</span><em>VS</em><span>${esc(b)}</span></div></div>
<section class="box tp" style="padding:28px;display:flex;flex-direction:column;gap:28px">${CUT[a] ? `<img class="tp-g l" src="${IMG_BASE}players/${CUT[a]}-cut-hd.webp" onerror="this.onerror=null;this.src=this.src.replace('-cut-hd','-cut')" alt="">` : ''}${CUT[b] ? `<img class="tp-g r" src="${IMG_BASE}players/${CUT[b]}-cut-hd.webp" onerror="this.onerror=null;this.src=this.src.replace('-cut-hd','-cut')" alt="">` : ''}
<div class="riv"><div style="display:flex;flex-direction:column;align-items:center;gap:12px"><select id="pa" aria-label="First player">${opts(a, b)}</select>${cardHTML(cardOf(a), cw, { compact: true })}</div>
<div class="sc-big"><div class="sc-k">Stats won</div><div class="sc-b"><b class="${wa >= wb ? 'on' : ''}">${wa}</b><i>–</i><b class="${wb >= wa ? 'on' : ''}">${wb}</b></div></div>
<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><select id="pb" aria-label="Second player">${opts(b, a)}</select>${cardHTML(cardOf(b), cw, { compact: true })}</div></div>
${(() => {
  const ra = PWR[a] ? PWR[a].r : 1000,
    rb = PWR[b] ? PWR[b].r : 1000,
    pa = Math.round(100 / (1 + Math.pow(10, (rb - ra) / 400))),
    pb = 100 - pa;
  return `<div class="odds"><div class="odds-k">Win odds <button type="button" class="odds-q" aria-expanded="false" aria-controls="odds-x" aria-label="What are the odds?">?</button></div><p class="odds-x" id="odds-x" hidden>The chance each finishes above the other on a Friday, from their power ratings (every week played, all seasons).</p>
<div class="odds-row"><b class="${pa >= pb ? 'on' : ''}">${pa}%</b><div class="odds-bar"><i style="width:${pa}%"></i><i style="width:${pb}%"></i></div><b class="${pb > pa ? 'on' : ''}">${pb}%</b></div>
<div class="odds-n"><span>${esc(a)}</span><span>${pa === pb ? 'Coin flip' : `${esc(pa > pb ? a : b)} is the favourite`}</span><span>${esc(b)}</span></div></div>`;
})()}
${(() => {
  let fa = 0,
    fb = 0,
    sh = 0;
  L.nights.forEach(n => {
    const ra = n.r.find(r => r.p === a),
      rb = n.r.find(r => r.p === b);
    if (!ra || !rb) return;
    // only weeks where one finished above the other count; a shared place doesn't (owner)
    if (+ra.f < +rb.f) fa++;
    else if (+rb.f < +ra.f) fb++;
  });
  sh = fa + fb;
  return `<div class="wfin"><div class="wfin-k">Weekly finishes <span>who finished higher, in the ${sh} week${sh === 1 ? '' : 's'} this season where one beat the other</span></div><div class="wfin-s"><span>${esc(a)}</span><b class="${fa >= fb ? 'on' : ''}">${fa}</b><i>–</i><b class="${fb >= fa ? 'on' : ''}">${fb}</b><span>${esc(b)}</span></div></div>`;
})()}
<div class="cmpm" role="group" aria-label="Which weeks to compare"><button type="button" data-cmpm="all" aria-pressed="${!MET}">All weeks</button><button type="button" data-cmpm="met" aria-pressed="${MET}">Both played <i>${NM}</i></button></div>
${
  MET
    ? (() => {
        let wa2 = 0,
          wb2 = 0;
        NN.forEach(n => {
          const ra = n.r.find(r => r.p === a),
            rb = n.r.find(r => r.p === b);
          if (+ra.f < +rb.f) wa2++;
          else if (+rb.f < +ra.f) wb2++;
        });
        return `<p class="cmpm-s">${wa2 + wb2 ? `${esc(a)} has finished above ${esc(b)} ${wa2} time${wa2 === 1 ? '' : 's'}, and ${esc(b)} above ${esc(a)} ${wb2}.` : NM ? `${esc(a)} and ${esc(b)} have never finished apart yet.` : `${esc(a)} and ${esc(b)} haven't played the same week yet.`}</p>`;
      })()
    : ''
}
<div style="display:flex;flex-direction:column;gap:14px;max-width:760px;width:100%;margin:0 auto">${cmp}</div></section>
${(h => (h ? `<section class="box cmp-rv">${h}</section>` : ''))(rivalsHTML())}</div>`;
}

document.addEventListener('click', e => {
  const q = e.target.closest && e.target.closest('.odds-q');
  if (!q) return;
  const x = document.getElementById('odds-x');
  if (!x) return;
  x.hidden = !x.hidden;
  q.setAttribute('aria-expanded', String(!x.hidden));
});
