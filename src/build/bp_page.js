/* ---------- Baddy Power: the BP page (#bp). Tabs like a real bookie, a bet slip that slides up from the bottom ---------- */
const BPX_URL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
const BPX_AK = typeof BPX_SIM !== 'undefined' && BPX_SIM ? 'bdc_punter_sim' : 'bdc_punter';
const BPX = { tab: null, bk: null, at: 0, err: '', busy: false,
  acct: (() => { try { return JSON.parse(localStorage.getItem(BPX_AK) || 'null'); } catch (_) { return null; } })() };
const bpxBB = v => Math.ceil((+v || 0) - 1e-9).toLocaleString('en-GB') + ' BB';
const bpxDec = t => { t = String(t).replace(/,/g, '').trim(); if (/^evens$/i.test(t)) return 2; const m = t.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); return m ? +m[1] / +m[2] + 1 : null; };
const bpxSave = a => { BPX.acct = a; try { a ? localStorage.setItem(BPX_AK, JSON.stringify(a)) : localStorage.removeItem(BPX_AK); } catch (_) {} };


/* the prices come from the bookie model (oracle.js); read them out of its markup */
function bpxMarkets() {
  const h = typeof bookieHTML === 'function' && typeof betOn === 'function' && betOn() ? bookieHTML() : ''; if (!h) return null;
  const t = document.createElement('template'); t.innerHTML = h; const q = s => [...t.content.querySelectorAll(s)];
  const win = q('.bet-l > .bet-r').map(r => { const n = r.querySelector('.bet-n'), m = r.querySelector('.bet-in, .bet-out');
    return { name: (n.firstChild || {}).textContent.trim(), fav: r.classList.contains('fav'), mv: m ? { up: m.classList.contains('bet-in'), t: m.textContent } : null, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk }; });
  const rd = r => { const s = r.querySelector('small'); return { scope: s.textContent, season: s.classList.contains('sc-s'), t: r.querySelector('span').textContent, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk || 'joke', warn: r.dataset.warn || '' }; };
  const jk = q('.bet-jl .bet-s').map(rd);
  const sp = q('.bet-sl .bet-s').map(r => { const s = r.querySelector('small'); return { scope: s.textContent, season: s.classList.contains('sc-s'), t: r.querySelector('span').textContent, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk || 'joke', warn: r.dataset.warn || '' }; });
  const groups = q('.bet-grp').map(g => ({ h: g.dataset.h, sub: g.dataset.sub, rows: [...g.querySelectorAll('.bet-r')].map(r => ({ name: r.querySelector('.bet-n').textContent.trim(), lbl: r.dataset.lbl, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk })) }));
  return { win, sp, groups, jk };
}
/* one shape for bets, from the script (live) or the sheet (instant) */
function bpxBets() {
  if (BPX.bk && BPX.bk.bets) return BPX.bk.bets.map(b => ({ p: b.player, bet: b.bet, odds: b.odds, stake: +b.stake, st: b.status, ret: +b.ret || 0, mk: b.market || '', w: +b.week, row: b.row, placed: +b.placed || 0 }));
  return (typeof bpBets === 'function' ? bpBets() : []).map(b => ({ p: b.p, bet: b.bet, odds: b.odds, stake: +b.stake, st: b.st, ret: +b.ret || 0, mk: b.mk || '', w: +b.w }));
}
const bpxBal = () => BPX.bk && BPX.bk.balances ? BPX.bk.balances : (typeof bpBalances === 'function' ? bpBalances() : {});
const bpxLive = () => BPX.bk ? !!BPX.bk.live : (typeof bpLive === 'function' && bpLive());
const bpxCloses = () => BPX.bk && BPX.bk.closes ? +BPX.bk.closes : (typeof bpCloses === 'function' ? bpCloses() : 0);

