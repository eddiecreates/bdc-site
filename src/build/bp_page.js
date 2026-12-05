/* ---------- Baddy Power: the BP page (#bp). Tabs like a real bookie, a bet slip that slides up from the bottom ---------- */
const BPX_URL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
const BPX = { tab: null, sel: null, bk: null, at: 0, err: '', busy: false,
  acct: (() => { try { return JSON.parse(localStorage.getItem('bdc_punter') || 'null'); } catch (_) { return null; } })() };
const bpxBB = v => Math.ceil((+v || 0) - 1e-9).toLocaleString('en-GB') + ' BB';
const bpxDec = t => { t = String(t).replace(/,/g, '').trim(); if (/^evens$/i.test(t)) return 2; const m = t.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); return m ? +m[1] / +m[2] + 1 : null; };
const bpxSave = a => { BPX.acct = a; try { a ? localStorage.setItem('bdc_punter', JSON.stringify(a)) : localStorage.removeItem('bdc_punter'); } catch (_) {} };

/* the prices come from the bookie model (oracle.js); read them out of its markup */
function bpxMarkets() {
  const h = typeof bookieHTML === 'function' && typeof betOn === 'function' && betOn() ? bookieHTML() : ''; if (!h) return null;
  const t = document.createElement('template'); t.innerHTML = h; const q = s => [...t.content.querySelectorAll(s)];
  const win = q('.bet-l > .bet-r').map(r => { const n = r.querySelector('.bet-n'), m = r.querySelector('.bet-in, .bet-out');
    return { name: (n.firstChild || {}).textContent.trim(), fav: r.classList.contains('fav'), mv: m ? { up: m.classList.contains('bet-in'), t: m.textContent } : null, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk }; });
  const sp = q('.bet-s').map(r => { const s = r.querySelector('small'); return { scope: s.textContent, season: s.classList.contains('sc-s'), t: r.querySelector('span').textContent, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk || 'joke', warn: r.dataset.warn || '' }; });
  const groups = q('.bet-grp').map(g => ({ h: g.dataset.h, sub: g.dataset.sub, rows: [...g.querySelectorAll('.bet-r')].map(r => ({ name: r.querySelector('.bet-n').textContent.trim(), lbl: r.dataset.lbl, odds: r.querySelector('.bet-o').textContent, mk: r.dataset.mk })) }));
  return { win, sp, groups };
}
/* one shape for bets, from the script (live) or the sheet (instant) */
function bpxBets() {
  if (BPX.bk && BPX.bk.bets) return BPX.bk.bets.map(b => ({ p: b.player, bet: b.bet, odds: b.odds, stake: +b.stake, st: b.status, ret: +b.ret || 0, mk: b.market || '', w: +b.week }));
  return (typeof bpBets === 'function' ? bpBets() : []).map(b => ({ p: b.p, bet: b.bet, odds: b.odds, stake: +b.stake, st: b.st, ret: +b.ret || 0, mk: b.mk || '', w: +b.w }));
}
const bpxBal = () => BPX.bk && BPX.bk.balances ? BPX.bk.balances : (typeof bpBalances === 'function' ? bpBalances() : {});
const bpxLive = () => BPX.bk ? !!BPX.bk.live : (typeof bpLive === 'function' && bpLive());
const bpxCloses = () => BPX.bk && BPX.bk.closes ? +BPX.bk.closes : (typeof bpCloses === 'function' ? bpCloses() : 0);

