/* ---------- Signing in, the profile icon and your own summary (owner, 7 Dec 2026) ----------
   Pick your name, type your PIN once. The sheet script checks it and hands back a sign-in pass that lasts 6 months.
   The device keeps only that pass (bdc_pass), never the PIN. Card edits send the pass instead of asking for a PIN.
   Nothing on the site is hidden from people who aren't signed in: signing in only adds your summary and saves PIN typing. */
const ME_URL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
function mePass() { try { const j = JSON.parse(localStorage.getItem('bdc_pass') || 'null'); if (j && j.pass && j.player && j.exp > Date.now()) return j; } catch (_) {} return null; }
function meName() { const t = window.BDC_TEST_ME; if (t !== undefined) return t; const p = mePass(); return p ? p.player : null; }
function meSignOut() { try { localStorage.removeItem('bdc_pass'); } catch (_) {} meChrome(); if (typeof render === 'function') render(); }
function meRoster() {
  const out = new Set();
  try { (typeof standings !== 'undefined' ? standings : []).forEach(s => out.add(s.name)); } catch (_) {}
  try { Object.values(L.history || {}).forEach(h => (h.table || []).forEach(t => out.add(t.name))); } catch (_) {}
  try { (L.players || []).forEach(p => out.add(typeof p === 'string' ? p : p.name)); } catch (_) {}
  return [...out].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
const meAv = (p, cls) => IMAGES[p] ? `<img class="${cls || ''}" src="${IMAGES[p].sm}" alt="" decoding="async">` : `<span class="${cls || ''} me-ini">${esc((p || '?')[0])}</span>`;
const ME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M4.8 20c.9-3.7 3.8-5.6 7.2-5.6s6.3 1.9 7.2 5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';

/* the round button top right: an outline when signed out, your photo when signed in */
function meChrome() {
  const hd = document.querySelector('header .hd'); if (!hd) return;
  let b = document.getElementById('me-btn');
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'me-btn'; b.className = 'me-btn'; hd.appendChild(b); b.addEventListener('click', e => { e.stopPropagation(); meName() ? meMenu() : meSignIn(); }); }
  const me = meName();
  b.classList.toggle('me-in', !!me);
  b.setAttribute('aria-label', me ? `Signed in as ${me}. Open your menu` : 'Sign in');
  b.innerHTML = me ? meAv(me) : ME_ICON;
  /* phones: a You tab at the end of the bottom bar (owner, 7 Dec) instead of the round button */
  const tb = document.getElementById('tabbar');
  if (tb) {
    let t = document.getElementById('tb-me');
    if (!t) { t = document.createElement('a'); t.id = 'tb-me'; tb.appendChild(t); t.addEventListener('click', e => { if (!meName()) { e.preventDefault(); meSignIn(); } }); }
    t.href = me ? playerHref(me) : '#home';
    t.setAttribute('aria-label', me ? `You: ${me}` : 'Sign in');
    t.innerHTML = (me ? `<span class="tb-av">${meAv(me)}</span>` : ME_ICON.replace('<svg ', '<svg width="22" height="22" ')) + (me ? 'You' : 'Sign in');
    const mine = !!me && decodeURIComponent(location.hash) === playerHref(me);
    t.classList.toggle('on', mine);
    if (mine) tb.querySelectorAll('a:not(#tb-me)').forEach(a => a.classList.remove('on'));
  }
}