function bpPage() {
  const M = bpxMarkets(), wk = N + 1;
  const tabs = (M ? [['wk', `Week ${wk}`], ['sp', 'Specials'], ['jk', 'Off the board']] : []).concat([['book', 'The book'], ['lb', 'Table'], ['my', 'My bets']]);
  if (!tabs.some(t => t[0] === BPX.tab)) BPX.tab = tabs[0][0];
  const row = (grp, mk, lbl, odds, warn, inner, cls) => `<button type="button" class="bpx-r${cls ? ' ' + cls : ''}" data-grp="${esc(grp)}" data-mk="${esc(mk)}" data-lbl="${esc(lbl)}" data-odds="${esc(odds)}"${warn ? ` data-warn="${esc(warn)}"` : ''} aria-pressed="false">${inner}<b class="bpx-o">${esc(odds)}</b></button>`;
  const winP = M ? `<div class="bpx-mh"><h2>To win week ${wk}</h2><span>Odds</span></div><div class="bpx-l">${M.win.map(r => row('win', r.mk, `${r.name} to win week ${wk}`, r.odds, '',
    `<span class="bpx-n"><b>${esc(r.name)}</b>${r.fav ? '<small class="bpx-fav">Favourite</small>' : ''}${r.mv ? `<em class="${r.mv.up ? 'up' : 'dn'}">${esc(r.mv.t)}</em>` : ''}</span>`, r.fav ? 'fav' : '')).join('')}</div>${M.groups.map(g => `<div class="bpx-mh"><h2>${esc(g.h)}</h2><span>Odds</span></div>${g.sub ? `<p class="bpx-sub">${esc(g.sub)}</p>` : ''}<div class="bpx-l">${g.rows.map(r => row(r.mk.split(':')[0], r.mk, r.lbl, r.odds, '', `<span class="bpx-n"><b>${esc(r.name)}</b></span>`)).join('')}</div>`).join('')}` : '';
  const spP = M ? `<div class="bpx-mh"><h2>Specials</h2><span>Odds</span></div><div class="bpx-l">${M.sp.map(r => row(r.mk === 'joke' ? 'joke:' + r.t : r.mk, r.mk, r.t, r.odds, r.warn,
    `<span class="bpx-n"><small class="bpx-sc ${r.season ? 's' : 'w'}">${esc(r.scope)}</small><span>${esc(r.t)}</span></span>`, 'sp')).join('')}</div>` : '';
  const jkP = M ? `<div class="bpx-mh"><h2>Off the board</h2><span>Odds</span></div><p class="bpx-sub">Things that definitely, probably, maybe happen on a darts week. Singles only (no accas), and the bookie decides what came in once he's heard the gossip.</p><div class="bpx-l">${M.jk.map(r => row('joke:' + r.t, 'joke', r.t, r.odds, '', `<span class="bpx-n"><small class="bpx-sc w">${esc(r.scope)}</small><span>${esc(r.t)}</span></span>`, 'sp')).join('')}</div>` : '';
  const shut = !M ? `<p class="bpx-shut">${N >= (L.total || 99) ? `The season's over, so the bookie's shut. Prices are back when the next season starts. The final standings are in the Table.` : 'No prices this week.'}</p>` : '';
  const pane = (k, html) => `<section class="bpx-p" id="bpx-p-${k}" role="tabpanel" aria-labelledby="bpx-t-${k}" data-bpx-p="${k}"${BPX.tab === k ? '' : ' hidden'}>${html}</section>`;
  return `<div class="bpx" id="bpx">
<div class="bpx-hd"><div class="bpx-brand"><h1>BADDY POWER.</h1><p>The Bad Darts Club's unofficial, unlicensed, unhinged bookmaker</p></div><div class="bpx-hr"><div class="bpx-clock" data-bpx-clock aria-live="off"></div><button type="button" class="bpx-how" data-bpx-how>How it works</button></div></div>
${typeof simPanel === 'function' ? simPanel() : ''}<div class="bpx-acct" data-bpx-acct></div>
<div class="bpx-tabs" role="tablist" aria-label="Baddy Power">${tabs.map(([k, l]) => `<button type="button" role="tab" id="bpx-t-${k}" aria-controls="bpx-p-${k}" aria-selected="${k === BPX.tab}" data-bpx-t="${k}">${l}</button>`).join('')}</div>
${shut}${M ? pane('wk', winP) + pane('sp', spP) + pane('jk', jkP) : ''}${pane('book', '<div data-bpx-book></div>')}${pane('lb', `<div data-bpx-lb></div>${typeof bookieRecordSlip === 'function' ? bookieRecordSlip() : ''}`)}${pane('my', '<div data-bpx-my></div>')}
<p class="bpx-fine">For entertainment only. No money changes hands. Please throw responsibly. Our accountant is shit: payouts come anywhere from 1 to 72 hours after the results.</p>
</div>`;
}

