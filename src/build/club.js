/* ---------- Club tab (owner, 7 Dec 2026): Rules, Trophy room and Hall of fame live together ----------
   The header and phone tab bar say Club (still #rules). Results is just this season now.
   Trophy room: one row per trophy, rarest first, with the faces of everyone who has it (tap a row for names and dates).
   Player pages: a Trophies panel with what they've won and what's nearly there (including card styles it unlocks). */
function clubSeg(on) {
  const b = (k, t) => `<button data-rv="${k}" role="tab" aria-selected="${on === k}" class="${on === k ? 'on' : ''}">${t}</button>`;
  return `<div class="rv-w"><div class="seg2 rv-seg" role="tablist" aria-label="Club">${b('trophy', 'Trophy room')}${b('hof', 'Hall of fame')}${b('rules', 'Rules')}</div></div>`;
}
function rvSeg(key) { return key === 'nights' ? '' : clubSeg(S.av === 'trophy' ? 'trophy' : 'hof'); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-rv="rules"]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); location.hash = 'rules'; scrollTo(0, 0); }, true);

/* how close a player is to a trophy: [have, need] or null */
function trProg(p, x) {
  const n = s => { const m = /(-?\d+(?:\.\d+)?)/.exec(s || ''); return m ? +m[1] : 0; };
  const T = { double: 2, hat: 3, iron5: 5, iron10: 10, iron15: 15, ton: 100, ton40: 140, max: 180, fifty: 50, bigco: 100 };
  const of = /(\d+) of (\d+)/.exec(x.prog || '');
  if (of) return [+of[1], +of[2]];
  if (T[x.id]) return [n(x.prog), T[x.id]];
  if (x.id === 'ten') { let t = 0; Object.values(Object.assign({}, HISTORY || {}, L.history || {})).forEach(h => (h.nights || []).forEach(nn => (nn.r || []).forEach(r => { if (r.p === p) t += r.tot || 0; }))); return [t, 10]; }
  if (x.id === 'reg3') { const w = L.nights.slice(0, N).filter(nn => nn.r.some(r => r.p === p)).length; return [w, 3]; }
  return null;
}
const trStyle = id => { const k = Object.keys(typeof CZ_TROPHY !== 'undefined' ? CZ_TROPHY : {}).find(s => CZ_TROPHY[s] === id); if (!k) return ''; const d = (CZ_DEF.bg || []).find(b => b[0] === k); return d ? d[1] : ''; };
const trFace = p => `<a class="tr-f" href="${playerHref(p)}" title="${esc(p)}">${IMAGES[p] ? `<img src="${IMAGES[p].sm}" alt="${esc(p)}" loading="lazy" decoding="async">` : `<span>${esc(p[0])}</span>`}</a>`;

function trophyRoom() {
  const M = lifetimeMedals(), ps = Object.keys(M).filter(p => !PWR_AKA[p]); if (!ps.length) return '';
  const rows = ACH.map((a, k) => { const who = ps.map(p => ({ p, m: M[p].find(x => x.id === a[0]) })).filter(x => x.m && x.m.got);
    return { a, k, who }; }).sort((x, y) => (x.who.length || 999) - (y.who.length || 999) || x.k - y.k);
  const me = typeof meName === 'function' ? meName() : null;
  return `<section class="tr"><h1 class="pg-t pg-deck">Trophy room</h1><p class="tr-sub">Rarest first. Tap a trophy to see who won it and when.</p><div class="tr-l">${rows.map(({ a, who }) => {
    const st = trStyle(a[0]), mine = me && who.some(x => x.p === me), rare = who.length === 1 ? `Only ${esc(who[0].p)}` : who.length ? `${who.length} of ${ps.length}` : 'Nobody yet';
    return `<details class="tr-r${who.length ? '' : ' tr-none'}${mine ? ' tr-mine' : ''}"><summary><span class="tr-i${who.length ? ' on' : ''}" aria-hidden="true">${aIcon(a[3])}</span><span class="tr-n"><b>${esc(a[1])}</b><small>${esc(a[2])}${st ? ` · unlocks the ${esc(st)} card style` : ''}</small></span><span class="tr-w">${who.slice(0, 5).map(x => trFace(x.p)).join('')}${who.length > 5 ? `<i>+${who.length - 5}</i>` : ''}</span><span class="tr-c${who.length === 1 ? ' one' : ''}">${rare}</span></summary>
<div class="tr-d">${who.length ? who.map(x => `<a href="${playerHref(x.p)}"><span class="tr-f">${IMAGES[x.p] ? `<img src="${IMAGES[x.p].sm}" alt="" loading="lazy" decoding="async">` : esc(x.p[0])}</span><b>${esc(x.p)}</b><small>${esc(x.m.when || '')}</small></a>`).join('') : '<p>Nobody has this one yet. First to do it gets it.</p>'}</div></details>`; }).join('')}</div></section>`;
}

