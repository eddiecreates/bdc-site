/* ---------- league maths ---------- */
const P = [];
L.nights.forEach(n =>
  n.r.forEach(r => {
    if (P.indexOf(r.p) < 0) P.push(r.p);
  })
);
const N = L.nights.length,
  last = L.nights[N - 1] || { n: 0, r: [], games: [], head: '' };
const tableAt = k => {
  const t = {};
  L.nights.slice(0, k).forEach(n =>
    n.r.forEach(r => {
      const x = t[r.p] || (t[r.p] = { name: r.p, pts: 0, played: 0, wins: 0, bonus: 0 });
      x.pts += r.tot;
      x.played++;
      if (r.f === 1) x.wins++;
      x.bonus += (r.tv || 0) + (r.fp || 0);
    })
  );
  return Object.keys(t)
    .map(q => t[q])
    .sort(
      (a, b) =>
        b.pts - a.pts ||
        b.wins - a.wins ||
        a.played - b.played ||
        (window.__pwrAt ? window.__pwrAt(k, b.name) - window.__pwrAt(k, a.name) : 0)
    );
};
/* Hand-awarded trophies: things that happened but never made the sheet (owner says, we add a line). A Maximum also counts as
   a Ton-forty and a Ton up, and as a 180 in that season's tally. */
const BDC_MANUAL_TROPHIES = [{ p: 'Willy', id: 'max', season: 'GGPWDC', when: 'GGPWDC · witnessed, not logged' }];
const ST = {};
P.forEach(p => {
  const rs = [];
  L.nights.forEach(n => {
    const r = n.r.find(x => x.p === p);
    if (r) rs.push(Object.assign({ n: n.n }, r));
  });
  const sum = k => rs.reduce((a, r) => a + (r[k] || 0), 0);
  ST[p] = {
    name: p,
    nick: (L.nicks[p] || '[NICKNAME]').toUpperCase(),
    rs,
    played: rs.length,
    wins: rs.filter(r => r.f === 1).length,
    pts: sum('tot'),
    avg: (() => {
      const a = rs.filter(r => r.avg != null);
      return (a.length ? a.reduce((x, r) => x + r.avg, 0) / a.length : 0).toFixed(1);
    })(),
    t180: sum('t180'),
    b26: sum('b26'),
    ton: sum('ton'),
    best: Math.max(...rs.map(r => r.v || 0)),
    co: Math.max(...rs.map(r => r.co || 0)),
    first: rs[0].n,
    ppn: (sum('tot') / rs.length).toFixed(2),
    bestNight: Math.max(...rs.map(r => r.tot))
  };
});
BDC_MANUAL_TROPHIES.forEach(m => {
  if (m.id === 'max' && m.season === L.season && ST[m.p]) ST[m.p].t180 = (ST[m.p].t180 || 0) + 1;
}); // a hand-awarded 180 counts in this season's tally
let SHINY = (() => {
  const q = new URLSearchParams(location.search).get('shiny');
  if (q !== null) return P.find(p => p.toLowerCase() === q.toLowerCase()) || P[Math.floor(Math.random() * P.length)];
  return P.length && Math.random() < 1 / 100 ? P[Math.floor(Math.random() * P.length)] : null;
})();
const standings = tableAt(N).map((s, i) => Object.assign({ rank: i + 1 }, s));
standings.forEach(s => {
  const o = standings.filter(x => x.name !== s.name).sort((a, b) => Math.abs(a.pts - s.pts) - Math.abs(b.pts - s.pts))[0];
  ST[s.name].rival = o ? o.name : '—';
  ST[s.name].rank = s.rank;
});
const streakOf = p => {
  let c = 0;
  for (let i = N - 1; i >= 0; i--) {
    const r = L.nights[i].r.find(x => x.p === p);
    if (!r) continue;
    if (r.f === 1) c++;
    else break;
  }
  return c;
};
const byAvg = last.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg),
  spoon = byAvg[0] || {};