function bpPage() {
  const M = bpxMarkets(), wk = N + 1;
  const tabs = (M ? [['wk', `Week ${wk}`], ['sp', 'Specials']] : []).concat([['lb', 'Leaderboard'], ['my', 'My bets']]);
  if (!tabs.some(t => t[0] === BPX.tab)) BPX.tab = tabs[0][0];
  const row = (cls, mk, lbl, odds, warn, inner) => `<button type="button" class="bpx-r ${cls}" data-mk="${esc(mk)}" data-lbl="${esc(lbl)}" data-odds="${esc(odds)}"${warn ? ` data-warn="${esc(warn)}"` : ''} aria-pressed="false">${inner}<b class="bpx-o">${esc(odds)}</b></button>`;
  const winP = M ? `<div class="bpx-mh"><h2>To win week ${wk}</h2><span>Odds</span></div><div class="bpx-l">${M.win.map(r => row(r.fav ? 'fav' : '', r.mk, `${r.name} to win week ${wk}`, r.odds, '',
    `<span class="bpx-n"><b>${esc(r.name)}</b>${r.fav ? '<small class="bpx-fav">Favourite</small>' : ''}${r.mv ? `<em class="${r.mv.up ? 'up' : 'dn'}">${esc(r.mv.t)}</em>` : ''}</span>`)).join('')}</div>${M.groups.map(g => `<div class="bpx-mh"><h2>${esc(g.h)}</h2><span>Odds</span></div>${g.sub ? `<p class="bpx-sub">${esc(g.sub)}</p>` : ''}<div class="bpx-l">${g.rows.map(r => row('', r.mk, r.lbl, r.odds, '', `<span class="bpx-n"><b>${esc(r.name)}</b></span>`)).join('')}</div>`).join('')}` : '';
  const spP = M ? `<div class="bpx-mh"><h2>Specials</h2><span>Odds</span></div><div class="bpx-l">${M.sp.map(r => row('sp', r.mk, r.t, r.odds, r.warn,
    `<span class="bpx-n"><small class="bpx-sc ${r.season ? 's' : 'w'}">${esc(r.scope)}</small><span>${esc(r.t)}</span></span>`)).join('')}</div>` : '';
  const shut = !M ? `<p class="bpx-shut">${N >= (L.total || 99) ? `The season's over, so the bookie's shut. Prices are back when the next season starts. The final standings are below.` : 'No prices this week.'}</p>` : '';
  return `<div class="bpx" id="bpx">
<div class="bpx-hd"><div class="bpx-brand"><h1>BADDY POWER.</h1><p>The Bad Darts Club's unofficial, unlicensed, unhinged bookmaker</p></div><div class="bpx-clock" data-bpx-clock aria-live="off"></div></div>
<div class="bpx-acct" data-bpx-acct></div>
<div class="bpx-tabs" role="tablist" aria-label="Baddy Power">${tabs.map(([k, l]) => `<button type="button" role="tab" id="bpx-t-${k}" aria-controls="bpx-p-${k}" aria-selected="${k === BPX.tab}" data-bpx-t="${k}">${l}</button>`).join('')}</div>
${shut}
${M ? `<section class="bpx-p" id="bpx-p-wk" role="tabpanel" aria-labelledby="bpx-t-wk" data-bpx-p="wk"${BPX.tab === 'wk' ? '' : ' hidden'}>${winP}</section>
<section class="bpx-p" id="bpx-p-sp" role="tabpanel" aria-labelledby="bpx-t-sp" data-bpx-p="sp"${BPX.tab === 'sp' ? '' : ' hidden'}>${spP}</section>` : ''}
<section class="bpx-p" id="bpx-p-lb" role="tabpanel" aria-labelledby="bpx-t-lb" data-bpx-p="lb"${BPX.tab === 'lb' ? '' : ' hidden'}><div data-bpx-lb></div>${typeof bookieRecordSlip === 'function' ? bookieRecordSlip() : ''}</section>
<section class="bpx-p" id="bpx-p-my" role="tabpanel" aria-labelledby="bpx-t-my" data-bpx-p="my"${BPX.tab === 'my' ? '' : ' hidden'}><div data-bpx-my></div></section>
<p class="bpx-fine">For entertainment only. No money changes hands. Please throw responsibly. Our accountant is shit: payouts come anywhere from 1 to 72 hours after the results.</p>
</div>`;
}