function medalStrip(p) {
  const a = lifetimeMedals()[p] || [], got = a.filter(x => x.got);
  const near = a.filter(x => !x.got).map(x => ({ x, pr: trProg(p, x) })).filter(o => o.pr && o.pr[0] > 0 && o.pr[0] < o.pr[1]).sort((u, v) => v.pr[0] / v.pr[1] - u.pr[0] / u.pr[1]).slice(0, 4);
  const fmt = o => /^(ton|ton40|max|fifty|bigco)$/.test(o.x.id) ? `best ${o.pr[0]}, needs ${o.pr[1]}` : `${o.pr[0]} of ${o.pr[1]}`;
  return `<div class="pp-sec tp"><div class="pp-l">Trophies <span>${got.length} of ${ACH.length} · all seasons<a href="#archive" data-rv-trophy>Trophy room →</a></span></div>
<div class="tp-won">${got.length ? got.map(x => `<button class="tp-chip" data-ach="${esc(x.name)}|${esc(x.desc)}|1|${esc(p)}|${esc(x.when)}"><span class="tr-i on" aria-hidden="true">${aIcon(x.icon)}</span>${esc(x.name)}</button>`).join('') : '<span class="tp-none">None yet</span>'}</div>
${near.length ? `<div class="tp-l2">Nearly there</div><div class="tp-near">${near.map(o => { const st = trStyle(o.x.id), pc = Math.round(o.pr[0] / o.pr[1] * 100);
  return `<div class="tp-bar"><div><b>${esc(o.x.name)}${st ? ` <em>+ ${esc(st)} card style</em>` : ''}</b><span>${fmt(o)}</span></div><i role="progressbar" aria-label="${esc(o.x.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><u style="width:${pc}%"></u></i></div>`; }).join('')}</div>` : ''}</div>`;
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rv-trophy]'); if (!t) return; S.av = 'trophy'; });

/* past season write-ups (owner, 7 Dec): one closed drop-down; inside, a row per week with that week's winner; tap a week for the write-up */
function writeUps(h) {
  const ws = (h.nights || []).filter(n => n.report || (n.r || []).some(r => r.vd)).slice().sort((a, b) => b.n - a.n);
  if (!ws.length) return '';
  const seen = new Set(), list = ws.filter(n => !seen.has(n.n) && seen.add(n.n));
  const one = n => { const w = (n.r || []).filter(r => r.f === 1);
    return `<details class="wu"><summary><span class="wu-n">Week ${n.n}</span><span class="wu-h">${w.length ? w.map(r => `${IMAGES[r.p] ? `<img class="wu-f" src="${IMAGES[r.p].sm}" alt="" loading="lazy" decoding="async">` : ''}<b>${esc(r.p)}</b>`).join(' & ') + (w.length > 1 ? ' share it' : ' wins') : esc(n.head || '')}</span><span class="wu-x" aria-hidden="true">+</span></summary><div class="wu-b">${n.head ? `<p class="wu-hd">${esc(n.head)}</p>` : ''}${n.report ? `<p class="wu-r">${esc(n.report)}</p>` : ''}${(n.r || []).filter(r => r.vd).map(r => `<div class="wu-v"><b>${esc(r.p)}<em>+${r.tot}</em></b><p>${esc(r.vd)}</p></div>`).join('')}</div></details>`; };
  return `<details class="wu-all"><summary><span>The write-ups</span><small>${list.length} week${list.length === 1 ? '' : 's'}</small><span class="wu-x" aria-hidden="true">+</span></summary><div class="wu-in">${list.map(one).join('')}</div></details>`;
}