const placeLabel = f => (f === 1 ? 'Won' : f === 2 ? '2nd' : f === 3 ? '3rd' : f + 'th');
const BOUNTY = (() => {
  const out = [],
    cum = {};
  L.nights.forEach((n, k) => {
    const set = new Set();
    if (k > 0) {
      const mx = Math.max(...Object.values(cum)),
        leaders = Object.keys(cum).filter(q => cum[q] === mx),
        here = n.r.filter(r => leaders.includes(r.p));
      if (here.length) {
        const lf = Math.min(...here.map(r => r.f));
        n.r.forEach(r => {
          if (!leaders.includes(r.p) && r.f < lf) set.add(r.p);
        });
      }
    }
    out.push(set);
    n.r.forEach(r => (cum[r.p] = (cum[r.p] || 0) + r.tot));
  });
  return out;
})();
const stickersFor = p => {
  const lr = last.r.find(x => x.p === p),
    s = streakOf(p),
    out = [];
  if (L.champion === p) out.push({ kind: 'champ', label: 'CHAMPION' });
  if (s >= 2) out.push({ kind: 'flame', label: String(s) });
  if (L.full && lr && lr.avg >= 50) out.push({ kind: 'shard', label: '50+ AVG' });
  if (L.full && lr && lr.bull) out.push({ kind: 'bull', label: 'BULLSEYE' });
  if (L.full && lr && lr.ton >= 3) out.push({ kind: 'ton', label: 'TON CLUB' });
  if (lr && lr.t180 > 0) out.push({ kind: 'paper', label: lr.t180 > 1 ? '180 ×' + lr.t180 : '180' });
  if (lr && last.flair === p) out.push({ kind: 'paper', label: 'FLAIR' });
  if (L.full && lr && lr.p === spoon.p) out.push({ kind: 'spoon', label: 'WOODEN SPOON' });
  if (ST[p].first === N && N > 1 && (L.veterans || []).indexOf(p) < 0) out.push({ kind: 'paper', label: 'NEW' });
  if (lr && (last.hiAvg ? last.hiAvg.p === p : L.full && byAvg.length && byAvg[byAvg.length - 1].p === p))
    out.push({ kind: 'holo', label: 'BEST AVG' });
  if ((last.games || []).some(g => g.t === 'Tiebreak' && g.w === p)) out.push({ kind: 'clutch', label: 'CLUTCH' });
  if (N && BOUNTY[N - 1] && BOUNTY[N - 1].has(p)) out.push({ kind: 'bounty', label: 'BOUNTY' });
  return out;
};
const hsh = t => {
  let x = 7;
  for (const ch of String(t)) x = (x * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(x);
};
const collectionOf = p => {
  let best = 0,
    cur = 0;
  L.nights.forEach(n => {
    const r = n.r.find(x => x.p === p);
    if (!r) return;
    if (r.f === 1) {
      cur++;
      best = Math.max(best, cur);
    } else cur = 0;
  });
  const rs = ST[p].rs,
    cfl = L.flairCounts ? L.flairCounts[p] || 0 : L.nights.filter(n => n.flair === p).length;
  let sp = 0;
  if (L.full)
    L.nights.forEach(n => {
      const s = n.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0];
      if (s && s.p === p) sp++;
    });
  return [
    { kind: 'flame', label: 'BEST STREAK', n: best >= 2 ? best : 0, plain: true },
    { kind: 'shard', label: '50+ AVG', n: L.full ? rs.filter(r => r.avg >= 50).length : 0 },
    { kind: 'bull', label: 'BULLSEYE', n: L.full ? rs.filter(r => r.bull).length : 0 },
    { kind: 'ton', label: 'TON CLUB', n: L.full ? rs.filter(r => r.ton >= 3).length : 0 },
    { kind: 'paper', label: '180', n: rs.reduce((a, r) => a + (r.t180 || 0), 0) },
    { kind: 'paper', label: 'FLAIR', n: cfl },
    { kind: 'spoon', label: 'SPOON', n: sp },
    { kind: 'clutch', label: 'CLUTCH', n: HAS_GAMES ? tbWins(p) : 0 }
  ]
    .concat([{ kind: 'bounty', label: 'BOUNTY', n: BOUNTY.filter(b => b.has(p)).length }])
    .concat(
      ((L.titles || {})[p] || []).map(t => {
        const sn = (((L.cz || {}).seasons || []).find(x => x.name === t) || {}).no;
        return { kind: 'title', label: (sn ? 'S' + sn : t) + ' CHAMP', n: 1 };
      })
    )
    .filter(x => x.n > 0);
};
const cardOf = p => {
  const s = ST[p],
    tally = n => String(n || 0);
  /* card back (owner, 10 Dec): seven stats that tell the story, then the player's darts like a TV graphic */
  const kit = (L.kit || {})[p] || {},
    pwr = PWR[p] ? PWR[p].r : '—';
  const stats = (
    L.full
      ? [
          ['Week wins', s.wins],
          ['Average', s.avg || '—'],
          ['Best visit', s.best || '—'],
          ['Best checkout', s.co || '—'],
          ['180s · 100+', `${tally(s.t180)} · ${tally(s.ton)}`],
          ['Power rating', pwr],
          ['Rival', s.rival]
        ]
      : [
          ['Week wins', s.wins],
          ['Podiums', s.rs.filter(r => r.f && r.f <= 3).length],
          ['Points per week', s.ppn],
          ['Best week', s.bestNight + ' pts'],
          ['Weeks played', s.played],
          ['Power rating', pwr],
          ['Rival', s.rival]
        ]
  ).concat([
    ['Darts', kit.darts || '–'],
    ['Weight', kit.weight ? kit.weight + 'g' : '–']
  ]);
  const vals = s.rs.map(r => (L.full ? r.avg : r.tot)),
    mx = Math.max(...vals, 1),
    mn = L.full ? Math.min(...vals) - 2 : 0;
  const spark = vals
    .map((v, i) => `${((i * 100) / Math.max(1, vals.length - 1)).toFixed(1)},${(24 - ((v - mn) / Math.max(1, mx - mn)) * 22).toFixed(1)}`)
    .join(' ');
  return Object.assign({ img: '', maskCls: '' }, IMAGES[p] || {}, {
    name: p,
    nick: s.nick,
    rank: s.rank,
    pts: s.pts,
    stats,
    spark,
    pwr: PWR[p],
    shiny: p === SHINY,
    collection: collectionOf(p),
    stickers: stickersFor(p).map(st => Object.assign({}, st, { rot: (hsh(p + st.label) % 15) - 7 }))
  });
};
/* power rating: Elo across every season. Each week every pair who played is a mini match (higher finish wins, same finish halves);
   beating someone rated above you earns more. Everyone starts at 1000; one week moves a rating by 48 at most. */