/* ---------- drawing the live bits ---------- */
const bpxWho = () => BPX.acct ? BPX.acct.player : '';
const bpxBails = p => bpxBets().filter(b => b.p === p && b.mk === 'bailout').length;
const bpxStatus = (b, wkNow) => b.mk === 'bailout' ? `<b class="won">+${bpxBB(b.ret)}</b>` : b.st === 'Won' ? `<b class="won">+${bpxBB(b.ret)}</b>` : b.st === 'Lost' ? '<b class="lost">Lost</b>' : b.st === 'Void' ? '<b>Void</b>' : b.st === 'Cancelled' ? '<b>Cancelled</b>' : `<b class="open">${String(b.mk).startsWith('joke') && b.w < wkNow ? 'With the accountant' : 'Open'}</b>`;
const bpxBetTxt = b => b.mk === 'bailout' ? 'Took a bailout from the bookie' : `${esc(b.bet)} <em>@ ${esc(b.odds)}</em>`;
function bpxDraw() {
  const p = document.getElementById('bpx'); if (!p) return;
  const a = BPX.acct, bal = bpxBal(), live = bpxLive(), wkNow = BPX.bk ? BPX.bk.week : N + 1, all = bpxBets();
  /* account bar, with the bailout button for the skint */
  const ac = p.querySelector('[data-bpx-acct]'), mine = a ? bal[a.player] || 0 : 0, left = a ? 3 - bpxBails(a.player) : 0;
  ac.innerHTML = a ? `<span class="bpx-who">Betting as <b>${esc(a.player)}</b></span><b class="bpx-bal">${bpxBB(mine)}</b>${BPX.bk && live && mine < 10 && left > 0 ? `<button type="button" class="bpx-btn bpx-beg" data-bpx-bail>Beg the bookie: +20 BB <small>(${left} left)</small></button>` : ''}<button type="button" class="bpx-link" data-bpx-out>Not you?</button>`
    : `<span class="bpx-who">${BPX.err ? esc(BPX.err) : live ? 'Log in with your PIN to bet and see your Baddy Bucks' : 'Log in to see your bets'}</span><button type="button" class="bpx-btn" data-bpx-in>Log in</button>`;
  /* the book: everyone's bets */
  const shown = all.slice().reverse().filter(b => b.st !== 'Cancelled').slice(0, 40);
  p.querySelector('[data-bpx-book]').innerHTML = `<div class="bpx-mh"><h2>The book</h2><span>Everyone's bets</span></div>
${shown.length ? `<ul class="bpx-my bpx-feed">${shown.map(b => `<li class="${String(b.st).toLowerCase()}${a && b.p === a.player ? ' me' : ''}"><span><small>${esc(b.p)} · Week ${b.w}</small>${bpxBetTxt(b)}</span><span class="bpx-stk">${b.mk === 'bailout' ? '' : bpxBB(b.stake)}</span>${bpxStatus(b, wkNow)}</li>`).join('')}</ul>` : `<p class="bpx-note">Nobody's had a bet yet. ${live ? 'Be the first.' : ''}</p>`}`;
  /* table */
  const rows = Object.entries(bal).sort((x, y) => y[1] - x[1]), final = BPX.bk ? BPX.bk.final : N >= (L.total || 99);
  p.querySelector('[data-bpx-lb]').innerHTML = `<div class="bpx-mh"><h2>Table</h2><span>${final ? 'Final standings' : 'Baddy Bucks'}</span></div>
${final ? '<p class="bpx-note">Final standings. The top punter wins this season\'s Baddy card style. Everyone starts the new season on 100.</p>' : ''}
${rows.length ? `<ol class="bpx-lb">${rows.map(([n, v], i) => `<li class="${a && a.player === n ? 'me' : ''}"><i>${i + 1}</i><span>${esc(n)}${typeof bpBadgeHTML === 'function' ? bpBadgeHTML(n) : ''}</span><b>${bpxBB(v)}</b></li>`).join('')}</ol>` : '<p class="bpx-note">Nobody on the books yet.</p>'}`;
  /* my bets, with Cancel for the first hour */
  const my = p.querySelector('[data-bpx-my]');
  if (!a) my.innerHTML = `<div class="bpx-mh"><h2>My bets</h2></div><div class="bpx-empty"><p>Log in with your 4-digit PIN to see your bets.</p><button type="button" class="bpx-btn" data-bpx-in>Log in</button></div>`;
  else { const mb = all.filter(b => b.p === a.player).reverse(), real = mb.filter(b => b.mk !== 'bailout' && b.st !== 'Cancelled');
    const staked = real.reduce((s, b) => s + b.stake, 0), won = real.filter(b => b.st === 'Won').reduce((s, b) => s + b.ret, 0), closes = bpxCloses();
    const canX = b => BPX.bk && b.row && b.st === 'Open' && b.mk !== 'bailout' && b.placed && Date.now() - b.placed < 36e5 && (!closes || Date.now() < closes);
    my.innerHTML = `<div class="bpx-mh"><h2>My bets</h2><span>${real.length} this season</span></div>
<div class="bpx-sum"><div><small>Balance</small><b>${bpxBB(mine)}</b></div><div><small>Staked</small><b>${bpxBB(staked)}</b></div><div><small>Won back</small><b>${bpxBB(won)}</b></div></div>
${mb.length ? `<ul class="bpx-my">${mb.map(b => `<li class="${String(b.st).toLowerCase()}"><span><small>Week ${b.w}</small>${bpxBetTxt(b)}${canX(b) ? `<button type="button" class="bpx-x" data-bpx-cancel="${b.row}">Cancel <small>(${Math.max(1, Math.ceil((36e5 - (Date.now() - b.placed)) / 6e4))} min left)</small></button>` : ''}</span><span class="bpx-stk">${b.mk === 'bailout' ? '' : bpxBB(b.stake)}</span>${bpxStatus(b, wkNow)}</li>`).join('')}</ul>` : '<p class="bpx-note">No bets yet. The bookie is disappointed in you.</p>'}
<p class="bpx-note">Changed your mind? You can cancel a bet within an hour of placing it, before Friday 12 noon.</p>`; }
  bpxSlipGate();
}
function bpxClock() {
  const c = document.querySelector('[data-bpx-clock]'); if (!c) return false;
  const live = bpxLive(), end = bpxCloses(), left = end - Date.now(), wk = BPX.bk ? BPX.bk.week : N + 1;
  c.innerHTML = N >= (L.total || 99) ? '<small>Season</small><b>Finished</b>' : !live ? `<small>Betting opens</small><b>Season ${(BPX.bk && BPX.bk.start && BPX.bk.start.season) || (typeof BET_START !== 'undefined' ? BET_START.season : '')}</b>`
    : left > 0 ? `<small>Week ${wk} closes Fri 12 noon</small><b>${typeof bpLeft === 'function' ? bpLeft(left) : ''}</b>` : `<small>Week ${wk}</small><b>Closed</b>`;
  return true;
}
function bpxLoad(force) {
  if (BPX.busy || (!force && BPX.bk && Date.now() - BPX.at < 60000)) return Promise.resolve();
  BPX.busy = true;
  return (typeof BPX_SIM !== 'undefined' && BPX_SIM ? simCall() : fetch(BPX_URL + '?bets=1').then(r => r.json())).then(j => { if (j && j.ok && j.balances) { BPX.bk = j; BPX.at = Date.now(); BPX.err = ''; } else BPX.err = 'The bookie is still setting up.'; })
    .catch(() => { BPX.err = "Couldn't reach the bookie. Try again in a minute."; })
    .finally(() => { BPX.busy = false; bpxDraw(); bpxClock(); bpxNews(); });
}
const bpxPost = d => typeof BPX_SIM !== 'undefined' && BPX_SIM ? simCall(d) : fetch(BPX_URL, { method: 'POST', body: JSON.stringify(d) }).then(r => r.json());

