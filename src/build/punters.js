/* ---------- Baddy Power on the rest of the site: countdown, bet of the week, badges ---------- */
const BET_START = { season: 2, week: 1 };   /* keep in step with BET_START in the Google Script */
const BP_OPEN = 100, BP_WEEK = 10;
function bpLive() { const s = L.seasonNo || 1, w = N + 1; return N < (L.total || 99) && (s > BET_START.season || (s === BET_START.season && w >= BET_START.week)); }
/* 12 noon UK on the Friday of the next week */
function bpCloses() {
  const p = s => { const m = String(s || '').match(/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/); if (!m) return null; const mo = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[2].toLowerCase()); return mo < 0 ? null : Date.UTC(+m[3], mo, +m[1]); };
  let d = null; const last = L.nights[N - 1];
  if (last && p(last.date)) d = p(last.date) + 7 * 864e5; else if (!N && p(L.start)) d = p(L.start);
  if (d == null) { const t = new Date(), add = (5 - t.getUTCDay() + 7) % 7; d = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + add); }
  const ymd = new Date(d), off = /GMT([+-]\d+)/.exec(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', timeZoneName: 'longOffset' }).format(new Date(d + 12 * 36e5)));
  return d + 12 * 36e5 - (off ? +off[1] : 0) * 36e5;
}
function bpBets() { return (L.bets || []).filter(b => b.s === (L.seasonNo || 1)); }
function bpBalances() {
  const s = L.seasonNo || 1, bal = {};
  Object.keys(ST).forEach(p => { const weeks = L.nights.filter(n => (s > BET_START.season || n.n >= BET_START.week) && n.r.some(r => r.p === p)).length; bal[p] = BP_OPEN + BP_WEEK * weeks; });
  bpBets().forEach(b => { if (!(b.p in bal)) bal[b.p] = BP_OPEN; bal[b.p] += b.ret - b.stake; });
  return bal;
}
const BP_DEC = o => { o = String(o).replace(/,/g, ''); if (/^evens$/i.test(o)) return 2; const m = o.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); return m ? +m[1] / +m[2] + 1 : 0; };
/* badges: earned from this season's bets */
function bpBadges() {
  const bets = bpBets(); if (!bets.length) return {};
  const bal = bpBalances(), out = {}, add = (p, b) => (out[p] = out[p] || []).push(b), who = Object.keys(bal).filter(p => bets.some(b => b.p === p));
  const rich = who.slice().sort((a, b) => bal[b] - bal[a])[0]; if (rich && bal[rich] > BP_OPEN) add(rich, ['top', 'Top punter']);
  who.filter(p => bal[p] <= 10).forEach(p => add(p, ['skint', 'Skint']));
  const lucky = {}; bets.filter(b => b.st === 'Won' && BP_DEC(b.odds) >= 11).forEach(b => lucky[b.p] = 1); Object.keys(lucky).forEach(p => add(p, ['lucky', 'Lucky punter']));
  const lost = {}; bets.filter(b => b.st === 'Lost').forEach(b => lost[b.p] = (lost[b.p] || 0) + b.stake);
  const friend = Object.keys(lost).sort((a, b) => lost[b] - lost[a])[0]; if (friend && lost[friend] >= 30) add(friend, ['friend', "Bookie's best friend"]);
  return out;
}
const bpBadgeHTML = p => (bpBadges()[p] || []).map(([k, t]) => `<span class="bpb bpb-${k}">${esc(t)}</span>`).join('');
function punterLine(p) { if (!bpBets().length || !ST[p]) return ''; const v = bpBalances()[p]; return `<div class="bp-line"><span>Baddy Power</span><b>${Math.ceil(v)} BB</b>${bpBadgeHTML(p)}</div>`; }
/* bet of the week: the best win from the last week settled, otherwise the boldest open bet */
function betOfWeek() {
  const bets = bpBets(); if (!bets.length) return null;
  const won = bets.filter(b => b.st === 'Won' && b.w === N).sort((a, b) => (b.ret - b.stake) - (a.ret - a.stake))[0];
  if (won) return { k: `Week ${won.w} bet of the week`, t: `${won.p} turned ${won.stake} BB into ${Math.ceil(won.ret)} on “${won.bet}” (${won.odds})` };
  const open = bets.filter(b => b.st === 'Open' && b.w === N + 1).sort((a, b) => b.stake * BP_DEC(b.odds) - a.stake * BP_DEC(a.odds))[0];
  if (open) return { k: 'Boldest bet this week', t: `${open.p} has ${open.stake} BB on “${open.bet}” at ${open.odds}` };
  return null;
}
const bpLeft = ms => { if (ms <= 0) return ''; const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3); return d ? `${d}d ${h}h ${m}m` : h ? `${h}h ${m}m ${s}s` : `${m}m ${s}s`; };
/* the Home strip: countdown to 12 noon on Friday + bet of the week; tap to open the slip */
BDC_HOOK.on(() => {
  const hero = document.querySelector('#app .hero'); if (!hero || document.querySelector('#app .bp-strip') || typeof N === 'undefined' || !N || !bpLive()) return;
  const bow = betOfWeek(), el = document.createElement('button'); el.type = 'button'; el.className = 'bp-strip';
  el.innerHTML = `<span class="bps-l"><small>Baddy Power</small><b class="bps-t"></b></span>${bow ? `<span class="bps-r"><small>${esc(bow.k)}</small><span>${esc(bow.t)}</span></span>` : '<span class="bps-r"><small>Bet of the week</small><span>Nobody brave enough yet. Be the first.</span></span>'}`;
  el.onclick = () => { location.hash = '#bp'; };
  hero.after(el);
  const end = bpCloses(), tick = () => { const t = el.querySelector('.bps-t'); if (!t.isConnected) return clearInterval(iv); const left = end - Date.now(); t.textContent = left > 0 ? `Betting closes in ${bpLeft(left)}` : `Betting's closed. Good luck tonight.`; el.classList.toggle('shut', left <= 0); };
  const iv = setInterval(tick, 1000); tick();
});
/* soft fade between pages on phones */
addEventListener('hashchange', () => { if (innerWidth > 760 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const a = document.getElementById('app'); if (!a) return; a.classList.remove('pg-in'); void a.offsetWidth; a.classList.add('pg-in'); });
/* the tick: a little confirmation pop (and a tap of vibration where phones allow it) */
function bdcTick(el) { if (!el) return; const t = document.createElement('i'); t.className = 'bdc-tick'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; el.appendChild(t); setTimeout(() => t.remove(), 1100); try { navigator.vibrate && navigator.vibrate(12); } catch (_) {} }

/* Compare lives as a tab inside the Deck */
BDC_HOOK.on(() => { const h = location.hash, isC = /^#compare(\/|$)/.test(h), isD = /^#deck(\/|$)/.test(h);
  if (isC) document.querySelectorAll('#nav a[href="#deck"]:not(.on), #tabbar a[href="#deck"]:not(.on)').forEach(a => a.classList.add('on'));
  const app = document.getElementById('app'); if (!app || !(isC || isD)) return;
  const cur = app.querySelector(':scope > .dk-sw'); if (cur && cur.dataset.k === (isC ? 'c' : 'd')) return; if (cur) cur.remove();
  const d = document.createElement('div'); d.className = 'dk-sw'; d.dataset.k = isC ? 'c' : 'd'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Deck or Compare');
  d.innerHTML = `<a href="#deck"${isD ? ' class="on" aria-current="page"' : ''}>The Deck</a><a href="#compare"${isC ? ' class="on" aria-current="page"' : ''}>Compare</a>`;
  app.prepend(d); });

/* the Baddy trophy: top of the Baddy Power table when a betting season finishes (one per season) */
function baddyWinners() {
  if (baddyWinners.memo) return baddyWinners.memo;
  const H = Object.assign({}, typeof HISTORY !== 'undefined' ? HISTORY || {} : {}, L.history || {}), out = [];
  Object.keys(H).forEach(k => { const h = H[k], s = h.seasonNo; if (h.status === 'in progress' || !s || s < BET_START.season) return;
    const bets = (L.bets || []).filter(b => b.s === s); if (!bets.length) return; const bal = {};
    (h.nights || []).forEach(n => n.r.forEach(r => { if (s > BET_START.season || n.n >= BET_START.week) bal[r.p] = (bal[r.p] || 100) + 10; }));
    bets.forEach(b => { bal[b.p] = (bal[b.p] == null ? 100 : bal[b.p]) + (+b.ret || 0) - (+b.stake || 0); });
    const top = Object.keys(bal).sort((a, b) => bal[b] - bal[a])[0]; if (top) out.push({ s, p: top, when: `${k} · Baddy Power` }); });
  return (baddyWinners.memo = out);
}

/* trophies awarded by hand (happened, but never made it onto the sheet) */
const BDC_MANUAL_TROPHIES = [{ p: 'Willy', id: 'max', when: 'GGPWDC · witnessed, not logged' }];

/* TEMPORARY (owner testing, 6 Dec): unlock styles for a player. Remove when he says he's done. */
const BDC_TEST_UNLOCKS = { Eddie: ['bg:baddy2'] };
