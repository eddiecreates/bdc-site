/* ---------- Baddy Power simulator: baddarts.club/?sim#bp. A pretend bookie that lives in this browser only; nothing reaches the sheet ---------- */
const BPX_SIM = /[?&]sim(?:[=&]|$)/.test(location.search);
const SIM_KEY = 'bdc_sim_v1';
function simState() {
  let s = null; try { s = JSON.parse(localStorage.getItem(SIM_KEY) || 'null'); } catch (_) {}
  if (!s) { s = { as: 'Eddie', shift: 0, bets: [], extra: {}, round: 0, log: [] }; simSave(s); }
  return s;
}
const simSave = s => { try { localStorage.setItem(SIM_KEY, JSON.stringify(s)); } catch (_) {} };
const simNow = s => Date.now() + (s.shift || 0);
const simPlayers = () => Object.keys(typeof ST !== 'undefined' ? ST : {}).length ? Object.keys(ST) : ['Eddie', 'Mike', 'Jai', 'Willy', 'Barry', 'Darren', 'Ed', 'Alan'];
function simBook(s) {
  const bal = {}; simPlayers().forEach(p => bal[p] = 100 + (s.extra[p] || 0));
  s.bets.forEach(b => { if (b.player in bal) bal[b.player] += (b.ret || 0) - (b.stake || 0); });
  const wk = N + 1 + s.round, closes = (s.closes || (s.closes = Date.now() + 3 * 864e5));
  return { ok: true, sim: true, season: (L.seasonNo || 1) + 1, final: false, week: wk, live: true, closes: closes - (s.shift || 0), start: { season: (L.seasonNo || 1) + 1, week: 1 }, balances: bal,
    bets: s.bets.map((b, i) => Object.assign({ row: i + 2 }, b, { placed: b.placed - (s.shift || 0) })) };
}
const SIM_MK = /^(win|top3|miss3|show|onept|exa|180|beat|title|poff|bronze|both|co40|tbw|tb1|att|attu|fresh)(:|$)/;
const simSelf = (mk, p) => { const k = mk.split(':')[0], a = mk.slice(mk.indexOf(':') + 1), me = x => String(x).trim().toLowerCase() === p.toLowerCase(); return (['show', 'miss3', 'onept'].includes(k) && me(a)) || (k === 'exa' && me(a.split('>')[1] || '')); };
function simCall(d) {
  const s = simState(), fail = e => Promise.resolve({ ok: false, error: e }), done = x => { simSave(s); return Promise.resolve(Object.assign(simBook(s), x || {})); };
  if (!d) return done();
  const p = s.as, bk = simBook(s), now = simNow(s);
  if (d.betLogin) { if (!/^\d{4}$/.test(String(d.betLogin.pin || ''))) return fail('PIN is 4 digits'); return done({ player: p }); }
  if (d.bet) { const b = d.bet, mk = String(b.market || ''), stake = Math.floor(+b.stake);
    if (mk.startsWith('acca:')) { const legs = mk.slice(5).split('|'); if (legs.length < 2 || legs.length > 6 || legs.some(l => !SIM_MK.test(l))) return fail('Accas take 2 to 6 real bets (no joke bets)'); if (legs.some(l => simSelf(l, p))) return fail("You can't bet against yourself. Nice try."); }
    else if (!SIM_MK.test(mk) && !/^joke(:|$)/.test(mk)) return fail('Unknown bet');
    if (simSelf(mk, p)) return fail("You can't bet against yourself. Nice try.");
    if (now > s.closes) return fail(`Betting closed at 12 noon for week ${bk.week}`);
    if (!(stake >= 1)) return fail('Stake at least 1'); if (stake > bk.balances[p]) return fail(`You've only got ${bk.balances[p]} Baddy Bucks`);
    s.bets.push({ placed: now, week: bk.week, player: p, market: mk, bet: b.label, odds: b.odds, stake, status: 'Open', ret: 0 }); return done({ player: p, placed: true }); }
  if (d.cancel) { const b = s.bets[+d.cancel.row - 2]; if (!b || b.player !== p) return fail("That's not your bet"); if (b.status !== 'Open' || b.market === 'bailout') return fail("That bet can't be cancelled");
    if (now - b.placed > 36e5) return fail('Too late: bets can only be cancelled within an hour'); if (now > s.closes) return fail('Betting has closed for that week');
    b.status = 'Cancelled'; b.ret = b.stake; return done({ player: p, cancelled: true }); }
  if (d.bailout) { if ((bk.balances[p] || 0) >= 10) return fail('Bailouts are for the skint: under 10 BB'); if (s.bets.filter(b => b.player === p && b.market === 'bailout').length >= 3) return fail('No bailouts left this season (3 used)');
    s.bets.push({ placed: now, week: bk.week, player: p, market: 'bailout', bet: 'Bailout from the bookie', odds: '', stake: 0, status: 'Bailout', ret: 20 }); return done({ player: p, bailout: true }); }
  return done();
}
/* play the week: a random result (weighted by the bookie's own prices), then settle every open bet like the real script would */
function simPlay() {
  const s = simState(), ps = simPlayers(), R = (() => { try { const M = orcModel(); return M ? { M, R: orcRun(M, 1, null, 400, Date.now() % 1e6) } : null; } catch (_) { return null; } })();
  const showP = p => { if (!R) return .75; const i = R.M.ps.indexOf(p); return i < 0 ? .3 : R.R.show[i]; }, winW = p => { if (!R) return 1; const i = R.M.ps.indexOf(p); return i < 0 ? .02 : Math.max(.01, R.R.win1[i]); };
  let here = ps.filter(p => Math.random() < showP(p)); if (here.length < 3) here = ps.slice().sort(() => Math.random() - .5).slice(0, 4);
  const order = []; let pool = here.slice(); while (pool.length) { const t = pool.reduce((a, p) => a + winW(p), 0); let x = Math.random() * t; const pick = pool.find(p => (x -= winW(p)) <= 0) || pool[0]; order.push(pick); pool = pool.filter(p => p !== pick); }
  const win = order[0], both = Math.random() < .4, tb = Math.random() < .2, co = Math.random() < .5 ? 40 + Math.floor(Math.random() * 60) : 8 + Math.floor(Math.random() * 30), t180 = Math.random() < .1, beat = Math.random() < .4;
  const prevWinners = new Set(L.nights.slice(0, N).flatMap(n => n.r.filter(r => r.f === 1).map(r => r.p)).concat(s.log.map(l => l.order[0]))), fresh = !prevWinners.has(win);
  const f = p => { const i = order.indexOf(p); return i < 0 ? null : i < 3 ? i + 1 : 4; }, is = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  const leg = mk => { const k = mk.split(':')[0], a = mk.slice(mk.indexOf(':') + 1), fp = f(order.find(p => is(p, a)) || a);
    if (k === 'win') return fp === 1; if (k === 'top3') return fp != null && fp <= 3; if (k === 'miss3') return !(fp != null && fp <= 3); if (k === 'show') return fp != null; if (k === 'onept') return fp === 4;
    if (k === 'exa') { const [x, y] = a.split('>'); return is(order[0], x) && is(order[1], y); } if (k === '180') return t180; if (k === 'beat') return beat;
    if (k === 'both') return fp === 1 && both; if (k === 'co40') return fp === 1 && co >= 40; if (k === 'tbw') return fp === 1 && tb; if (k === 'tb1') return tb;
    if (k === 'att') return here.length >= +a; if (k === 'attu') return here.length < +a; if (k === 'fresh') return fresh;
    if (['title', 'poff', 'bronze'].includes(k)) return Math.random() < .5; return Math.random() < .5; /* jokes: the accountant flips a coin */ };
  const settled = [];
  s.bets.forEach(b => { if (b.status !== 'Open') return; const legs = b.market.startsWith('acca:') ? b.market.slice(5).split('|') : [b.market], won = legs.every(leg);
    b.status = won ? 'Won' : 'Lost'; b.ret = won ? Math.ceil(b.stake * (bpxDec(b.odds) || 1) - 1e-9) : 0; settled.push(b); });
  here.forEach(p => s.extra[p] = (s.extra[p] || 0) + 10);
  s.log.unshift({ wk: N + 1 + s.round, order, both, tb, co, t180, n: here.length }); s.log = s.log.slice(0, 6);
  s.round++; s.closes = Date.now() + 3 * 864e5; s.shift = 0; simSave(s);
  return { order, both, tb, co, t180, here, settled };
}
function simPanel() {
  if (!BPX_SIM) return '';
  const s = simState(), last = s.log[0];
  return `<div class="sim-bar" role="region" aria-label="Simulator"><div class="sim-hd"><b>Simulator</b><span>Pretend bookie, this phone only. Nothing reaches the sheet.</span></div>
<div class="sim-ctl"><label>Bet as <select data-sim-as>${simPlayers().map(p => `<option${p === s.as ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
<button type="button" data-sim-play>Play week ${N + 1 + s.round}</button><button type="button" data-sim-hour>+1 hour</button><button type="button" data-sim-close>Skip to deadline</button><button type="button" data-sim-card>Preview Baddy card</button><button type="button" data-sim-reset>Reset</button></div>
${last ? `<p class="sim-last"><b>Week ${last.wk}:</b> ${last.order.slice(0, 3).map((p, i) => `${i + 1}. ${esc(p)}`).join(', ')}${last.order.length > 3 ? `, then ${last.order.length - 3} more` : ''}. ${last.n} turned up. ${esc(last.order[0])} ${last.both ? 'won both games' : 'dropped a game'}, best checkout ${last.co}${last.tb ? ', 1st went to a bull-off' : ''}${last.t180 ? ', and someone hit a 180' : ''}. Joke bets: coin flip.</p>` : '<p class="sim-last">Log in with any 4 digits, place some bets and accas, then tap Play week to see what happens.</p>'}
${s.shift ? `<p class="sim-last">Clock moved on ${Math.round(s.shift / 6e4)} minutes.</p>` : ''}</div>`;
}
function simCard(p) {
  const pl = simPlayers(), who = pl.includes(p) ? p : pl[0], sn = (L.seasonNo || 1) + 1, w = Math.min(300, innerWidth - 80);
  const html = (() => { try { return cardHTML(Object.assign(cardOf(who), { czCap: { style: 'bg:baddy' + sn } }), w); } catch (e) { return '<p>Card preview not available.</p>'; } })();
  const m = bpxModal('bpm-card', `<small>The prize for the season's top punter</small><h2>Season ${sn} Baddy</h2><label class="sim-pick">Player <select data-sim-cardp>${pl.map(x => `<option${x === who ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label><div class="sim-cardw">${html}</div>`, 'Baddy card style preview');
  m.querySelector('[data-sim-cardp]').addEventListener('change', e => simCard(e.target.value));
}
document.addEventListener('change', e => { const a = e.target.closest('[data-sim-as]'); if (!a) return; const s = simState(); s.as = a.value; simSave(s); bpxSave({ player: a.value, pin: '0000' }); bpxLoad(true); });
document.addEventListener('click', e => {
  if (!BPX_SIM || !e.target.closest('.sim-bar')) return;
  const s = simState(), redraw = () => { const b = document.querySelector('.sim-bar'); if (b) b.outerHTML = simPanel(); bpxLoad(true); };
  if (e.target.closest('[data-sim-play]')) { simPlay(); redraw(); return; }
  if (e.target.closest('[data-sim-hour]')) { s.shift = (s.shift || 0) + 36e5; simSave(s); redraw(); return; }
  if (e.target.closest('[data-sim-close]')) { s.shift = Math.max(s.shift || 0, s.closes - Date.now() + 6e4); simSave(s); redraw(); return; }
  if (e.target.closest('[data-sim-card]')) { simCard(s.as); return; }
  if (e.target.closest('[data-sim-reset]')) { try { localStorage.removeItem(SIM_KEY); Object.keys(localStorage).filter(k => k.startsWith('bdc_seen_sim:') || k === 'bdc_punter_sim').forEach(k => localStorage.removeItem(k)); } catch (_) {} redraw(); }
});