/* ---------- PIN login, inline wherever it was asked for ---------- */
function bpxLogin(host) {
  return new Promise(res => {
    const old = document.querySelector('.bpx-pin'); if (old) old.remove();
    const f = document.createElement('form'); f.className = 'bpx-pin';
    f.innerHTML = `<label><span>Your PIN</span><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Your 4-digit PIN" required></label><button type="button" class="bpx-link" data-x>Cancel</button><p aria-live="polite"></p>`;
    host.after(f); const pi = f.querySelector('input'), say = f.querySelector('p'); pi.focus();
    f.querySelector('[data-x]').onclick = () => { f.remove(); res(null); };
    const send = () => { const pin = pi.value.trim(); if (!/^\d{4}$/.test(pin)) return; say.textContent = 'Checking…';
      bpxPost({ betLogin: { pin } }).then(j => {
        if (!j.ok) { say.textContent = j.error || 'Nope.'; pi.value = ''; pi.focus(); return; }
        BPX.bk = j; BPX.at = Date.now(); BPX.err = ''; bpxSave({ player: j.player, pin });
        f.classList.add('hi'); f.innerHTML = `<b>Hi ${esc(j.player)}</b><span>${bpxBB(j.balances[j.player] || 0)} to play with</span>`;
        setTimeout(() => { f.remove(); bpxDraw(); bpxNews(); res(BPX.acct); }, 1100); })
        .catch(() => { say.textContent = "Couldn't reach the bookie."; }); };
    pi.addEventListener('input', () => { pi.value = pi.value.replace(/\D/g, '').slice(0, 4); if (pi.value.length === 4) send(); });
    f.onsubmit = e => { e.preventDefault(); send(); };
  });
}

/* ---------- the bet slip: slides up from the bottom ---------- */