/* ---------- drawing the live bits ---------- */
function bpxDraw() {
  const p = document.getElementById('bpx'); if (!p) return;
  const a = BPX.acct, bal = bpxBal(), live = bpxLive();
  const ac = p.querySelector('[data-bpx-acct]');
  ac.innerHTML = a ? `<span class="bpx-who">Betting as <b>${esc(a.player)}</b></span><b class="bpx-bal">${bpxBB(bal[a.player] || 0)}</b><button type="button" class="bpx-link" data-bpx-out>Not you?</button>`
    : `<span class="bpx-who">${BPX.err ? esc(BPX.err) : live ? 'Log in with your PIN to bet and see your Baddy Bucks' : 'Log in to see your bets'}</span><button type="button" class="bpx-btn" data-bpx-in>Log in</button>`;
  /* leaderboard */
  const rows = Object.entries(bal).sort((x, y) => y[1] - x[1]);
  const final = BPX.bk ? BPX.bk.final : N >= (L.total || 99);
  p.querySelector('[data-bpx-lb]').innerHTML = `<div class="bpx-mh"><h2>Leaderboard</h2><span>${final ? 'Final standings' : 'Baddy Bucks'}</span></div>
${final ? '<p class="bpx-note">Final standings. Everyone starts the new season on 100.</p>' : ''}
${rows.length ? `<ol class="bpx-lb">${rows.map(([n, v], i) => `<li class="${a && a.player === n ? 'me' : ''}"><i>${i + 1}</i><span>${esc(n)}${typeof bpBadgeHTML === 'function' ? bpBadgeHTML(n) : ''}</span><b>${bpxBB(v)}</b></li>`).join('')}</ol>` : '<p class="bpx-note">Nobody on the books yet.</p>'}
<p class="bpx-note">100 BB at the start of each season, plus 10 for every week you play.</p>`;
  /* my bets */
  const my = p.querySelector('[data-bpx-my]');
  if (!a) my.innerHTML = `<div class="bpx-mh"><h2>My bets</h2></div><div class="bpx-empty"><p>Log in with your 4-digit PIN to see your bets.</p><button type="button" class="bpx-btn" data-bpx-in>Log in</button></div>`;
  else { const mine = bpxBets().filter(b => b.p === a.player).reverse(), wkNow = BPX.bk ? BPX.bk.week : N + 1;
    const staked = mine.reduce((s, b) => s + b.stake, 0), won = mine.filter(b => b.st === 'Won').reduce((s, b) => s + b.ret, 0);
    const res = b => b.st === 'Won' ? `<b class="won">+${bpxBB(b.ret)}</b>` : b.st === 'Lost' ? '<b class="lost">Lost</b>' : b.st === 'Void' ? '<b>Void</b>' : `<b class="open">${String(b.mk).startsWith('joke') && b.w < wkNow ? 'With the accountant' : 'Open'}</b>`;
    my.innerHTML = `<div class="bpx-mh"><h2>My bets</h2><span>${mine.length} this season</span></div>
<div class="bpx-sum"><div><small>Balance</small><b>${bpxBB(bal[a.player] || 0)}</b></div><div><small>Staked</small><b>${bpxBB(staked)}</b></div><div><small>Won back</small><b>${bpxBB(won)}</b></div></div>
${mine.length ? `<ul class="bpx-my">${mine.map(b => `<li class="${String(b.st).toLowerCase()}"><span><small>Week ${b.w}</small>${esc(b.bet)} <em>@ ${esc(b.odds)}</em></span><span class="bpx-stk">${bpxBB(b.stake)}</span>${res(b)}</li>`).join('')}</ul>` : '<p class="bpx-note">No bets yet. The bookie is disappointed in you.</p>'}`; }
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
  if (BPX.busy || (!force && BPX.bk && Date.now() - BPX.at < 60000)) return;
  BPX.busy = true;
  fetch(BPX_URL + '?bets=1').then(r => r.json()).then(j => { if (j && j.ok && j.balances) { BPX.bk = j; BPX.at = Date.now(); BPX.err = ''; } else BPX.err = 'The bookie is still setting up.'; })
    .catch(() => { BPX.err = "Couldn't reach the bookie. Try again in a minute."; })
    .finally(() => { BPX.busy = false; bpxDraw(); bpxClock(); });
}

/* ---------- PIN login, inline wherever it was asked for ---------- */
function bpxLogin(host) {
  return new Promise(res => {
    const old = document.querySelector('.bpx-pin'); if (old) old.remove();
    const f = document.createElement('form'); f.className = 'bpx-pin';
    f.innerHTML = `<label><span>Your PIN</span><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Your 4-digit PIN" required></label><button type="button" class="bpx-link" data-x>Cancel</button><p aria-live="polite"></p>`;
    host.after(f); const pi = f.querySelector('input'), say = f.querySelector('p'); pi.focus();
    f.querySelector('[data-x]').onclick = () => { f.remove(); res(null); };
    const send = () => { const pin = pi.value.trim(); if (!/^\d{4}$/.test(pin)) return; say.textContent = 'Checking…';
      fetch(BPX_URL, { method: 'POST', body: JSON.stringify({ betLogin: { pin } }) }).then(r => r.json()).then(j => {
        if (!j.ok) { say.textContent = j.error || 'Nope.'; pi.value = ''; pi.focus(); return; }
        BPX.bk = j; BPX.at = Date.now(); BPX.err = ''; bpxSave({ player: j.player, pin });
        f.classList.add('hi'); f.innerHTML = `<b>Hi ${esc(j.player)}</b><span>${bpxBB(j.balances[j.player] || 0)} to play with</span>`;
        setTimeout(() => { f.remove(); bpxDraw(); res(BPX.acct); }, 1100); })
        .catch(() => { say.textContent = "Couldn't reach the bookie."; }); };
    pi.addEventListener('input', () => { pi.value = pi.value.replace(/\D/g, '').slice(0, 4); if (pi.value.length === 4) send(); });
    f.onsubmit = e => { e.preventDefault(); send(); };
  });
}

