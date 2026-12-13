/* ---------- Power (owner, 13 Dec 2026): the power ranking lives in Club (its own tab) and in a pop-up from the
   career page's "1st of 10". Home is the league table only. ---------- */
/* the ranking runs on the last 10 weeks played across every season (PWR_ALL), so it stays up between seasons
   and Season 2 opens with someone as the top-rated player (owner, 13 Dec 2026) */
function pwrTable() {
  if (typeof PWR_ALL === 'undefined' || !PWR_ALL.length) return '';
  const T = PWR_ALL.length,
    win = Math.min(10, T),
    need = Math.ceil((win * 5) / 10),
    winP = Math.min(10, T - 1),
    needP = Math.ceil((winP * 5) / 10);
  const cnt = (from, to, p) => PWR_ALL.slice(from, to).filter(w => w.ps.includes(p)).length,
    got = p => cnt(T - win, T, p),
    gotP = p => cnt(T - 1 - winP, T - 1, p),
    at = (k, p) => (k < 0 || PWR_ALL[k].r[p] == null ? 1000 : PWR_ALL[k].r[p]),
    now = p => Math.round(at(T - 1, p)),
    was = p => at(T - 2, p);
  // canonical names (Willy, Anj); open the name this season uses if it's the old one
  const nm = p => Object.keys(PWR_AKA).find(a => PWR_AKA[a] === p && (standings || []).some(s => s.name === a)) || p;
  const all = [...new Set(PWR_ALL.flatMap(w => w.ps))];
  const rk = all.filter(p => got(p) >= need).sort((a, b) => now(b) - now(a)),
    out = all
      .filter(p => got(p) < need && cnt(Math.max(0, T - 20), T, p))
      .sort((a, b) => now(b) - now(a)),
    rkPrev = T > 1 ? all.filter(p => gotP(p) >= needP).sort((a, b) => was(b) - was(a)) : [];
  const lw = PWR_ALL[T - 1],
    left = N ? Math.max(0, (L.total || N) - N) : L.total || 0;
  const rows = rk
    .map((p, i) => {
      const d = T > 1 && lw.ps.includes(p) ? Math.round(at(T - 1, p) - at(T - 2, p)) : 0,
        pi = rkPrev.indexOf(p),
        mv = T > 1 && pi > -1 ? pi - i : 0,
        x = PWR[p];
      const ser = PWR_ALL.slice(T - win).map((_, k) => at(T - win + k, p)),
        mx = Math.max(...ser),
        mn = Math.min(...ser),
        sp = Math.max(8, mx - mn);
      const line = ser
        .map(
          (v, k) =>
            `${((k * 60) / Math.max(1, ser.length - 1)).toFixed(1)},${(2 + ((mx - v) / sp) * 18 + ((sp - (mx - mn)) / sp) * 9).toFixed(1)}`
        )
        .join(' ');
      return `<div class="pwr ${i < 3 ? 'pt' + (i + 1) : ''}" data-open="${esc(nm(p))}" role="button" tabindex="0" aria-label="${esc(p)}, power ${now(p)}, ${ordn(i + 1)}" style="--d:${120 + i * 45}ms">
<span class="p">${i + 1}</span><span class="n">${esc(p)}${mv > 0 ? `<em class="up">▲${mv}</em>` : mv < 0 ? `<em class="dn">▼${-mv}</em>` : ''}</span>
<svg class="sp" viewBox="0 0 60 22" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
<span class="d ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' + d : d < 0 ? '−' + Math.abs(d) : '±0'}</span><span class="pk hsm">${x ? x.pk.v : 1000}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`;
    })
    .join('');
  const outRows = out
    .map((p, i) => {
      const k = need - got(p),
        // more weeks than the season has left: they can't get ranked this season
        msg = k > left ? 'Next season' : `Needs ${k} more week${k > 1 ? 's' : ''}`;
      return `<div class="pwr pwr-out" data-open="${esc(nm(p))}" role="button" tabindex="0" aria-label="${esc(p)}, not ranked, ${msg.toLowerCase()}" style="--d:${120 + (rk.length + i) * 45}ms"><span class="p">–</span><span class="n">${esc(p)}</span><span class="pwo">${msg}</span><span class="r"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${now(p)}</span></div>`;
    })
    .join('');
  const asOf = N ? '' : ` · as of Season ${lw.s}, week ${lw.w}`;
  return `<section class="pwt"><div class="pwt-h"><div><h1 class="pg-t pg-deck">Power rankings</h1><div class="kick" style="margin-top:10px">Who's actually best right now · ranked among players with ${need} of the last ${win} weeks${asOf}</div></div><a class="pwt-q" href="#rules" onclick="setTimeout(()=>{const e=document.getElementById('power');e&&e.scrollIntoView({behavior:'smooth'})},120)">How it works</a></div><p class="pw-why">Power rates who you beat, not how many points you score: finishing above strong players lifts it most, and losing to lower-rated players drops it, even in a good week. It carries over from season to season.</p>
<div class="pwt-l"><div class="pwr pwr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="sp">Last ${win}</span><span class="d">Week</span><span class="pk hsm">Peak</span><span class="r">Power</span></div>${rows}${outRows ? `<div class="pwo-h">Not ranked: played fewer than ${need} of the last ${win} weeks</div>${outRows}` : ''}</div></section>`;
}