/* ---------- the bet slip: tap prices to add them; 2 or more makes an accumulator ---------- */
BPX.picks = [];
const bpxFrac = d => { const n = d - 1; if (n >= 10) return Math.floor(n) + '/1'; const q = Math.floor(n * 4 + 1e-9); if (q < 1) return '1/4'; const g = (a, b) => b ? g(b, a % b) : a, k = g(q, 4); return q / k === 4 / k ? 'Evens' : `${q / k}/${4 / k}`; };
const bpxPlayers = mk => { const k = mk.split(':')[0], a = mk.slice(mk.indexOf(':') + 1); if (!mk.includes(':') || k === 'joke' || k === 'att' || k === 'attu' || k === 'beat') return []; return k === 'exa' ? a.split('>') : [a]; };
const BPX_FOLD = ['', 'Single', 'Double', 'Treble', '4-fold acca', '5-fold acca', '6-fold acca'];
function bpxSlip() {
  let s = document.getElementById('bpx-slip'); if (s) return s;
  s = document.createElement('div'); s.id = 'bpx-slip'; s.className = 'bpx-slip'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Bet slip'); s.hidden = true;
  s.innerHTML = `<div class="bps-hd"><b>Bet slip</b><span class="bps-kind"></span><button type="button" class="bps-x" aria-label="Clear the bet slip">✕</button></div>
<ul class="bps-legs"></ul>
<div class="bps-row"><label class="bps-in"><small>Stake</small><span><input type="number" inputmode="numeric" min="1" step="1" value="5" aria-label="Stake in Baddy Bucks"><i>BB</i></span></label>
<div class="bps-q" role="group" aria-label="Add to stake"><button type="button" data-q="5">+5</button><button type="button" data-q="10">+10</button><button type="button" data-q="25">+25</button></div>
<div class="bps-ret"><small>Returns</small><b></b></div></div>
<button type="button" class="bps-go">Place bet</button><p class="bps-msg" aria-live="polite"></p>`;
  document.body.appendChild(s);
  const inp = s.querySelector('input');
  inp.addEventListener('keydown', e => { if (e.key === '.' || e.key === ',') e.preventDefault(); });
  inp.addEventListener('input', bpxSlipGate);
  s.querySelector('.bps-q').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; inp.value = Math.max(0, Math.floor(+inp.value || 0)) + +b.dataset.q; bpxSlipGate(); });
  s.querySelector('.bps-x').addEventListener('click', () => { BPX.picks = []; bpxSlipShow(); });
  s.querySelector('.bps-legs').addEventListener('click', e => { const x = e.target.closest('[data-rm]'); if (!x) return; BPX.picks.splice(+x.dataset.rm, 1); bpxSlipShow(); });
  s.querySelector('.bps-go').addEventListener('click', bpxPlace);
  s.querySelector('.bps-hd').addEventListener('click', e => { if (!e.target.closest('.bps-x')) s.classList.remove('tuck'); });
  return s;
}
function bpxPick(r) {
  const P = { grp: r.dataset.grp || r.dataset.mk, mk: r.dataset.mk, lbl: r.dataset.lbl, odds: r.dataset.odds, warn: r.dataset.warn || '' };
  const i = BPX.picks.findIndex(x => x.mk === P.mk && x.lbl === P.lbl);
  if (i > -1) BPX.picks.splice(i, 1);
  else { /* one pick per market and per player: a new one replaces the clash, like a real slip */
    const who = bpxPlayers(P.mk); BPX.picks = BPX.picks.filter(x => x.grp !== P.grp && !bpxPlayers(x.mk).some(n => who.includes(n)));
    if (BPX.picks.length >= 6) BPX.picks.shift(); BPX.picks.push(P); }
  bpxSlipShow();
}
function bpxSlipShow() {
  const s = bpxSlip(), on = BPX.picks.length > 0;
  document.querySelectorAll('.bpx-r').forEach(x => { const sel = BPX.picks.some(p => p.mk === x.dataset.mk && p.lbl === x.dataset.lbl); x.classList.toggle('sel', sel); x.setAttribute('aria-pressed', sel); });
  if (!on) { s.classList.remove('in'); document.body.classList.remove('bpx-slipping'); setTimeout(() => { if (!BPX.picks.length) s.hidden = true; }, 300); return; }
  s.querySelector('.bps-legs').innerHTML = BPX.picks.map((p, i) => `<li><span>${esc(p.lbl)}</span><b>${esc(p.odds)}</b><button type="button" data-rm="${i}" aria-label="Remove ${esc(p.lbl)}">✕</button></li>`).join('');
  s.querySelector('.bps-kind').textContent = BPX_FOLD[BPX.picks.length] + (BPX.picks.length > 1 ? ' · ' + bpxFrac(BPX.picks.reduce((d, p) => d * (bpxDec(p.odds) || 1), 1)) : '');
  s.querySelector('.bps-msg').textContent = ''; const old = s.querySelector('.bpx-pin'); if (old) old.remove();
  if (s.hidden) { s.hidden = false; void s.offsetWidth; } s.classList.add('in'); document.body.classList.add('bpx-slipping');
  bpxSlipGate();
}
function bpxCombo() {
  const ps = BPX.picks; if (ps.length === 1) return { mk: ps[0].mk, lbl: ps[0].lbl, odds: ps[0].odds, warn: ps[0].warn };
  const d = ps.reduce((a, p) => a * (bpxDec(p.odds) || 1), 1);
  return { mk: 'acca:' + ps.map(p => p.mk).join('|'), lbl: `${BPX_FOLD[ps.length]}: ${ps.map(p => p.lbl).join(' + ')}`, odds: bpxFrac(d), warn: ps.map(p => p.warn).find(Boolean) || '' };
}
function bpxSlipGate() {
  const s = document.getElementById('bpx-slip'); if (!s || s.hidden || !BPX.picks.length) return;
  const inp = s.querySelector('input'), go = s.querySelector('.bps-go'), msg = s.querySelector('.bps-msg'), C = bpxCombo();
  const d = bpxDec(C.odds), st = Math.max(0, Math.floor(+inp.value || 0));
  s.querySelector('.bps-ret b').textContent = d ? bpxBB(st * d) : '—';
  const set = (dis, label, m, calm) => { go.disabled = dis; go.textContent = label; msg.textContent = m || ''; msg.classList.toggle('calm', !!calm); };
  const bk = BPX.bk, a = BPX.acct, acca = BPX.picks.length > 1;
  if (acca && BPX.picks.some(p => p.mk.startsWith('joke'))) return set(true, 'Place bet', "Off the board bets are singles only: the accountant can't cope. Take it out or bet it on its own.");
  if (!bk) return set(true, 'Place bet', BPX.err || 'Checking the bookie…', true);
  if (!bk.live) return set(true, 'Place bet', `Betting opens in Season ${bk.start.season}. Until then it's just maths.`, true);
  if (bk.closes && Date.now() > bk.closes) return set(true, 'Closed', `Betting closed at 12 noon for week ${bk.week}.`, true);
  if (!a) return set(false, 'Log in to bet', '');
  const me = x => String(x).trim().toLowerCase() === a.player.toLowerCase();
  if (BPX.picks.some(p => { const k = p.mk.split(':')[0], arg = p.mk.slice(p.mk.indexOf(':') + 1); return (['show', 'miss3', 'onept'].includes(k) && me(arg)) || (k === 'exa' && me(arg.split('>')[1] || '')); })) return set(true, 'Place bet', "You can't bet against yourself. Nice try.");
  const have = bk.balances[a.player] || 0, note = !acca && C.mk === 'joke' ? 'The accountant decides this one once he hears what happened.' : acca ? 'Every pick has to come in.' : '';
  if (st > have) return set(true, C.warn ? 'Bet anyway' : 'Place bet', `You've only got ${bpxBB(have)}.`);
  set(!(st >= 1), C.warn ? 'Bet anyway' : acca ? `Place ${BPX_FOLD[BPX.picks.length].toLowerCase()}` : 'Place bet', C.warn || note, !C.warn && !!note);
}
async function bpxPlace() {
  const s = document.getElementById('bpx-slip'), go = s.querySelector('.bps-go'), msg = s.querySelector('.bps-msg');
  if (!BPX.acct) { if (s.querySelector('.bpx-pin')) return; if (!(await bpxLogin(s.querySelector('.bps-row')))) return; bpxSlipGate(); if (go.disabled) return; }
  const C = bpxCombo(), d = { player: BPX.acct.player, pin: BPX.acct.pin, market: C.mk, label: C.lbl, odds: C.odds, stake: Math.floor(+s.querySelector('input').value || 0) };
  go.disabled = true; go.textContent = 'Placing…';
  bpxPost({ bet: d }).then(j => {
    if (!j.ok) { if (/PIN/.test(j.error || '')) bpxSave(null); bpxDraw(); msg.classList.remove('calm'); msg.textContent = j.error || 'The bookie said no.'; go.disabled = false; go.textContent = 'Place bet'; return; }
    BPX.bk = j; BPX.at = Date.now(); bpxDraw(); if (typeof bdcTick === 'function') bdcTick(go);
    go.disabled = true; go.textContent = 'Placed ✓'; msg.classList.remove('calm'); msg.textContent = `Bet placed. ${bpxBB(d.stake)} on, good luck (you'll need it). Changed your mind? Cancel it in My bets within the hour.`;
    setTimeout(() => { BPX.picks = []; bpxSlipShow(); }, 2600); })
    .catch(() => { msg.textContent = "Couldn't reach the bookie."; go.disabled = false; go.textContent = 'Place bet'; });
}