/* ---------- the bet slip: slides up from the bottom ---------- */
function bpxSlip() {
  let s = document.getElementById('bpx-slip'); if (s) return s;
  s = document.createElement('div'); s.id = 'bpx-slip'; s.className = 'bpx-slip'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Bet slip'); s.hidden = true;
  s.innerHTML = `<div class="bps-hd"><b>Bet slip</b><button type="button" class="bps-x" aria-label="Close the bet slip">✕</button></div>
<div class="bps-pick"><span></span><b></b></div>
<div class="bps-row"><label class="bps-in"><small>Stake</small><span><input type="number" inputmode="numeric" min="1" step="1" value="5" aria-label="Stake in Baddy Bucks"><i>BB</i></span></label>
<div class="bps-q" role="group" aria-label="Add to stake"><button type="button" data-q="5">+5</button><button type="button" data-q="10">+10</button><button type="button" data-q="25">+25</button></div>
<div class="bps-ret"><small>Returns</small><b></b></div></div>
<button type="button" class="bps-go">Place bet</button><p class="bps-msg" aria-live="polite"></p>`;
  document.body.appendChild(s);
  const inp = s.querySelector('input');
  inp.addEventListener('keydown', e => { if (e.key === '.' || e.key === ',') e.preventDefault(); });
  inp.addEventListener('input', bpxSlipGate);
  s.querySelector('.bps-q').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; inp.value = Math.max(0, Math.floor(+inp.value || 0)) + +b.dataset.q; bpxSlipGate(); });
  s.querySelector('.bps-x').addEventListener('click', () => bpxPick(null));
  s.querySelector('.bps-go').addEventListener('click', bpxPlace);
  return s;
}
function bpxPick(r) {
  document.querySelectorAll('.bpx-r.sel').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
  const s = bpxSlip();
  if (!r || BPX.sel === r.dataset.mk + '|' + r.dataset.lbl) { BPX.sel = null; s.classList.remove('in'); document.body.classList.remove('bpx-slipping'); setTimeout(() => { if (!BPX.sel) s.hidden = true; }, 300); return; }
  BPX.sel = r.dataset.mk + '|' + r.dataset.lbl; r.classList.add('sel'); r.setAttribute('aria-pressed', 'true');
  s.dataset.mk = r.dataset.mk; s.dataset.warn = r.dataset.warn || ''; s.dataset.odds = r.dataset.odds; s.dataset.lbl = r.dataset.lbl;
  s.querySelector('.bps-pick span').textContent = r.dataset.lbl; s.querySelector('.bps-pick b').textContent = r.dataset.odds;
  s.querySelector('.bps-msg').textContent = ''; const old = s.querySelector('.bpx-pin'); if (old) old.remove();
  s.hidden = false; void s.offsetWidth; s.classList.add('in'); document.body.classList.add('bpx-slipping');
  bpxSlipGate();
}
function bpxSlipGate() {
  const s = document.getElementById('bpx-slip'); if (!s || s.hidden) return;
  const inp = s.querySelector('input'), go = s.querySelector('.bps-go'), msg = s.querySelector('.bps-msg'), mk = s.dataset.mk || '';
  const d = bpxDec(s.dataset.odds), st = Math.max(0, Math.floor(+inp.value || 0));
  s.querySelector('.bps-ret b').textContent = d ? bpxBB(st * d) : '—';
  const set = (dis, label, m, calm) => { go.disabled = dis; go.textContent = label; msg.textContent = m || ''; msg.classList.toggle('calm', !!calm); };
  const bk = BPX.bk, a = BPX.acct;
  if (!bk) return set(true, 'Place bet', BPX.err || 'Checking the bookie…', true);
  if (!bk.live) return set(true, 'Place bet', `Betting opens in Season ${bk.start.season}. Until then it's just maths.`, true);
  if (bk.closes && Date.now() > bk.closes) return set(true, 'Closed', `Betting closed at 12 noon for week ${bk.week}.`, true);
  if (!a) return set(false, 'Log in to bet', '');
  const k = mk.split(':')[0], arg = mk.slice(mk.indexOf(':') + 1), me = x => String(x).trim().toLowerCase() === a.player.toLowerCase();
  if ((['show', 'miss3', 'onept'].includes(k) && me(arg)) || (k === 'exa' && me(arg.split('>')[1] || ''))) return set(true, 'Place bet', "You can't bet against yourself. Nice try.");
  const have = bk.balances[a.player] || 0, warn = s.dataset.warn, note = mk === 'joke' ? 'The accountant decides this one once he hears what happened.' : '';
  if (st > have) return set(true, warn ? 'Bet anyway' : 'Place bet', `You've only got ${bpxBB(have)}.`);
  set(!(st >= 1), warn ? 'Bet anyway' : 'Place bet', warn || note, !warn && !!note);
}
async function bpxPlace() {
  const s = document.getElementById('bpx-slip'), go = s.querySelector('.bps-go'), msg = s.querySelector('.bps-msg');
  if (!BPX.acct) { if (s.querySelector('.bpx-pin')) return; if (!(await bpxLogin(s.querySelector('.bps-row')))) return; bpxSlipGate(); if (go.disabled) return; }
  const d = { player: BPX.acct.player, pin: BPX.acct.pin, market: s.dataset.mk, label: s.dataset.lbl, odds: s.dataset.odds, stake: Math.floor(+s.querySelector('input').value || 0) };
  go.disabled = true; go.textContent = 'Placing…';
  fetch(BPX_URL, { method: 'POST', body: JSON.stringify({ bet: d }) }).then(r => r.json()).then(j => {
    if (!j.ok) { if (/PIN/.test(j.error || '')) bpxSave(null); bpxDraw(); msg.textContent = j.error || 'The bookie said no.'; go.disabled = false; go.textContent = 'Place bet'; return; }
    BPX.bk = j; BPX.at = Date.now(); bpxDraw(); if (typeof bdcTick === 'function') bdcTick(go);
    go.disabled = true; go.textContent = 'Placed ✓'; msg.classList.remove('calm'); msg.textContent = `Bet placed. ${bpxBB(d.stake)} on, good luck (you'll need it).`;
    setTimeout(() => { if (go.textContent === 'Placed ✓') bpxSlipGate(); }, 2500); })
    .catch(() => { msg.textContent = "Couldn't reach the bookie."; go.disabled = false; go.textContent = 'Place bet'; });
}