function meMenu() {
  const old = document.getElementById('me-menu'); if (old) { old.remove(); return; }
  const me = meName(), b = document.getElementById('me-btn'), r = b.getBoundingClientRect();
  const m = document.createElement('div'); m.id = 'me-menu'; m.className = 'me-menu'; m.setAttribute('role', 'menu');
  m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
  m.innerHTML = `<div class="me-mh">${meAv(me)}<div><b>${esc(me)}</b><small>Signed in</small></div></div><a role="menuitem" href="${playerHref(me)}">My page</a><button role="menuitem" type="button" data-me-card>My card</button><button role="menuitem" type="button" data-me-out>Sign out</button>`;
  document.body.appendChild(m);
  const close = e => { if (e && m.contains(e.target) && !e.target.closest('a,button')) return; m.remove(); document.removeEventListener('click', close, true); document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') { close(); b.focus(); } };
  setTimeout(() => { document.addEventListener('click', close, true); document.addEventListener('keydown', esc_); }, 0);
  m.querySelector('[data-me-card]').onclick = () => { close(); openCard(me); };
  m.querySelector('[data-me-out]').onclick = () => { close(); meSignOut(); };
  m.querySelector('a').focus();
}

/* sign-in box: your name, then your PIN */
function meSignIn() {
  if (document.getElementById('me-ov')) return;
  const o = document.createElement('div'); o.id = 'me-ov'; o.className = 'pin-ov me-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Sign in');
  const names = meRoster();
  const step1 = () => {
    o.innerHTML = `<div class="pin-b me-b"><button type="button" class="me-x" aria-label="Close">✕</button><b>Sign in</b><p>Who are you?</p><div class="me-names">${names.map(n => `<button type="button" data-me-pick="${esc(n)}">${meAv(n, 'me-nav')}<span>${esc(n)}</span></button>`).join('')}</div></div>`;
    o.querySelector('.me-x').onclick = close;
    o.querySelectorAll('[data-me-pick]').forEach(x => x.onclick = () => step2(x.dataset.mePick));
    const f = o.querySelector('[data-me-pick]'); if (f) setTimeout(() => f.focus(), 30);
  };
  const step2 = who => {
    o.innerHTML = `<form class="pin-b me-b"><button type="button" class="me-x" aria-label="Close">✕</button><div class="me-who">${meAv(who, 'me-nav')}<b>${esc(who)}</b></div><p>Your 4-digit PIN. You only type it once on this device.</p><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="4-digit PIN" required><p class="me-err" aria-live="polite"></p><div><button type="button" class="pin-x">Back</button><button type="submit">Sign in</button></div><p class="me-forgot">Forgot it? Ask Eddie.</p></form>`;
    const i = o.querySelector('input'), err = o.querySelector('.me-err'), go = o.querySelector('[type=submit]');
    o.querySelector('.me-x').onclick = close; o.querySelector('.pin-x').onclick = step1;
    setTimeout(() => i.focus(), 30);
    let busy = false;
    const send = async () => {
      if (busy || !/^\d{4}$/.test(i.value)) return; busy = true; go.disabled = true; go.textContent = 'Checking…'; err.textContent = '';
      try {
        const r = await fetch(ME_URL, { method: 'POST', body: JSON.stringify({ login: { player: who, pin: i.value } }) }).then(x => x.json());
        if (!r || !r.ok || !r.pass) throw new Error(r && r.error || 'That didn\'t work');
        localStorage.setItem('bdc_pass', JSON.stringify({ player: r.player || who, pass: r.pass, exp: r.exp, admin: !!r.admin }));
        try { localStorage.setItem('bdc_me', r.player || who); localStorage.setItem('bdc_banner_x', '1'); } catch (_) {}
        close(); meChrome(); if (typeof render === 'function') render();
      } catch (e) {
        const m = String(e && e.message || e);
        err.textContent = /Wrong PIN/.test(m) ? 'Wrong PIN. Try again.' : /Too many/.test(m) ? m : 'Couldn\'t sign in just now. Try again in a minute.';
        i.value = ''; i.focus(); busy = false; go.disabled = false; go.textContent = 'Sign in';
      }
    };
    i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 4); if (i.value.length === 4) send(); });
    o.querySelector('form').onsubmit = e => { e.preventDefault(); send(); };
  };
  const key = e => { if (e.key === 'Escape') close(); };
  function close() { o.remove(); document.removeEventListener('keydown', key); const b = document.getElementById('me-btn'); if (b) b.focus(); }
  o.addEventListener('click', e => { if (e.target === o) close(); });
  document.addEventListener('keydown', key);
  document.body.appendChild(o); step1();
}

