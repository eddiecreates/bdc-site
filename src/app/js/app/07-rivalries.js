/* ---------- Rivalries (Compare) ---------- */
function rivalsHTML() {
  const ps = standings.map(s => s.name);
  if (ps.length < 3) return '';
  const meet = (a, b, tl) => {
    let w = 0,
      l = 0;
    const seq = [];
    tl.forEach(x => {
      const ra = x.r.find(r => r.p === rvKey(a)),
        rb = x.r.find(r => r.p === rvKey(b));
      if (!ra || !rb || ra.f === rb.f) return;
      if (ra.f < rb.f) {
        w++;
        seq.push(1);
      } else {
        l++;
        seq.push(-1);
      }
    });
    return { w, l, m: w + l, seq };
  };
  /* who owns who: all-time grid */
  const cell = (a, b) => {
    if (a === b) return '<i class="me"></i>';
    const x = meet(a, b, RV_TL);
    if (!x.m) return '<i class="nm">–</i>';
    // under 5 meetings it's shown but greyed: like Nemesis, nobody "owns" anyone until they've met 5 times
    if (x.m < 5) return `<i data-rv-a="${esc(a)}" data-rv-b="${esc(b)}" role="button" tabindex="0" title="${esc(a)} v ${esc(b)}: ${x.w}–${x.l} all-time (needs 5 meetings to count)" class="few">${x.w}–${x.l}</i>`;
    const v = ((x.w - x.l) / x.m) * Math.min(1, x.m / 8);
    return `<i data-rv-a="${esc(a)}" data-rv-b="${esc(b)}" role="button" tabindex="0" title="${esc(a)} v ${esc(b)}: ${x.w}–${x.l} all-time" class="${v > 0.05 ? 'up' : v < -0.05 ? 'dn' : 'ev'}" style="--v:${Math.min(1, Math.abs(v) * 1.4).toFixed(2)}">${x.w}–${x.l}</i>`;
  };
  const grid = `<div class="rvl-sc"><div class="rvl-g" style="--n:${ps.length}" role="table" aria-label="All-time head-to-heads: row player's record against column player"><div class="rvl-r hd" role="row"><span></span>${ps.map(p => `<b role="columnheader" title="${esc(p)}">${esc(p.slice(0, 3))}</b>`).join('')}</div>
${ps.map(a => `<div class="rvl-r" role="row"><span role="rowheader">${esc(a)}</span>${ps.map(b => cell(a, b)).join('')}</div>`).join('')}</div></div>`;
  /* rivalry of the season: lots of meetings, close record, lead changing hands */
  const cur = RV_TL.filter(x => x.s === L.seasonNo);
  let best = null,
    one = null;
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const x = meet(ps[i], ps[j], cur);
      if (x.m < 4) continue;
      let run = 0,
        ch = 0,
        sg = 0;
      x.seq.forEach(v => {
        run += v;
        const s2 = Math.sign(run);
        if (s2 && sg && s2 !== sg) ch++;
        if (s2) sg = s2;
      });
      const sc = x.m * (1 - Math.abs(x.w - x.l) / x.m) + ch * 1.5;
      if (!best || sc > best.sc) best = { a: ps[i], b: ps[j], ...x, ch, sc };
      const al = meet(ps[i], ps[j], RV_TL);
      if (al.m >= 8) {
        const d = Math.abs(al.w - al.l) / al.m;
        if (!one || d > one.d || (d === one.d && al.m > one.m))
          one = {
            a: al.w >= al.l ? ps[i] : ps[j],
            b: al.w >= al.l ? ps[j] : ps[i],
            w: Math.max(al.w, al.l),
            l: Math.min(al.w, al.l),
            m: al.m,
            d
          };
      }
    }
  let feat = '';
  if (best) {
    const { a, b, w, l, m, seq, ch } = best,
      ld = w === l ? null : w > l ? a : b,
      lw = Math.max(w, l),
      ll = Math.min(w, l);
    let k = 0;
    const lastV = seq[seq.length - 1];
    for (let i = seq.length - 1; i >= 0 && seq[i] === lastV; i--) k++;
    const hot = lastV === 1 ? a : b,
      pts = [];
    let run = 0;
    seq.forEach(v => {
      run += v;
      pts.push(run);
    });
    const mx = Math.max(1, ...pts.map(Math.abs));
    const line = [0, ...pts].map((v, i) => `${((i * 300) / pts.length).toFixed(1)},${(40 - (v / mx) * 34).toFixed(1)}`).join(' ');
    const say = `They've met ${m} times this season. ${ld ? `${esc(ld)} leads ${lw}–${ll}` : `It's dead level at ${w}–${l}`}${k >= 2 ? `, and ${esc(hot)} has won the last ${k}` : ''}.${ch ? ` The lead has changed hands ${ch} time${ch > 1 ? 's' : ''}.` : ''}`;
    feat = `<div class="rvl-f"><small>Rivalry of the season</small><div class="rvl-vs"><b>${esc(a)}</b><span>${w}<i>–</i>${l}</span><b>${esc(b)}</b></div>
<svg class="rvl-sp" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Running head-to-head: above the line, ${esc(a)} is ahead"><line x1="0" y1="40" x2="300" y2="40" stroke="#3a414e" stroke-dasharray="4 4"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<div class="rvl-ax"><span>${esc(a)} ahead ↑</span><span>↓ ${esc(b)} ahead</span></div><button type="button" class="rvl-go" data-rv-a="${esc(a)}" data-rv-b="${esc(b)}">Compare them</button></div>`;
  }
  const os =
    one && one.d >= 0.3
      ? `<div class="rvl-f rvl-o"><small>Most one-sided, all-time</small><div class="rvl-vs"><b>${esc(one.a)}</b><span>${one.w}<i>–</i>${one.l}</span><b>${esc(one.b)}</b></div><p>${esc(one.a)} has finished above ${esc(one.b)} in ${Math.round((one.w / one.m) * 100)}% of their ${one.m} meetings. ${esc(one.b)} might want to look away now.</p><button type="button" class="rvl-go" data-rv-a="${esc(one.a)}" data-rv-b="${esc(one.b)}">Compare them</button></div>`
      : '';
  return `<section class="rvl"><div><h2 class="pg-t wk-t">Rivalries</h2><div class="kick" style="margin-top:10px">Who owns who, every season counted</div></div>
<div class="rvl-fs">${feat}${os}</div><div class="rvl-gw"><h3>Who owns who</h3><p class="rvl-note">Greyed out: fewer than 5 weeks against each other, too few to count (same rule as Nemesis).</p>${grid}<p class="rvl-swipe">Swipe for everyone →</p></div></section>`;
}