function pkRise() {
  if (typeof PWR_WEEKS === 'undefined' || N < 2 || typeof standings === 'undefined') return '';
  const k = Math.min(4, N - 1),
    key = p => PWR_AKA[p] || p,
    at = (i, p) => {
      const o = PWR_WEEKS[i] || {};
      return o[key(p)] == null ? 1000 : o[key(p)];
    };
  const played = p => L.nights.slice(N - k).some(n => n.r.some(r => r.p === p));
  const ups = standings
    .map(s => s.name)
    .filter(played)
    .map(p => ({ p, d: Math.round(at(N - 1, p) - at(N - 1 - k, p)), now: Math.round(at(N - 1, p)) }))
    .filter(x => x.d > 0)
    .sort((a, b) => b.d - a.d)
    .slice(0, 3);
  if (!ups.length) return '';
  return `<div class="pkp-rise"><small>On the rise</small><em>Power gained, last ${k} week${k > 1 ? 's' : ''}</em>${ups.map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 1}</i><span>${esc(x.p)}<em>now ${x.now}</em></span><b>+${x.d}</b></div>`).join('')}</div>`;
}
function peakPowerHTML() {
  const seen = new Set(),
    pk = Object.keys(PWR)
      .filter(p => !PWR_AKA[p])
      .map(p => ({ p, ...PWR[p].pk }))
      .filter(x => x.w)
      .sort((a, b) => b.v - a.v)
      .slice(0, 6);
  if (!pk.length) return '';
  const t = pk[0];
  return `<section class="pkp"><div><h2 class="pg-t wk-t">Peak power</h2><div class="kick" style="margin-top:10px">The highest power rating anyone has ever reached</div></div>
<div class="pkp-g pkp-3"><div class="pkp-top" data-open="${esc(t.p)}"><div class="pkp-tx"><small>Highest power ever</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${t.v}</b><span>${esc(t.p)} · Season ${t.s}, week ${t.w}</span></div>${ST[t.p] ? `<div class="pkp-card">${cardHTML(cardOf(t.p), 132, { compact: true })}</div>` : ''}</div>${pkRise()}
<div class="pkp-l">${pk
    .slice(1)
    .map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 2}</i><span>${esc(x.p)}<em>S${x.s} · wk ${x.w}</em></span><b>${x.v}</b></div>`)
    .join('')}</div></div></section>`;
}

function powerPage() {
  return `<div class="pwp-page">${pwrTable()}<div class="pk-under">${peakPowerHTML()}</div></div>`;
}
/* the career page's rank opens the ranking in a pop-up, with that player's row marked */
function pwrPop(p) {
  document.getElementById('pwpop')?.remove();
  const box = document.createElement('div');
  box.id = 'pwpop';
  box.className = 'pwpop';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Power ranking');
  box.innerHTML = `<div class="pwpop-c"><button type="button" class="pwpop-x" aria-label="Close">×</button>${pwrTable()}<a class="pwpop-all" href="#archive" data-rv="power">Open in Club →</a></div>`;
  box.querySelectorAll('.pwr[data-open]').forEach(r => r.classList.toggle('pwr-me', r.dataset.open === p));
  const close = () => {
    box.remove();
    removeEventListener('keydown', key);
  };
  const key = e => e.key === 'Escape' && close();
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('.pwpop-x') || e.target.closest('.pwpop-all') || e.target.closest('.pwr[data-open]')) close();
  });
  addEventListener('keydown', key);
  document.body.appendChild(box);
  box.querySelector('.pwr-me')?.scrollIntoView({ block: 'center' });
  box.querySelector('.pwpop-x').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-pwr-pop]');
  if (b) pwrPop(b.dataset.pwrPop);
});