/* once a day, check the pass still works (the owner can sign everyone out) */
(function meCheck() {
  const p = mePass(); if (!p || window.BDC_TEST_ME !== undefined) return;
  try { if (+localStorage.getItem('bdc_pass_chk') > Date.now() - 864e5) return; } catch (_) { return; }
  fetch(ME_URL, { method: 'POST', body: JSON.stringify({ check: p.pass }) }).then(r => r.json()).then(r => {
    if (r && r.ok === true) localStorage.setItem('bdc_pass_chk', String(Date.now()));
    else if (r && r.ok === false && r.signedOut) meSignOut();
  }).catch(() => {});
})();

/* ---------- Home: your summary under the hero, or the sign-in banner ---------- */
const meOrd = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function meLiveSummary(me) {
  const s = standings.find(x => x.name === me);
  if (!s) return `<section class="me-sum"><div class="me-top">${meAv(me, 'me-ph')}<div><small>Your season</small><b class="me-pos">Not played yet</b><span>${L.total ? `${Math.max(0, L.total - N)} weeks left. ` : ''}Get yourself down on Friday.</span></div></div><div class="me-act"><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
  const prev = N > 1 ? tableAt(N - 1) : [], pi = prev.findIndex(x => x.name === me), mv = pi > -1 ? (pi + 1) - s.rank : 0;
  const mine = last.r.find(r => r.p === me), above = standings[s.rank - 2], below = standings[s.rank];
  const gap = s.rank === 1 ? (below ? { l: `Lead over ${meOrd(2)} (${below.name})`, v: below.pts === s.pts ? 'Level' : `${s.pts - below.pts} pts` } : null)
    : { l: `Gap to ${meOrd(above.rank)} (${above.name})`, v: above.pts === s.pts ? 'Level' : `${above.pts - s.pts} pts` };
  let vd = ''; for (let i = L.nights.length - 1; i >= 0 && !vd; i--) { const r = L.nights[i].r.find(x => x.p === me); if (r && r.vd) vd = r.vd; }
  const left = L.total ? Math.max(0, L.total - N) : null;
  return `<section class="me-sum"><div class="me-top"><button type="button" class="me-phb" data-me-card aria-label="Open your card">${meAv(me, 'me-ph')}</button><div><small>Your season</small><b class="me-pos">${meOrd(s.rank)}${mv ? `<em class="${mv > 0 ? 'up' : 'dn'}" aria-label="${mv > 0 ? 'up' : 'down'} ${Math.abs(mv)} since last week">${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}</em>` : ''}</b><span>${s.pts} pts${left !== null ? ` · ${left ? left + ' week' + (left === 1 ? '' : 's') + ' left' : 'last week done'}` : ''}</span></div></div>
<div class="me-st"><div><small>Week ${last.n}</small><b>${mine ? `${meOrd(mine.f)} · +${mine.tot} pts` : 'Didn\'t play'}</b></div>${gap ? `<div><small>${esc(gap.l)}</small><b>${gap.v}</b></div>` : ''}</div>
${vd ? `<p class="me-vd">“${esc(vd)}”</p>` : ''}<div class="me-act"><button type="button" class="btn me-go" data-me-card>My card</button><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
}
/* between seasons: how your last season went, with your Wrapped */
function mePrevSeason() {
  const F = typeof lastSeasonF === 'function' ? lastSeasonF() : null;
  if (F && F.table) return { key: F.key, no: F.no, table: F.table, nights: F.nights || [], verdicts: F.verdicts || L.verdicts || {}, cur: F.cur };
  return null;
}
function mePrevSummary(me) {
  const P = mePrevSeason(), next = !N ? (L.start || '') : (L.next && L.next.start) || '', nextName = !N ? SEASON : (L.next && L.next.name) || SEASON;
  const row = P && P.table.find(t => t.name === me);
  if (!row) return `<section class="me-sum"><div class="me-top">${meAv(me, 'me-ph')}<div><small>Welcome</small><b class="me-pos">${esc(nextName)}</b><span>${next ? `Starts ${esc(next)}.` : 'Starts soon.'} Every week counts.</span></div></div><div class="me-act"><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
  const rank = P.table.indexOf(row) + 1, mine = P.nights.map(n => ({ n, r: (n.r || []).find(r => r.p === me) })).filter(x => x.r);
  const best = mine.slice().sort((a, b) => b.r.tot - a.r.tot || a.n.n - b.n.n)[0], vd = P.verdicts[me] || '';
  const label = P.key && /GGPWDC/.test(P.key) ? 'Season 1' : P.key;
  return `<section class="me-sum"><div class="me-top"><button type="button" class="me-phb" data-me-card aria-label="Open your card">${meAv(me, 'me-ph')}</button><div><small>Your ${esc(label)}</small><b class="me-pos">${rank === 1 ? 'Champion' : meOrd(rank)}</b><span>${row.pts} pts · ${row.played} week${row.played === 1 ? '' : 's'} played</span></div></div>
<div class="me-st"><div><small>Best week</small><b>${best ? `+${best.r.tot} (wk ${best.n.n})` : '–'}</b></div><div><small>${next ? 'Next season' : 'Wins'}</small><b>${next ? esc(next) : row.wins || 0}</b></div></div>
${vd ? `<p class="me-vd">“${esc(vd)}”</p>` : ''}<div class="me-act"><button type="button" class="btn me-go" data-me-wrap>Your ${esc(label)} wrapped</button><a class="btn" href="${playerHref(me)}">My page</a></div></section>`;
}
function meBanner() {
  return `<section class="me-ban" role="note"><span>${ME_ICON}</span><p>Playing this season? Sign in to see your summary.</p><button type="button" class="btn me-go" data-me-signin>Sign in</button><button type="button" class="me-bx" data-me-banx aria-label="Hide this">✕</button></section>`;
}
function meHome() {
  const app = document.getElementById('app'); if (!app || app.querySelector('.me-sum,.me-ban')) return;
  const me = meName(), live = N && !(typeof finishedSeason === 'function' && finishedSeason());
  let html = '';
  if (me) html = live ? meLiveSummary(me) : mePrevSummary(me);
  else { let x = false; try { x = !!localStorage.getItem('bdc_banner_x'); } catch (_) {} if (!x || window.BDC_TEST_ME === null) html = meBanner(); }
  if (!html) return;
  const hero = app.querySelector('.hero, .hp-hero, .fin-hero, .fn-hero') || app.querySelector('section');
  if (hero) hero.insertAdjacentHTML('afterend', html); else app.insertAdjacentHTML('afterbegin', html);
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-me-card],[data-me-wrap],[data-me-signin],[data-me-banx]'); if (!t || !t.closest('.me-sum,.me-ban')) return;
  const me = meName();
  if (t.hasAttribute('data-me-card') && me) openCard(me);
  else if (t.hasAttribute('data-me-wrap') && me && typeof openWrapped === 'function') openWrapped(me);
  else if (t.hasAttribute('data-me-signin')) meSignIn();
  else if (t.hasAttribute('data-me-banx')) { if (window.BDC_TEST_ME === undefined) try { localStorage.setItem('bdc_banner_x', '1'); } catch (_) {} const b = t.closest('.me-ban'); if (b) b.remove(); }
});

/* ---------- My page between seasons (owner, 7 Dec): always reachable; leads with how your last season ended,
   what carries over and what resets, with links to your history. During a season the page is as before. ---------- */
function plpBetween(p) {
  const over = !!(N && typeof seasonDone === 'function' && seasonDone()), countdown = !N;
  if (!over && !countdown) return '';
  const F = lastSeasonF(), row = F && F.table.find(t => t.name === p), label = F ? (F.no === 1 ? 'GGPWDC' : F.key) : '';
  const nx = countdown ? { name: SEASON, start: L.start } : L.next, starts = nx && nx.start ? `on ${esc(nx.start)}` : 'when the new season starts';
  let top = '';
  if (row) {
    const rank = F.table.indexOf(row) + 1, best = (F.nights || []).map(n => ({ n, r: (n.r || []).find(r => r.p === p) })).filter(x => x.r).sort((a, b) => b.r.tot - a.r.tot || a.n.n - b.n.n)[0], vd = (F.verdicts || {})[p] || '';
    top = `<div class="pb-h"><small>Your ${esc(label)}</small><b>${rank === 1 ? 'Champion' : meOrd(rank)}</b><span>${row.pts} pts · ${row.played} week${row.played === 1 ? '' : 's'} · ${row.wins || 0} win${row.wins === 1 ? '' : 's'}${best ? ` · best week +${best.r.tot} (wk ${best.n.n})` : ''}</span></div>${vd ? `<p class="me-vd">“${esc(vd)}”</p>` : ''}<a class="btn me-go pb-w" href="#wrapped/${encodeURIComponent(p)}">Your ${esc(label)} wrapped</a>`;
  } else if (F) top = `<div class="pb-h"><small>${esc(label)}</small><b>Sat it out</b><span>Didn't play last season.</span></div>`;
  const H = Object.assign({}, HISTORY || {}, L.history || {}), mine = Object.values(H).filter(h => h && (h.table || []).some(t => t.name === p) && h.nights && h.nights.length).sort((a, b) => (a.seasonNo || 0) - (b.seasonNo || 0));
  const hist = mine.map(h => `<a class="pb-s" href="${wkHash(h.nights[h.nights.length - 1].n, h.seasonNo || 1)}" style="--sc:${/^#[0-9a-f]{6}$/i.test(h.acc || '') ? h.acc : '#888'}">${esc((h.seasonNo || 1) === 1 ? 'GGPWDC' : h.season)}</a>`).join('');
  return `<section class="pb">${top}
<div class="pb-c"><b>Carries over</b><span>Power rating, trophies, unlocked card styles, career stats and rivals: all below.</span></div>
<div class="pb-c pb-r"><b>Starts again</b><span>Points and the table reset ${starts}.</span></div>
<div class="pb-l">${hist ? `<span>Week by week:</span>${hist}` : ''}<a class="pb-s pb-x" href="#club">Trophy room</a><a class="pb-s pb-x" href="#archive" data-rv-hof>Hall of fame</a></div></section>`;
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rv-hof]'); if (t) S.av = 'champs'; });

