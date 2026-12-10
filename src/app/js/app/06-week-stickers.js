/* ---------- week stickers: about the week just played, a fresh random mix each week ----------
   Priority (always first when they happen): 180, bullseye finish, flair, Bed & Breakfast (most 26s), top visit, highest average, best moment, shared points (two or more level on the week's top points). Then a seeded shuffle of the rest.
   Same mix for everyone that week. Phone shows 3, desktop 4. */
function weekStickers(w, max) {
  const r = (w && w.r) || [],
    ix = L.nights.findIndex(n => n.n === w.n),
    prev = ix > 0 ? L.nights.slice(0, ix) : [];
  const by = f => r.filter(f),
    names = a => a.map(x => x.p).joinAnd(),
    top = k => r.reduce((b, x) => ((x[k] || 0) > ((b && b[k]) || 0) ? x : b), null);
  const win = by(x => x.f === 1),
    w1 = win[0] || r[0] || { p: '', tot: 0 },
    P = [],
    N = [];
  const add = (pri, sh, o) => (pri ? P : N).push(Object.assign({ sh }, o));
  /* --- priority --- */
  const t180 = by(x => x.t180 > 0);
  if (t180.length) {
    const c = t180.reduce((a, x) => a + x.t180, 0);
    add(1, 'burst', { l: c > 1 ? `${c} maximums` : 'Maximum', v: '180!', n: names(t180) });
  }
  const bull = by(x => x.bull);
  if (bull.length) add(1, 'board', { l: 'Bullseye finish', t: names(bull), n: 'out on the bull' });
  const fl = w.flair || (by(x => x.fp > 0)[0] || {}).p;
  if (fl) add(1, 'glitter', { l: 'Flair point', t: fl, n: w.flairWhy || 'bonus point' });
  const b26 = by(x => x.b26 > 0);
  if (b26.length) {
    const hi = Math.max(...b26.map(x => x.b26)),
      most = b26.filter(x => x.b26 === hi),
      tot = b26.reduce((a, x) => a + x.b26, 0);
    add(1, 'egg', {
      l: 'Bed & Breakfast',
      v: hi,
      u: '×26',
      n: most.length > 1 ? `${names(most)}, level` : tot > hi ? `${most[0].p} · ${tot} served in all` : most[0].p
    });
  }
  const tv = w.top ? w.top : top('v') ? { v: top('v').v, p: top('v').p } : null;
  if (tv && tv.v) add(1, 'neon', { l: 'Top visit', v: tv.v, n: tv.p });
  const ha = w.hiAvg
    ? w.hiAvg
    : (() => {
        const a = r.filter(x => x.avg != null).sort((a, b) => b.avg - a.avg)[0];
        return a ? { v: a.avg, p: a.p } : null;
      })();
  if (ha && ha.v) add(1, 'lcd', { l: 'Highest average', v: ha.v, n: ha.p });
  if (w.moment) add(1, 'bubble', { l: 'Best moment', q: w.moment });
  /* --- the result --- */
  const second = by(x => x.f === 2),
    third = by(x => x.f === 3);
  const hiPts = Math.max(0, ...r.map(x => x.tot || 0)),
    level = by(x => x.tot === hiPts);
  if (level.length > 1) add(1, 'ticket', { l: 'Shared points', t: names(level), n: `level on ${hiPts} pts` });
  else if (second.length) {
    const d = w1.tot - second[0].tot;
    add(
      0,
      'ticket',
      d <= 1
        ? { l: 'Winning margin', t: 'By a whisker', n: `${w1.p} by ${d} pt` }
        : { l: 'Winning margin', v: d, u: 'pts', n: `${w1.p} over ${second[0].p}` }
    );
  }
  if (second.length) add(0, 'silver', { l: 'Runner-up', t: names(second), n: `${second[0].tot} pts this week` });
  if (win.length && second.length && third.length) add(0, 'pod', { pod: [second[0].p, win[0].p, third[0].p] });
  const gs = (w.games || []).filter(g => g.w && !/tie/i.test(g.t || ''));
  if (gs.length > 1) {
    const one = gs.every(g => g.w === gs[0].w);
    if (one) add(0, 'split', { l: 'Clean sweep', t: gs[0].w, n: gs.length === 2 ? 'won both games' : `won all ${gs.length}` });
  }
  const tb = (w.games || []).filter(g => g.w && (/tie/i.test(g.t || '') || g.tb));
  if (tb.length) add(0, 'zap', { l: 'Tiebreak', t: tb[0].w, n: tb[0].tb ? `took ${String(tb[0].tb).toLowerCase()}` : 'held their nerve' });
  /* --- the throwing --- */
  const co = top('co');
  if (co && co.co) add(0, 'check', { l: 'Best checkout', v: co.co, u: 'out', n: co.p });
  const tons = r.reduce((a, x) => a + (x.ton || 0), 0),
    tt = top('ton');
  if (tons) add(0, 'round', { l: 'Tons this week', v: tons, u: '×100+', n: tt && tt.ton > 1 ? `${tt.p} hit ${tt.ton}` : 'shared around' });
  /* --- form & stories --- */
  win.forEach(x => {
    let k = 1;
    for (let i = ix - 1; i >= 0; i--) {
      if (L.nights[i].r.some(y => y.p === x.p && y.f === 1)) k++;
      else break;
    }
    if (k > 1) add(0, 'flame', { l: 'Hot streak', v: k, u: 'in a row', n: x.p });
  });
  const ever = Object.values(L.history || {})
    .filter(h => h && h.season !== SEASON)
    .flatMap(h => h.nights || [])
    .concat(prev);
  win.forEach(x => {
    if (!ever.some(n => (n.r || []).some(y => y.p === x.p && y.f === 1)))
      add(0, 'confetti', { l: 'First win ever', t: x.p, n: 'pop the bubbly' });
  });
  if (ix > 0) {
    const a = tableAt(ix),
      b = tableAt(ix + 1),
      rk = (t, p) => t.findIndex(x => x.name === p);
    const cl = r.map(x => ({ p: x.p, d: rk(a, x.p) < 0 ? 0 : rk(a, x.p) - rk(b, x.p) })).sort((m, n) => n.d - m.d)[0];
    if (cl && cl.d > 0)
      add(0, 'arrow', { l: 'Climber', t: cl.p, n: `up ${cl.d} place${cl.d > 1 ? 's' : ''} · now ${ordn(rk(b, cl.p) + 1)}` });
  }
  const back = r
    .map(x => {
      let g = 0;
      for (let i = ix - 1; i >= 0; i--) {
        if (L.nights[i].r.some(y => y.p === x.p)) return { p: x.p, g };
        g++;
      }
      return { p: x.p, g: -1 };
    })
    .filter(x => x.g >= 2)
    .sort((a, b) => b.g - a.g)[0];
  if (back) add(0, 'post', { l: 'The return', t: back.p, n: `back after ${back.g} weeks` });
  if (typeof PWR_WEEKS !== 'undefined' && PWR_WEEKS[ix]) {
    const pre = PWR_WEEKS[ix - 1] || {},
      now = PWR_WEEKS[ix],
      key = p => (typeof PWR_AKA !== 'undefined' && PWR_AKA[p]) || p,
      rt = (o, p) => (o[key(p)] == null ? 1000 : o[key(p)]);
    const mv = r.map(x => ({ p: x.p, d: Math.round(rt(now, x.p) - rt(pre, x.p)) })).sort((a, b) => b.d - a.d)[0];
    if (mv && mv.d > 0) add(0, 'elec', { l: 'Power mover', v: '+' + mv.d, n: `${mv.p} · now ${Math.round(rt(now, mv.p))}` });
    /* upset of the week: the biggest rating gap where the lower-rated player finished above the higher-rated one */
    let up = null;
    r.forEach(a =>
      r.forEach(b => {
        const g = rt(pre, b.p) - rt(pre, a.p);
        if (+a.f < +b.f && g >= 40 && (!up || g > up.g)) up = { a: a.p, b: b.p, g };
      })
    );
    if (up) {
      const pc = Math.round(100 / (1 + Math.pow(10, up.g / 400)));
      add(0, 'sling', { l: 'Upset of the week', t: up.a, n: `beat ${up.b} · a ${pc}% shot` });
    }
  }
  const ones = by(x => x.tot === 1);
  if (ones.length)
    add(0, 'trophy', {
      l: 'Participation trophy',
      v: ones.length,
      u: ones.length > 1 ? 'players' : 'player',
      n: ones.length <= 2 ? names(ones) : 'took the 1 pt'
    });
  /* --- records (this season) --- */
  const rec = (() => {
    if (!prev.length) return null;
    const mx = k => Math.max(0, ...prev.flatMap(n => n.r.map(x => x[k] || 0)));
    if (w1.tot > mx('tot')) return ['Most points in a week', w1.tot, w1.p];
    if (tv && tv.v > mx('v')) return ['Highest visit', tv.v, tv.p];
    if (co && co.co > mx('co')) return ['Biggest checkout', co.co, co.p];
    const ma = Math.max(0, ...prev.flatMap(n => n.r.map(x => x.avg || 0)));
    if (ha && ha.v > ma && ma > 0) return ['Best average', ha.v, ha.p];
    if (r.length > Math.max(...prev.map(n => n.r.length))) return ['Biggest turnout', r.length, 'players'];
    return null;
  })();
  if (rec) add(0, 'stamp', { l: 'New record', v: rec[1], k: rec[0], n: rec[2] });
  /* --- seeded shuffle, priority first --- */
  let sd = ((L.seasonNo || 1) * 1009 + (w.n || 0) * 7919) % 2147483647 || 1;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = N.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [N[i], N[j]] = [N[j], N[i]];
  }
  const pick = P.concat(N).slice(0, max || 4);
  return pick.map((x, k) => wsHTML(x, k, Math.round((rnd() * 2 - 1) * 4))).join('');
}
function wsHTML(x, k, rot) {
  const inner = x.pod
    ? `<div class="ws-pd">${x.pod.map((p, i) => `<span class="pd${[2, 1, 3][i]}"><b style="--len:${Math.max(3, String(p).length)}">${esc(p)}</b><i>${[2, 1, 3][i]}</i></span>`).join('')}</div>`
    : x.rows
      ? `<div class="tk-l">${esc(x.l)}</div><div class="ws-rows">${x.rows.map(([g, p]) => `<span><i>${esc(g)}</i><b>${esc(p)}</b></span>`).join('')}</div>`
      : x.q
        ? `<div class="tk-l">${esc(x.l)}</div><div class="ws-q">“${esc(x.q)}”</div>`
        : `<div class="tk-l">${esc(x.l)}</div>${x.k ? `<div class="ws-k">${esc(x.k)}</div>` : ''}${x.v != null ? `<div class="tk-v">${esc(String(x.v))}${x.u ? `<small>${esc(x.u)}</small>` : ''}</div>` : `<div class="ws-t">${esc(x.t || '')}</div>`}${x.n ? `<div class="tk-n">${esc(x.n)}</div>` : ''}`;
  return `<div class="tk ws ws-${x.sh}" style="--r:${rot}deg;animation-delay:${200 + k * 110}ms"><div class="tk-b"></div>${inner}</div>`;
}
/* fill every sticker: the big number or name grows until it touches the edges (or the room left under the label) */
function wsFit(root) {
  (root || document).querySelectorAll('.ws').forEach(st => {
    if (!st.offsetWidth) return;
    const cs = getComputedStyle(st),
      W = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      H = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const big = st.querySelector('.tk-v,.ws-t'),
      q = st.querySelector('.ws-q');
    const rest = el =>
      [...st.children]
        .filter(c => c !== el && !c.classList.contains('tk-b') && getComputedStyle(c).position !== 'absolute')
        .reduce((a, c) => a + c.offsetHeight, 0);
    if (big) {
      big.style.setProperty('font-size', '100px', 'important');
      const w = big.scrollWidth || 1,
        h = big.offsetHeight || 1,
        room = Math.max(20, H - rest(big) - 4);
      big.style.setProperty('font-size', Math.max(14, Math.min((100 * W) / w, (100 * room) / h, 140)) + 'px', 'important');
    }
    if (q) {
      let f = 26;
      q.style.setProperty('font-size', f + 'px', 'important');
      const room = H - rest(q);
      while (f > 10 && (q.scrollHeight > room || q.scrollWidth > W)) {
        f -= 1;
        q.style.setProperty('font-size', f + 'px', 'important');
      }
    }
  });
}
(() => {
  let t = 0;
  const go = () => {
    cancelAnimationFrame(t);
    t = requestAnimationFrame(() => wsFit());
    setTimeout(() => wsFit(), 900);
  };
  new MutationObserver(m => {
    if (m.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && (n.matches('.ws') || (n.querySelector && n.querySelector('.ws'))))))
      go();
  }).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', go);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
})();

/* ===== Rivalries on the Compare tab (build/rivals.js, injected by polish.py) ===== */
/* every week ever played, oldest first, names merged (Will = Willy) */
const RV_TL = (() => {
  const hs = Object.values(L.history || {})
    .filter(h => h && Array.isArray(h.nights) && h.nights.some(n => n.r))
    .sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const has = hs.some(h => h.seasonNo === L.seasonNo || h.name === SEASON);
  const out = [];
  hs.forEach(h =>
    h.nights
      .slice()
      .sort((a, b) => a.n - b.n)
      .forEach(n =>
        out.push({
          s: h.seasonNo,
          n: n.n,
          r: (n.r || []).filter(r => r && r.p && r.f != null && r.f !== '').map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f }))
        })
      )
  );
  if (!has) L.nights.forEach(n => out.push({ s: L.seasonNo, n: n.n, r: n.r.map(r => ({ p: PWR_AKA[r.p] || r.p, f: +r.f })) }));
  return out;
})();
const rvKey = p => PWR_AKA[p] || p;