/* ---------- pop-ups: How it works, and "your bet came in" ---------- */
function bpxModal(cls, html, label) {
  const old = document.querySelector('.bpx-mod'); if (old) old.remove();
  const m = document.createElement('div'); m.className = 'bpx-mod ' + cls; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', label);
  m.innerHTML = `<div class="bpm-box">${html}<button type="button" class="bpm-x" aria-label="Close">✕</button></div>`;
  document.body.appendChild(m); requestAnimationFrame(() => m.classList.add('in'));
  const close = () => { m.classList.remove('in'); removeEventListener('keydown', k); setTimeout(() => m.remove(), 250); };
  const k = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', k);
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.bpm-x, [data-bpm-ok]')) close(); });
  m.querySelector('.bpm-x').focus({ preventScroll: true }); return m;
}
function bpxHow() {
  bpxModal('bpm-how', `<h2>How Baddy Power works</h2><ul>
<li><b>Baddy Bucks.</b> Everyone gets 100 BB at the start of each season, plus 10 BB for every week you play. No real money, ever.</li>
<li><b>Logging in.</b> Your 4-digit PIN is all you need. The site remembers you on that phone.</li>
<li><b>Betting.</b> Tap a price to add it to your slip, pick a stake and place it. Bets close at 12 noon on Friday.</li>
<li><b>Accas.</b> Add 2 to 6 picks and they become one accumulator: the odds multiply, but every pick has to come in. One pick per market and per player. Off the board bets are singles only.</li>
<li><b>Changed your mind?</b> Cancel a bet in My bets within an hour of placing it (before the Friday deadline) and get your stake back.</li>
<li><b>No throwing.</b> You can't bet against yourself: your own no-show, missing the top 3, scoring one point, or finishing 2nd in a forecast.</li>
<li><b>Payouts.</b> Week, Specials and accas settle from the results. Off the board bets go to the accountant, who asks what happened. He's shit, so it takes 1 to 72 hours.</li>
<li><b>Skint?</b> Under 10 BB you can beg the bookie for 20 BB, three times a season.</li>
<li><b>The prize.</b> The top punter when the season ends wins that season's Baddy card style: neon green dollars on your card.</li>
</ul><button type="button" class="bpx-btn" data-bpm-ok>Got it</button>`, 'How Baddy Power works');
}
/* settled bets you haven't seen yet: shown once, on any page, when you're logged in */
function bpxNews() {
  const a = BPX.acct, bk = BPX.bk; if (!a || !bk || !bk.bets || document.querySelector('.bpx-mod')) return;
  const key = (BPX_AK === 'bdc_punter' ? 'bdc_seen:' : 'bdc_seen_sim:') + a.player, settled = bk.bets.filter(b => b.player === a.player && (b.status === 'Won' || b.status === 'Lost') && String(b.market) !== 'bailout');
  let seen = null; try { seen = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
  const id = b => b.row + ':' + b.status;
  if (!seen) { const lastW = Math.max(0, ...settled.map(b => b.week)); seen = settled.filter(b => b.week < lastW).map(id); }
  const fresh = settled.filter(b => !seen.includes(id(b))); if (!fresh.length) { try { localStorage.setItem(key, JSON.stringify(seen)); } catch (_) {} return; }
  try { localStorage.setItem(key, JSON.stringify(seen.concat(fresh.map(id)))); } catch (_) {}
  const won = fresh.filter(b => b.status === 'Won'), lost = fresh.filter(b => b.status === 'Lost'), tot = won.reduce((s, b) => s + b.ret, 0);
  const rain = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 3) % 100}%;animation-delay:${(i * .17).toFixed(2)}s">$</i>`).join('');
  bpxModal('bpm-news' + (won.length ? ' won' : ''), `${won.length ? `<div class="bpm-rain" aria-hidden="true">${rain}</div>` : ''}<small>Baddy Power</small><h2>${won.length ? (won.length > 1 ? 'Your bets came in!' : 'Your bet came in!') : 'The bookie thanks you'}</h2>
${won.length ? `<p class="bpm-big">+${bpxBB(tot)}</p><ul>${won.map(b => `<li><span>${esc(b.bet)} <em>@ ${esc(b.odds)}</em></span><b>+${bpxBB(b.ret)}</b></li>`).join('')}</ul>` : ''}
${lost.length ? `<p class="bpm-lost">${lost.length === 1 ? `“${esc(lost[0].bet)}” lost.` : `${lost.length} bets lost.`} ${won.length ? 'Swings and roundabouts.' : 'Your donation keeps the lights on.'}</p>` : ''}
<p class="bpm-bal">Balance: <b>${bpxBB((bk.balances || {})[a.player] || 0)}</b></p><a class="bpx-btn" href="#bp" data-bpm-ok>To the bookie</a>`, 'Baddy Power results');
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-bpx-how]')) { bpxHow(); return; }
  const p = e.target.closest('#bpx'); if (!p) return;
  const t = e.target.closest('[data-bpx-t]'); if (t) { BPX.tab = t.dataset.bpxT;
    p.querySelectorAll('[data-bpx-t]').forEach(b => b.setAttribute('aria-selected', b === t)); p.querySelectorAll('[data-bpx-p]').forEach(s => s.hidden = s.dataset.bpxP !== BPX.tab);
    const sl = document.getElementById('bpx-slip'); if (sl) { const tb = document.getElementById('tabbar'); sl.style.setProperty('--tbh', (tb && tb.getClientRects().length && getComputedStyle(tb).position === 'fixed' ? tb.offsetHeight : 0) + 'px'); sl.classList.toggle('tuck', !['wk', 'sp', 'jk'].includes(BPX.tab)); } return; }
  const r = e.target.closest('.bpx-r'); if (r) { bpxPick(r); return; }
  const li = e.target.closest('[data-bpx-in]'); if (li) { const ac = p.querySelector('[data-bpx-acct]'); ac.scrollIntoView({ block: 'nearest' }); bpxLogin(ac); return; }
  if (e.target.closest('[data-bpx-out]')) { bpxSave(null); bpxDraw(); return; }
  const x = e.target.closest('[data-bpx-cancel]'); if (x && BPX.acct) { x.disabled = true; x.textContent = 'Cancelling…';
    bpxPost({ cancel: { pin: BPX.acct.pin, row: +x.dataset.bpxCancel } }).then(j => { if (!j.ok) { x.textContent = j.error || "Couldn't cancel"; return; } BPX.bk = j; BPX.at = Date.now(); bpxDraw(); })
      .catch(() => { x.disabled = false; x.textContent = "Couldn't reach the bookie"; }); return; }
  const bl = e.target.closest('[data-bpx-bail]'); if (bl && BPX.acct) { bl.disabled = true; bl.textContent = 'Begging…';
    bpxPost({ bailout: { pin: BPX.acct.pin } }).then(j => { if (!j.ok) { bl.textContent = j.error || 'The bookie said no'; return; } BPX.bk = j; BPX.at = Date.now(); bpxDraw(); if (typeof bdcTick === 'function') bdcTick(p.querySelector('.bpx-bal')); })
      .catch(() => { bl.disabled = false; bl.textContent = "Couldn't reach the bookie"; }); }
});
document.addEventListener('keydown', e => {
  const t = e.target.closest && e.target.closest('[data-bpx-t]'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const all = [...t.parentElement.children], i = all.indexOf(t), n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.focus(); n.click();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && BPX.picks.length && !document.querySelector('.bpx-mod')) { BPX.picks = []; bpxSlipShow(); } });
BDC_HOOK.on(() => {
  const p = document.getElementById('bpx'), s = document.getElementById('bpx-slip');
  if (!p) { if (s) { s.remove(); BPX.picks = []; document.body.classList.remove('bpx-slipping'); } return; }
  if (p.dataset.init) return; p.dataset.init = 1; BPX.picks = []; if (s) { s.hidden = true; s.classList.remove('in', 'tuck'); }
  bpxDraw(); bpxClock(); bpxLoad();
  const iv = setInterval(() => { if (!bpxClock()) clearInterval(iv); }, 1000);
});
/* logged in and away from the BP page: check for settled bets now and then (at most every 10 minutes) */
BDC_HOOK.on(() => {
  if (bpxNews.checked || typeof N === 'undefined' || !N || !BPX.acct) return; bpxNews.checked = 1;
  let at = 0; try { at = +localStorage.getItem('bdc_bk_at') || 0; } catch (_) {}
  if (Date.now() - at < 6e5 && !document.getElementById('bpx')) return;
  try { localStorage.setItem('bdc_bk_at', String(Date.now())); } catch (_) {}
  if (!document.getElementById('bpx')) bpxLoad(true);
});