/* "YOU won it!": wherever a headline says the signed-in player won, it says YOU instead (owner, 7 Dec). Only on their own device. */
function youWon() {
  const me = meName(); if (!me) return;
  const q = me.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), W = '(?:wins|won|takes|took)', S2 = '(?:share|shares|shared)';
  const solo = new RegExp('^\\s*(?:Week \\d+:\\s*)?' + q + '\\s*' + W + '\\b\\s*(.*?)[.!]?\\s*$', 'i');
  const pair = new RegExp('^\\s*(?:Week \\d+:\\s*)?(?:' + q + '\\s+(?:and|&)\\s+(.+?)|(.+?)\\s+(?:and|&)\\s+' + q + ')\\s+' + S2 + '\\b\\s*(.*?)[.!]?\\s*$', 'i');
  document.querySelectorAll('#app h1, #app h2, #app h3, #app .pw-t, #app .hp-t').forEach(el => {
    if (el.dataset.you) return; const t = el.textContent.replace(/\s+/g, ' ').trim(); let m;
    const sr = el.querySelector('.sr-o'), keep = sr ? sr.outerHTML : '';
    if ((m = solo.exec(t))) { el.innerHTML = `${keep}<span class="hl you-w">YOU</span> won ${esc(m[1] || 'it')}!`; el.dataset.you = 1; }
    else if ((m = pair.exec(t))) { el.innerHTML = `${keep}<span class="hl you-w">YOU</span> and ${esc(m[1] || m[2])} share ${esc(m[3] || 'it')}!`; el.dataset.you = 1; }
  });
}