/* ---------- wiring ---------- */
document.addEventListener('click', e => {
  const p = e.target.closest('#bpx'); if (!p) return;
  const t = e.target.closest('[data-bpx-t]'); if (t) { BPX.tab = t.dataset.bpxT;
    p.querySelectorAll('[data-bpx-t]').forEach(b => b.setAttribute('aria-selected', b === t)); p.querySelectorAll('[data-bpx-p]').forEach(s => s.hidden = s.dataset.bpxP !== BPX.tab); if (BPX.sel && (BPX.tab === 'lb' || BPX.tab === 'my')) bpxPick(null); return; }
  const r = e.target.closest('.bpx-r'); if (r) { bpxPick(r); return; }
  const li = e.target.closest('[data-bpx-in]'); if (li) { const ac = p.querySelector('[data-bpx-acct]'); ac.scrollIntoView({ block: 'nearest' }); bpxLogin(ac); return; }
  if (e.target.closest('[data-bpx-out]')) { bpxSave(null); bpxDraw(); }
});
document.addEventListener('keydown', e => {
  const t = e.target.closest && e.target.closest('[data-bpx-t]'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const all = [...t.parentElement.children], i = all.indexOf(t), n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.focus(); n.click();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && BPX.sel) bpxPick(null); });
BDC_HOOK.on(() => {
  const p = document.getElementById('bpx'), s = document.getElementById('bpx-slip');
  if (!p) { if (s) { s.remove(); BPX.sel = null; document.body.classList.remove('bpx-slipping'); } return; }
  if (p.dataset.init) return; p.dataset.init = 1; BPX.sel = null; if (s) s.hidden = true;
  bpxDraw(); bpxClock(); bpxLoad();
  const iv = setInterval(() => { if (!bpxClock()) clearInterval(iv); }, 1000);
});