/* clicks: rivalry squares */
document.addEventListener('click', e => {
  const v = e.target.closest('[data-rv-a]');
  if (v) {
    S.a = v.dataset.rvA;
    S.b = v.dataset.rvB;
    try {
      localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b]));
    } catch (x) {}
    if (location.hash === '#compare') render();
    else location.hash = 'compare';
    scrollTo({ top: 0, behavior: 'smooth' });
  }
});
document.addEventListener('click', e => {
  const m = e.target.closest('[data-cmpm]');
  if (!m) return;
  S.met = m.dataset.cmpm === 'met';
  render();
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.rvl-g i[data-rv-a]')) {
    e.preventDefault();
    e.target.click();
  }
});

function histHTML(h, fin) {
  const medal = i => (i < 3 ? `<span class="hm hm${i + 1}">${i + 1}</span>` : `<span class="hm">${i + 1}</span>`);
  const rows = h.table
    .map(
      (x, i) =>
        `<tr><td>${medal(i)}</td><td style="font-weight:600;white-space:nowrap">${esc(x.name)}${fin && (h.nights || []).length ? `<button class="wbtn" data-wrap="${esc(h.season)}|${esc(x.name)}" aria-label="${esc(x.name)}'s season wrapped"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg>Wrapped</button>` : ''}</td><td class="r hsm">${x.played}</td><td class="r">${x.wins}</td><td class="r hsm">${x.best}</td><td class="r">${(x.pts / Math.max(1, h.weeks.length)).toFixed(2)}</td><td class="r" style="font-weight:700">${x.pts}</td></tr>`
    )
    .join('');
  const PAL = ['#2FBF85', '#E8C35A', '#5B8DEF', '#E8655A', '#B07CF0', '#3CC6D9', '#F29A4A', '#E86FB4', '#9BC44A', '#A0A6B1'];
  const wc = {};
  h.weeks.forEach(w => w.w.forEach(p => (wc[p] = (wc[p] || 0) + 1)));
  const order = Object.keys(wc).sort((a, b) => wc[b] - wc[a] || a.localeCompare(b)),
    col = {};
  order.forEach((p, i) => (col[p] = PAL[i % PAL.length]));
  const mx = Math.max(1, ...Object.values(wc));
  const tally = order
    .map(
      p =>
        `<div class="ht-r"><span class="wr-mini" style="width:30px;height:42px">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt="">` : `<span>${esc(p[0])}</span>`}</span><b>${esc(p)}</b><span class="ht-b"><i style="width:${((wc[p] / mx) * 100).toFixed(1)}%;background:${col[p]}"></i></span><em>${wc[p]}</em></div>`
    )
    .join('');
  const weeks = `<div class="ht">${tally}</div>`;
  return `<div class="hist">${writeUps(h)}<div class="hist-grid"><div class="box" style="overflow-x:auto"><div class="lbl" style="padding:14px 16px 4px;letter-spacing:.1em;font-weight:700">FINAL TABLE</div><table class="num"><thead><tr><th style="padding-left:16px">#</th><th>Player</th><th class="r hsm">Played</th><th class="r">Won</th><th class="r hsm">Best</th><th class="r">Per week</th><th class="r" style="padding-right:16px">Pts</th></tr></thead><tbody>${rows}</tbody></table></div>
<div style="display:flex;flex-direction:column;gap:12px"><div class="lbl" style="letter-spacing:.1em;font-weight:700">WEEKS WON</div>${weeks}</div></div>
<div class="lbl" style="letter-spacing:.1em;font-weight:700;margin-top:8px">SEASON RECORDS</div><div class="plaques">${h.records.map((r, i) => plaqueHTML(r, i)).join('')}</div></div>`;
}
function champCard(a) {
  const cp = a.capsule || null,
    ck = cp && cp.photo && ASSET_KEYS.indexOf(cp.photo) > -1 ? cp.photo : '';
  return Object.assign(
    { img: '', maskCls: '' },
    (ck
      ? {
          img: `${IMG_BASE}players/${ck}-card.webp`,
          sm: `${IMG_BASE}players/${ck}-card-sm.webp`,
          maskCls: 'pm-' + ck,
          lineCls: 'pl-' + ck,
          dk: 0
        }
      : IMAGES[a.champion]) || {},
    {
      czCap: cp,
      name: a.champion,
      nick: (a.nick || (L.nicks || {})[a.champion] || '[NICKNAME]').toUpperCase(),
      rank: 1,
      pts: a.pts,
      stats: a.stats,
      spark: '0,20 100,4',
      collection: [],
      stickers: [],
      champ: true,
      season: a.season,
      logo: a.logo,
      acc: a.acc || ((typeof HISTORY === 'object' && HISTORY && HISTORY[a.season]) || {}).acc
    }
  );
}
function archive() {
  const H = Object.assign({}, HISTORY || {}, L.history || {});
  const done = N && L.done && L.title && L.title.status === 'won' && ST[L.champion],
    arc0 = (L.archive || []).slice();
  if (done && !arc0.some(a => a.season === SEASON)) {
    const c = ST[L.champion];
    arc0.push({
      season: SEASON,
      year: L.year,
      champion: L.champion,
      pts: c.pts,
      logo: typeof L.logo === 'string' ? L.logo : '',
      nick: L.nicks[L.champion],
      stats: [
        ['Total points', c.pts],
        ['Weeks won', c.wins],
        ['Weeks played', c.played],
        ['Best week', ptsW(c.bestNight)],
        ['Points per week', +c.ppn]
      ],
      current: true
    });
    if (!H[SEASON])
      H[SEASON] = {
        season: SEASON,
        seasonNo: L.seasonNo || 1,
        year: L.year,
        acc: L.acc,
        collection: { [L.champion]: collectionOf(L.champion).filter(x => x.kind !== 'title') },
        weeks: L.nights.map(n => ({ n: n.n, head: n.head, w: n.r.filter(r => r.f === 1).map(r => r.p) })),
        table: standings.map(s => ({
          name: s.name,
          pts: s.pts,
          played: s.played,
          wins: s.wins,
          best: ST[s.name].bestNight,
          ppn: +ST[s.name].ppn
        })),
        records: seasonRecs()
      };
  }
  const arch = arc0.sort((a, b) => (+b.year || 0) - (+a.year || 0) ||
    (+H[b.season]?.seasonNo || 0) - (+H[a.season]?.seasonNo || 0));
  const chron = arch.slice().reverse(),
    sno = a => (H[a.season] && H[a.season].seasonNo) || chron.findIndex(x => x.season === a.season) + 1 || 1;
  const slabBack = a => {
    const h = H[a.season] || {},
      me = (h.table || []).find(x => x.name === a.champion) || {},
      coll = (h.collection || {})[a.champion] || [];
    const rows = [
      ['Points', a.pts != null ? a.pts : me.pts],
      ['Weeks won', me.wins],
      ['Weeks played', me.played],
      ['Best week', me.best != null ? ptsW(me.best) : null],
      ['Points per week', me.ppn != null ? me.ppn.toFixed(2) : null]
    ]
      .filter(r => r[1] != null && r[1] !== '')
      .map(r => `<div class="sb-r"><span>${r[0]}</span><b>${esc(String(r[1]))}</b></div>`)
      .join('');
    return `<div class="sb-card"><div class="sb-n">${esc(a.champion)}</div><div class="sb-s">${esc(a.season)} champion · Season ${sno(a)} · ${esc(String(a.year || ''))}</div>${rows}${coll.length ? `<div class="sb-l">Stickers</div><div class="sb-st">${coll.map(x => chipHTML(x, a.champion)).join('')}</div>` : ''}</div>`;
  };
  const lab = (a, back) =>
    back
      ? `<div class="slab-lab"><i style="${slabLogo(a.logo)}"></i><span>Season ${sno(a)} Champion</span><b>★</b></div>`
      : `<div class="slab-lab"><i style="${slabLogo(a.logo)}"></i><span>${esc(a.champion)} · ${esc(a.season)}</span><b>${a.pts != null ? esc(String(a.pts)) : ''}</b></div>`;
  const champs = arch.length
    ? `<div class="hof">${arch.map((entry, i) => {
        const no = +sno(entry);
        // A missing archive badge must not inherit the current season's logo.
        const fallback = no === 1 ? IMG_BASE + 'seasons/ggpwdc-logo.webp' : no === 2 ? 'assets/timewasters/badge.webp' : '';
        const a = { ...entry, logo: entry.logo || fallback };
        const slab = `<div class="slab3d" role="button" aria-label="Flip ${esc(a.champion)}'s case"><div class="slab-in"><div class="slab slab-f">${lab(a)}${cardHTML(champCard(a), 200)}<span class="slab-glare"></span></div><div class="slab slab-b">${lab(a, true)}${slabBack(a)}<span class="slab-glare"></span></div></div></div>`;
        return `<div class="hof-i rise" style="animation-delay:${i * 90}ms">
          ${trophyWithCard(no, a.season, slab, true)}
          <div class="hof-p"><div class="hof-no">Season ${sno(a)} · ${esc(String(a.year || ''))}</div><div class="hof-s" style="color:${esc((H[a.season] || {}).acc || 'var(--acc)')}">${esc(a.season)}</div><div class="hof-n">${esc(a.champion)}</div><div class="hof-y">${a.pts != null ? `${esc(ptsW(+a.pts))}` : ''}</div></div>
        </div>`;
      }).join('')}</div>${
        arch.some(a => a.note)
          ? `<p style="text-align:center;color:#6c7280;font-size:12px;margin:0">${arch
              .filter(a => a.note)
              .map(a => esc(a.season + ': ' + a.note))
              .join(' · ')}</p>`
          : ''
      }`
    : '';
  const pend = Object.keys(H)
    .filter(s => !arch.some(a => a.season === s))
    .map(s => ({ season: s, year: H[s].year, champion: '', pending: true, line: H[s].status || '' }));
  const past = arch
    .filter(a => H[a.season])
    .concat(pend)
    .map(
      (a, i) =>
        `<details class="ps" style="--sc:${esc((H[a.season] || {}).acc || 'var(--acc)')}"><summary><span class="ps-bar"></span><span class="ps-top"><span class="lbl">Season ${sno(a)} · ${esc(String(a.year || ''))}</span><span class="ps-tag">${a.pending ? 'In progress' : 'Finished'}</span></span><span class="ps-title">${esc(a.season)}</span><span class="ps-c">${a.pending ? esc(a.line || 'Champion to be decided') : `Champion: <b>${esc(a.champion)}</b>${a.line ? ` · ${esc(a.line.replace(/\s*\(Simulated\)/, ''))}` : ''}`}</span>${a.pending && a.season === L.season ? `<a class="ps-live" href="#home" data-me-scroll=".ltr">See the live table →</a>` : `<span class="ps-x">${TOUCH ? 'Tap' : 'Click'} for the final table, every week and records</span>`}</summary><div class="ps-b">${
          a.pending
            ? ''
            : seasonReview(
                a,
                ((H[a.season] || {}).table || []).map(x => x.name)
              )
        }${histHTML(H[a.season], !a.pending)}</div></details>`
    )
    .join('');
  const asw = `<div class="seg2" role="tablist"><button data-av="champs" class="${S.av !== 'trophy' ? 'on' : ''}">Champions</button><button data-av="trophy" class="${S.av === 'trophy' ? 'on' : ''}">Trophy room</button></div>`;
  if (S.av === 'trophy') return `<div class="stack" style="gap:28px">${asw}${trophyRoom()}</div>`;
  if (S.av === 'power' && !BDC_ARCHIVED.power) return `<div class="stack" style="gap:28px">${powerPage()}</div>`;
  return `<div class="stack" style="gap:32px">${asw}${champs ? `<section style="display:flex;flex-direction:column;gap:18px"><div class="hoc"><h1 class="hoc-t">Hall of champions</h1>${Array.from({ length: 14 }, (_, k) => `<i style="left:${(k * 53) % 100}%;top:${(k * 37) % 100}%;animation-delay:${((k * 0.37) % 2.6).toFixed(2)}s;--z:${6 + ((k * 7) % 10)}px"></i>`).join('')}</div>${champs}</section>` : ''}${S.av === 'trophy' ? '' : ''}${past && S.av !== 'trophy' ? `<section style="display:flex;flex-direction:column;gap:12px"><h2 class="pg-t wk-t">Past seasons</h2>${past}</section>` : ''}${done ? '' : `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px"><div class="box" style="position:relative;overflow:hidden;padding:20px;border-color:var(--acc)"><span style="position:absolute;left:0;top:0;right:0;height:4px;background:var(--acc)"></span><span style="display:flex;justify-content:space-between"><span class="lbl">Season ${L.seasonNo || 1} · ${L.year || 2026}</span><span style="padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;background:color-mix(in srgb,var(--acc) 16%,transparent);color:var(--acc)">${done ? 'Finished' : N ? 'Live' : 'Up next'}</span></span><span style="display:block;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:24px;margin-top:10px">${esc(SEASON)}</span><span style="display:block;font-size:14px;color:var(--soft);margin-top:4px">${done ? `Champion: ${esc(L.champion)} · ${ptsW(ST[L.champion].pts)}` : N ? `Week ${N} of ${L.total || '?'}${L.sealed ? ` · Champion: ${esc(L.sealed)}, can't be caught` : standings[1] ? ` · ${esc(standings[0].name)} leads by ${standings[0].pts - standings[1].pts}` : ''}` : `Starts ${esc(L.start || 'soon')}`}</span></div></div>`}
${L.archive ? '' : `<section class="box" style="border-top:4px solid var(--acc);border-radius:18px;padding:56px 32px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px"><div style="font-size:12px;letter-spacing:.1em;font-weight:600;color:var(--acc)">GGPWDC</div><h2 style="font-size:34px">Still being written</h2><p style="margin:0;color:var(--soft);max-width:520px">The champion's card, the final table and the season story land here the moment the finale on 18 December is over.</p><a href="#home" style="margin-top:8px;padding:12px 18px;border-radius:10px;background:var(--acc);color:var(--acc-ink);font-weight:600">Go to the live table</a></section>`}</div>`;
}
function rules() {
  const row = (l, v, d) => `<div class="rl-r"><b>${l}</b><span>${d}</span><i>${v}</i></div>`;
  const st = (x, d) => `<div class="rl-s"><span class="rl-c">${chipHTML(x, 'rules')}</span><span>${d}</span></div>`;
  return `<div class="rl">${clubSeg('rules')}<h1 class="pg-t pg-deck">Rules</h1>${rulesGraphic()}${howItWorks()}${rulesSettled()}${attRules()}
${(() => {
  const R =
    L.rules && L.rules.length
      ? L.rules
      : [
          [
            'How a week works',
            'We warm up with a side game (Follow the leader, Halve it or Killer), then play the main game: 301 or 501, double out. Your place for the week comes from how many games you win.'
          ],
          [
            'Ties',
            'You have to win at least one game to finish 1st. Ties for 1st, 2nd or 3rd are settled on the spot with a bull-off or a play-off. No draws, no excuses.'
          ],
          [
            'The season',
            'Three seasons a year, and everyone starts on zero. Play any week you can and join any time. Whoever is top of the table after the last week wins. There’s no final, so nobody loses out for missing one week. The champion gets the trophy and the season logo on their card for good.'
          ]
        ];
  const pt = (L.points || []).map((v, i) => (v == null ? [5, 3, 2, 1, 1, 1][i] : v));
  const pts = `<section><h2>Points</h2><div class="rl-t">${row('1st', pt[0] ?? 5, 'Plus the weekly trophy')}${row('2nd', pt[1] ?? 3, 'So close')}${row('3rd', pt[2] ?? 2, 'On the podium')}${row('Everyone else', pt[3] ?? 1, 'Turn up, throw one dart, get a point.')}</div>
<div class="rl-t" style="margin-top:10px">${row('Top score', '+' + (pt[4] ?? 1), 'Highest 3-dart visit of the week. Ties all get it.')}${row('Flair', '+' + (pt[5] ?? 1), 'Majority vote. Rare. Earn it.')}</div></section>`;
  return R.map(
    ([h, t], i) =>
      `<section><h2>${esc(h)}</h2>${String(t)
        .split(/\n+/)
        .map(x => `<p>${esc(x)}</p>`)
        .join('')}</section>`
  ).join('');
})()}
<section id="power"><h2>Club rating</h2><p>The <b class="rl-pw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>number</b> on every card, worked out like a chess (Elo) rating. Points show who had the best season. The club rating shows who is actually the best player right now.</p>
<p>Every week, each player you finish above counts as a win against them, and each one you finish below counts as a loss. A win against someone rated higher than you earns more; a loss to someone rated lower costs more. Beating the top player is worth a lot, beating the bottom player barely moves it.</p>
<div class="rl-t">${row('Start', '1000', 'Everyone begins here')}${row('One week', '±48', 'The most it can move in a week')}${row('New season', 'Kept', 'It never resets')}${row('Missed week', '±0', 'Not playing never costs you')}</div>
<h3 class="rl-h3">Titles</h3><div class="rl-t">${RATING_TITLES.map(([m, t], i) => row(t, i === RATING_TITLES.length - 1 ? 'Under ' + RATING_TITLES[i - 1][0] : m + (i ? '–' + (RATING_TITLES[i - 1][0] - 1) : '+'), ['The very best', 'Pushing for the title', 'Holding your own', 'Getting there', 'Everyone starts somewhere'][i])).join('')}</div>
<p>An <b>upset</b> is finishing above someone rated at least 100 higher. The biggest one each week is called out on Results, and an upset of 150 or more earns the <b>Upset special</b> trophy.</p></section>
<section><h2>Stickers</h2><p class="rl-m">No points, just bragging rights. Or shame.</p><div class="rl-g">
${st({ kind: 'flame', label: 'STREAK', n: 2, plain: true }, 'Two or more wins in a row')}${st({ kind: 'clutch', label: 'CLUTCH' }, 'Won a tiebreak')}${st({ kind: 'paper', label: '180' }, 'Hit a 180')}${st({ kind: 'paper', label: 'FLAIR' }, 'Won the flair point')}${st({ kind: 'holo', label: 'BEST AVG' }, 'Best average of the week')}${st({ kind: 'shard', label: '50+ AVG' }, 'Averaged 50 or more')}${st({ kind: 'ton', label: 'TON CLUB' }, 'Three or more 100+ visits')}${st({ kind: 'bull', label: 'BULLSEYE' }, 'Checked out on the bull')}${st({ kind: 'paper', label: 'NEW' }, 'First week in the league')}${st({ kind: 'spoon', label: 'WOODEN SPOON' }, '<b>Wooden spoon</b>: lowest average of the week')}
</div></section>${INSTALLED ? '' : `<section><h2>On your phone</h2><div class="inst"><img src="assets/icon-192.png?v=club1" alt=""><p style="flex:1 1 220px;margin:0">Put the league on your home screen. It opens full screen like an app, no browser bars.</p><button class="btn" data-install>Add to home screen</button></div></section>`}</div>`;
}

const INSTALLED = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let INSTALL_EVT = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  INSTALL_EVT = e;
});
document.addEventListener('click', e => {
  if (!e.target.closest('[data-install]')) return;
  if (INSTALL_EVT) {
    INSTALL_EVT.prompt();
    INSTALL_EVT = null;
    return;
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  toast(
    ios ? 'Tap the Share button, then “Add to Home Screen”.' : 'Open your browser menu (⋮), then “Add to Home screen” or “Install app”.'
  );
});
/* back link: the page you came from (owner, 6 Dec), not always the Deck */
let PLP_FROM = '';
addEventListener('hashchange', e => {
  try {
    const o = new URL(e.oldURL).hash || '#home';
    if (!/^#player\//.test(o)) PLP_FROM = o;
  } catch (_) {}
});
function plpBack() {
  const h = PLP_FROM || '#deck',
    k = h.replace(/^#/, '').split(/[\/-]/)[0];
  const nm =
    {
      home: 'Home',
      '': 'Home',
      nights: 'Results',
      week: 'Results',
      deck: 'The Deck',
      rules: 'Rules',
      archive: 'Archive',
      compare: 'Compare',
      wrapped: 'Season wrapped'
    }[k] || 'Back';
  return `<a class="plp-back" href="${esc(h)}">← ${nm}</a>`;
}