const PWR_AKA = { Will: 'Willy', Ange: 'Anj' }; /* same person under another name: keep one rating */
const PWR_WEEKS = []; /* ratings after each week of this season, for the race chart */
const PWR = (() => {
  const R = {},
    before = {},
    games = {},
    hist = {},
    pk = {},
    SN = new Map();
  const hs = Object.values(L.history || {})
    .filter(h => h && Array.isArray(h.nights) && h.nights.some(n => n.r))
    .sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  hs.forEach(h => h.nights.forEach(n => SN.set(n, h.seasonNo)));
  const weeks = hs.length ? hs.flatMap(h => h.nights.slice().sort((a, b) => a.n - b.n)) : L.nights || [];
  const snaps = [];
  weeks.forEach(n => {
    snaps.push(Object.assign({}, R));
    const rs = (n.r || []).filter(r => r && r.p && r.f != null && r.f !== '').map(r => ({ p: PWR_AKA[r.p] || r.p, f: r.f }));
    if (rs.length < 2) return;
    const k = 48 / (rs.length - 1),
      d = {};
    rs.forEach(r => {
      if (R[r.p] == null) R[r.p] = 1000;
      before[r.p] = R[r.p];
      d[r.p] = 0;
    });
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i],
          b = rs[j],
          e = 1 / (1 + Math.pow(10, (R[b.p] - R[a.p]) / 400)),
          sc = +a.f < +b.f ? 1 : +a.f === +b.f ? 0.5 : 0;
        d[a.p] += k * (sc - e);
        d[b.p] -= k * (sc - e);
      }
    rs.forEach(r => {
      R[r.p] += d[r.p];
      games[r.p] = (games[r.p] || 0) + 1;
      (hist[r.p] || (hist[r.p] = [1000])).push(Math.round(R[r.p]));
      const v = Math.round(R[r.p]);
      if (!pk[r.p] || v > pk[r.p].v) pk[r.p] = { v, s: SN.get(n) || L.seasonNo || 1, w: n.n };
    });
    snaps[snaps.length - 1] = Object.assign({}, R);
  });
  const NW = (L.nights || []).length;
  PWR_WEEKS.push(...snaps.slice(-NW));
  PWR_WEEKS.pre = Object.assign({}, snaps[snaps.length - NW - 1] || {});
  const out = {};
  Object.keys(R)
    .sort((a, b) => R[b] - R[a])
    .forEach((p, i) => {
      out[p] = {
        r: Math.round(R[p]),
        d: Math.round(R[p] - before[p]),
        rank: i + 1,
        n: games[p],
        h: hist[p] || [1000],
        of: Object.keys(R).length,
        pk: pk[p] || { v: Math.round(R[p]), s: L.seasonNo || 1, w: 0 }
      };
    });
  Object.keys(PWR_AKA).forEach(a => {
    if (out[PWR_AKA[a]]) out[a] = out[PWR_AKA[a]];
  });
  return out;
})();
window.__pwrAt = (k, p) => {
  const o = PWR_WEEKS[k - 1] || {},
    v = o[PWR_AKA[p] || p];
  return v == null ? 1000 : v;
};
{
  const tb = tableAt(N),
    ord = new Map(tb.map((t, i) => [t.name, i]));
  standings.sort((a, b) => ord.get(a.name) - ord.get(b.name));
  standings.forEach((x, i) => (x.rank = i + 1));
} /* the table was made before the ratings existed: settle exact ties now */
const PWR_TIP =
  'A skill rating across every season. Each week, finishing above someone counts as a win against them, below as a loss. Beating higher-rated players earns more. Everyone starts at 1000 and one week moves it 48 at most.';
function pwrSec(p) {
  const x = PWR[p];
  if (!x) return '';
  const h = x.h,
    mx = Math.max(...h, 1000),
    mn = Math.min(...h, 1000),
    sp = Math.max(1, mx - mn),
    W = 100,
    Hh = 34;
  const pt = (v, i) => `${((i * W) / Math.max(1, h.length - 1)).toFixed(1)},${(2 + ((mx - v) / sp) * (Hh - 4)).toFixed(1)}`;
  const line = h.map(pt).join(' '),
    base = (2 + ((mx - 1000) / sp) * (Hh - 4)).toFixed(1),
    peak = Math.max(...h);
  return `<div class="pw-sec"><button class="pw-q" type="button" aria-expanded="false" aria-label="What is the power rating?"><i class="pw-qi" aria-hidden="true">?</i><span class="pw-tip" role="tooltip">${PWR_TIP}</span></button>
<div class="pw-top"><div class="pw-v"><small>Power rating</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${x.r}</b></div>
<div class="pw-m"><span><i>${ordn(x.rank)}</i> of ${x.of}</span><span class="${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : ''}">${x.d > 0 ? '▲ ' + x.d : x.d < 0 ? '▼ ' + Math.abs(x.d) : 'No change'}<em> last week</em></span><span>Peak <i>${x.pk.v}</i>${x.pk.w ? `<em> · S${x.pk.s} wk ${x.pk.w}</em>` : ''}</span></div></div>
<svg class="pw-g" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="#3A404C" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<div class="pw-ax"><span>Start · 1000</span><span>${x.n} week${x.n === 1 ? '' : 's'} played</span><span>Now</span></div></div>`;
}
/* how much a player's power moved in a week of this season (index into L.nights): +⚡12 */
function pwrChg(p, ix) {
  if (typeof PWR_WEEKS === 'undefined' || ix < 0 || !PWR_WEEKS[ix] || !L.nights[ix] || !L.nights[ix].r.some(r => r.p === p)) return '';
  const key = PWR_AKA[p] || p,
    a = (ix ? PWR_WEEKS[ix - 1] : PWR_WEEKS.pre || {})[key],
    b = PWR_WEEKS[ix][key],
    d = Math.round((b == null ? 1000 : b) - (a == null ? 1000 : a));
  if (!d) return '';
  return `<span class="pdl ${d > 0 ? 'up' : 'dn'}" title="Power rating ${d > 0 ? 'up' : 'down'} ${Math.abs(d)} this week">${d > 0 ? '+' : '−'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${Math.abs(d)}</span>`;
}
/* power table on Home: everyone in this season's table, ranked by power rating */
function pwrTable() {
  if (!N || typeof PWR_WEEKS === 'undefined') return '';
  const key = p => PWR_AKA[p] || p,
    at = (k, p) => {
      const o = PWR_WEEKS[k] || {};
      return o[key(p)] == null ? 1000 : Math.round(o[key(p)]);
    };
  const win = Math.min(10, N),
    need = Math.ceil((win * 5) / 10),
    recent = L.nights.slice(-win),
    got = p => recent.filter(n => n.r.some(r => r.p === p)).length;
  const winP = Math.min(10, N - 1),
    needP = Math.ceil((winP * 5) / 10),
    gotP = p => L.nights.slice(Math.max(0, N - 1 - winP), N - 1).filter(n => n.r.some(r => r.p === p)).length;
  const all = standings.map(s => s.name),
    now = p => (PWR[p] ? PWR[p].r : 1000),
    was = p => (N > 1 ? at(N - 2, p) : 1000);
  const ps = all.filter(p => got(p) >= need),
    out = all.filter(p => got(p) < need).sort((a, b) => now(b) - now(a));
  const rk = ps.slice().sort((a, b) => now(b) - now(a)),
    rkPrev = all.filter(p => N > 1 && gotP(p) >= needP).sort((a, b) => was(b) - was(a));
  const raw = (k, p) => {
    const o = k < 0 ? PWR_WEEKS.pre || {} : PWR_WEEKS[k] || {};
    return o[key(p)] == null ? 1000 : o[key(p)];
  };
  const rows = rk
    .map((p, i) => {
      const d = N > 1 ? Math.round(raw(N - 1, p) - raw(N - 2, p)) : 0,
        pi = rkPrev.indexOf(p),
        mv = N > 1 && pi > -1 ? pi - i : 0,
        x = PWR[p];
      const ser = PWR_WEEKS.slice(0, N).map((_, k) => at(k, p)),
        mx = Math.max(...ser),
        mn = Math.min(...ser),
        sp = Math.max(8, mx - mn);
      const line = ser
        .map(
          (v, k) =>
            `${((k * 60) / Math.max(1, ser.length - 1)).toFixed(1)},${(2 + ((mx - v) / sp) * 18 + ((sp - (mx - mn)) / sp) * 9).toFixed(1)}`
        )
        .join(' ');
      return `<div class="pwr ${i < 3 ? 'pt' + (i + 1) : ''}" data-open="${esc(p)}" role="button" tabindex="0" aria-label="${esc(p)}, power ${now(p)}, ${ordn(i + 1)}" style="--d:${120 + i * 45}ms">
<span class="p">${i + 1}</span><span class="n">${esc(p)}${mv > 0 ? `<em class="up">▲${mv}</em>` : mv < 0 ? `<em class="dn">▼${-mv}</em>` : ''}</span>
<svg class="sp" viewBox="0 0 60 22" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<span class="d ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : '±0'}</span><span class="pk hsm">${x ? x.pk.v : 1000}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`;
    })
    .join('');
  const outRows = out
    .map((p, i) => {
      const k = need - got(p);
      return `<div class="pwr pwr-out" data-open="${esc(p)}" role="button" tabindex="0" aria-label="${esc(p)}, not ranked, needs ${k} more week${k > 1 ? 's' : ''}" style="--d:${120 + (rk.length + i) * 45}ms"><span class="p">–</span><span class="n">${esc(p)}</span><span class="pwo">Needs ${k} more week${k > 1 ? 's' : ''}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`;
    })
    .join('');
  return `<section class="pwt"><div class="pwt-h"><div><h2 class="pg-t wk-t">Power table</h2><div class="kick" style="margin-top:10px">Who's actually best right now · ranked among players with ${need} of the last ${win} weeks</div></div><a class="pwt-q" href="#rules" onclick="setTimeout(()=>{const e=document.getElementById('power');e&&e.scrollIntoView({behavior:'smooth'})},120)">How it works</a></div>
<div class="pwt-l"><div class="pwr pwr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="sp">Season</span><span class="d">Week</span><span class="pk hsm">Peak</span><span class="r">Power</span></div>${rows}${outRows ? `<div class="pwo-h">Not ranked: played fewer than ${need} of the last ${win} weeks</div>${outRows}` : ''}</div></section>`;
}

/* the power rating "?" stays open until its × is tapped, so there's time to read it (owner, 7 Dec) */
document.addEventListener('click', e => {
  const q = e.target.closest && e.target.closest('.pw-q');
  if (!q || e.target.closest('.pw-tip')) return;
  const on = !q.classList.contains('on');
  q.classList.toggle('on', on);
  q.setAttribute('aria-expanded', String(on));
  q.setAttribute('aria-label', on ? 'Close the explanation' : 'What is the power rating?');
  q.querySelector('.pw-qi').textContent = on ? '×' : '?';
});
