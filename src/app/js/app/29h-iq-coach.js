/* ---------- Bad Darts IQ in Club, Ask Coach, ranked daily games (16 Dec 2026) ----------
   All three sit behind the feature switches (00b-flags.js): Off, Owner preview (Eddie only) or Public.
   - Club › Bad Darts IQ (#iq): the game (local practice on this device; never touches league points), and, when ranked is
     on, today's verified Dartle and Daily IQ, marked by the sheet script, with the club board.
   - Ask Coach: a small button on your own weekly summary (and in the profile menu) opens an inline panel with three
     questions. Answers come from the sheet script: your own results and practice only, private to you.
   Nothing here can change results, points, history or anyone else's account. */
BDC_FLAGS.onChange(() => {
  const open = [...document.querySelectorAll('.modal,.pull,.me-menu,[aria-modal="true"]')].some(x => !x.hidden && x.offsetParent !== null);
  if (typeof render === 'function' && !open && !document.querySelector('.coach')) render();
});
setTimeout(() => BDC_FLAGS.refresh(), 1200);
const iqEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const iqTag = k => (BDC_FLAGS.preview(k) ? '<span class="ftag" title="Only you can see this while it is in Owner preview">Owner preview</span>' : '');

/* ---------- Club › Bad Darts IQ ---------- */
/* Dartle gets the top of the page (owner, 16 Dec 2026): its own panel, which folds to a slim bar until tomorrow (UK day)
   when closed. Then Practice, then the ranked Daily IQ and the board. */
const ukToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dtFolded = () => {
  try {
    return localStorage.getItem('bdc_dt_hidden') === ukToday();
  } catch (_) {
    return false;
  }
};
/* the home-board games (same list as HOME in the sheet script's club-features file) */
const HOME_DRILLS = [
  ['bobs27', "Bob's 27", 'Start on 27. Three darts at D1, then D2, and so on to D20 and the bull. Each double hit adds its value (D5 = +10); a visit with no hit takes that double off. Stop if you drop below zero.', 'Finish above zero, then beat your best score.', 'points', 'higher'],
  ['doublesRtc', 'Doubles round the clock', 'Hit D1, then D2, all the way to D20, then the bull, in order. Count every dart thrown.', 'Under 60 darts, then under 45.', 'darts', 'lower'],
  ['favDouble', 'Your double, 30 darts', 'Thirty darts at your favourite double (D16 or D20 if you have none). Count the hits.', '6 hits (20%), then 9 (30%).', 'hits out of 30', 'higher'],
  ['scoring', 'Ton practice', 'Ten visits at treble 20. Add up each visit out loud before you check it, and note the total.', 'Average 45 a visit, then 60. Any 100+ counts as a ton.', 'total for 10 visits', 'higher'],
  ['ladder', 'Checkout ladder', 'Start on 41. Six darts to check it out; if you do, go up one (42), if not, try it again. Play for 15 minutes.', 'Reach 61, then 81.', 'highest number checked out', 'higher'],
  ['c121', '121 game', 'Nine darts to check out 121. Do it and go up to 122; miss and stay. Ten goes.', 'Get to 125 in ten goes.', 'number reached', 'higher'],
  ['bot501', '501 against a bot', 'Your bot scores a fixed amount each visit (try 40). Play 501, double out, taking turns: the bot finishes on the visit its total passes 501. Beat it, then raise it by 5.', 'Beat the 40 bot, then the 45 bot.', 'bot beaten (its score a visit)', 'higher'],
  ['around', 'Around the clock', '1 to 20 then the bull, any part of each bed, in order. Count the darts.', 'Under 50 darts, then under 35.', 'darts', 'lower']
];
/* optional home score log: type a score after a board game; it's kept privately by the club and the coach uses it */
const HL = { logs: null };
const hlLoad = async () => {
  const r = await BDC_FLAGS.call({ feat: 'homeGet' }).catch(() => null);
  if (r && r.ok) {
    HL.logs = r.logs || {};
    hlDraw();
  }
};
function hlChart(id) {
  const v = ((HL.logs || {})[id] || []).map(x => x.s),
    d = HOME_DRILLS.find(x => x[0] === id);
  if (!v.length) return '<p class="hl-none">No scores logged yet.</p>';
  const lo = Math.min(...v),
    hi = Math.max(...v),
    W = 260,
    H = 70,
    x = i => (v.length === 1 ? W / 2 : 8 + (i * (W - 16)) / (v.length - 1)),
    y = n => (hi === lo ? H / 2 : H - 10 - ((n - lo) * (H - 20)) / (hi - lo)),
    best = d[5] === 'lower' ? lo : hi,
    bi = v.lastIndexOf(best);
  return `<svg class="hl-c" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d[1])}: ${v.length} scores, latest ${v[v.length - 1]}, best ${best}"><polyline points="${v.map((n, i) => x(i).toFixed(1) + ',' + y(n).toFixed(1)).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${v.map((n, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(n).toFixed(1)}" r="${i === bi ? 4.5 : 3}" fill="${i === bi ? 'var(--acc)' : '#12151b'}" stroke="var(--acc)" stroke-width="2"/>`).join('')}</svg><p class="hl-n">Latest <b>${v[v.length - 1]}</b> · best <b>${best}</b> · ${v.length} logged${d[5] === 'lower' ? ' · fewer is better' : ''}</p>`;
}
const hlForm = id => {
  const d = HOME_DRILLS.find(x => x[0] === id);
  return meName() && d ? `<form class="hl-f" data-hl="${id}"><label>Log a score <small>(optional) · ${esc(d[4])}</small><input type="number" inputmode="numeric" required aria-label="${esc(d[1])} score, ${esc(d[4])}"></label><button type="submit" class="btn">Save</button><span class="hl-m" role="status"></span></form>` : '';
};
function hlDraw() {
  document.querySelectorAll('[data-hl-chart]').forEach(el => (el.innerHTML = hlChart(el.dataset.hlChart)));
}
document.addEventListener('submit', async e => {
  const f = e.target.closest && e.target.closest('.hl-f');
  if (!f) return;
  e.preventDefault();
  const i = f.querySelector('input'),
    m = f.querySelector('.hl-m'),
    b = f.querySelector('button');
  b.disabled = true;
  m.textContent = 'Saving…';
  const r = await BDC_FLAGS.call({ feat: 'homeLog', game: f.dataset.hl, score: Number(i.value) }).catch(() => null);
  b.disabled = false;
  if (r && r.ok) {
    HL.logs = r.logs || {};
    i.value = '';
    m.textContent = 'Saved.';
    hlDraw();
  } else m.textContent = (r && r.error) || "Couldn't save. Try again.";
});
function iqPage() {
  if (!BDC_FLAGS.on('iq') && !BDC_FLAGS.on('ranked'))
    return `${clubSeg('iq')}<section class="iqc"><h1 class="pg-t">Bad Darts IQ</h1><p class="iqc-sub">Not open yet.</p></section>`;
  const me = meName(),
    rankedOn = BDC_FLAGS.on('ranked') && me;
  const dartle = dtFolded()
    ? `<button type="button" class="iqc-mini" data-dt-show aria-label="Show today's Dartle"><b>Today's Dartle</b><span>${RK.dt && RK.dt.result ? (RK.dt.result === 'win' ? `Solved · ${RK.dt.score} pts` : 'Done for today') : 'Ready to play'}</span><i aria-hidden="true">⌄</i></button>`
    : rankedOn
      ? `<section class="iqc-card iqc-dt"><div class="iqc-hx"><div><h2>Today's Dartle ${iqTag('ranked')}</h2><p>Three darts, ten guesses, one checkout. Played in the game, marked by the club: 11 points minus the guesses you needed, on the club board.</p><p class="iqc-sub" id="rk-dts"></p></div><button type="button" class="iqc-x" data-dt-hide aria-label="Hide Dartle until tomorrow" title="Hide until tomorrow">×</button></div><a class="btn iqc-go" href="./assets/iq/?start=dartle">Play today's ranked Dartle</a></section>`
      : BDC_FLAGS.on('iq')
        ? `<section class="iqc-card iqc-dt"><div class="iqc-hx"><div><h2>Today's Dartle</h2><p>Three darts, ten guesses, one checkout. A new one every day at midnight.</p></div><button type="button" class="iqc-x" data-dt-hide aria-label="Hide Dartle until tomorrow" title="Hide until tomorrow">×</button></div><a class="btn iqc-go" href="./assets/iq/?start=dartle">Play today's Dartle</a>${BDC_FLAGS.on('ranked') ? '<p class="iqc-sub">Sign in to play it ranked with the club.</p>' : ''}</section>`
        : '';
  const game = BDC_FLAGS.on('iq')
    ? `<section class="iqc-card"><div><h2>Practice ${iqTag('iq')}</h2><p>Darts maths: totals, what's left, checkouts and setups. Saved on this device only, and it never changes league points.</p></div><a class="btn iqc-go" href="./assets/iq/">Play Bad Darts IQ</a></section>`
    : '';
  const ranked = !BDC_FLAGS.on('ranked')
    ? ''
    : !me
      ? `<section class="iqc-card"><div><h2>Ranked daily games</h2><p>Sign in to play today's verified Dartle and Daily IQ. Practice works without signing in.</p></div><button type="button" class="btn" data-me-in>Sign in</button></section>`
      : `<section class="iqc-card iqc-r"><div class="iqc-h"><h2>Today's ranked Daily IQ ${iqTag('ranked')}</h2><p>Ten questions, marked one at a time. Your score is the average mark.</p></div><div id="rk-iq" class="rk" aria-live="polite"><p class="iqc-sub">Loading…</p></div></section>
<section class="iqc-card iqc-r"><div class="iqc-h"><h2>Club board</h2><p>Verified scores only. Practice on your device never appears here.</p></div><div id="rk-bd" class="rk"><p class="iqc-sub">Loading…</p></div></section>`;
  if (rankedOn) setTimeout(rkLoad, 0);
  const home = `<section class="iqc-card iqc-r"><div class="iqc-h"><h2>Games for your board</h2><p>Practice for a real dartboard at home. Ask Coach picks one for you; these are all of them.${me ? ' Logging your scores is optional; the coach uses them and you get a progress line.' : ''}</p></div><div class="hb">${HOME_DRILLS.map(([id, n, how, goal]) => `<details><summary>${esc(n)}</summary><p>${esc(how)}</p><p class="coach-goal">Goal: ${esc(goal)}</p>${me ? `<div data-hl-chart="${id}"></div>${hlForm(id)}` : ''}</details>`).join('')}</div></section>`;
  if (me && BDC_FLAGS.on('iq')) setTimeout(() => (HL.logs ? hlDraw() : hlLoad()), 0);
  return `${clubSeg('iq')}<div class="iqc"><h1 class="pg-t">Bad Darts IQ</h1>${dartle}${game}${home}${ranked}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-dt-hide],[data-dt-show]');
  if (!t) return;
  try {
    if (t.matches('[data-dt-hide]')) localStorage.setItem('bdc_dt_hidden', ukToday());
    else localStorage.removeItem('bdc_dt_hidden');
  } catch (_) {}
  render();
});
PAGES.iq = iqPage;

/* ranked Dartle and Daily IQ: every guess and answer goes to the sheet script, which keeps the only copy */
const RK = { dt: null, iq: null, busy: false, msg: {} };
const rkId = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
async function rkLoad() {
  const [dt, iq, bd] = await Promise.all(['dtStart', 'iqStart', 'board'].map(op => BDC_FLAGS.call({ feat: op }).catch(() => null)));
  RK.dt = dt;
  RK.iq = iq;
  RK.bd = bd;
  const st = document.getElementById('rk-dts');
  if (st && dt && dt.ok) st.textContent = dt.result ? (dt.result === 'win' ? `Solved today in ${dt.attempts.length}: ${dt.score} points.` : 'Done for today: out of guesses.') : dt.attempts.length ? `${dt.attempts.length} of ${dt.limit} guesses used so far.` : 'Not played yet today.';
  rkDraw();
}
const RK_T = (() => {
  const o = [];
  for (let n = 20; n >= 1; n--) o.push('T' + n, 'D' + n, 'S' + n);
  return o.concat(['BULL', '25']);
})();
const rkVal = t => (t === 'BULL' ? 50 : t === '25' ? 25 : +t.slice(1) * { S: 1, D: 2, T: 3 }[t[0]]);
function rkFail(el, r) {
  el.innerHTML = `<p class="iqc-sub">${r && r.notYet ? iqEsc(r.error) : r && r.signedOut ? 'Signed out. Sign in again to play.' : r && r.off ? 'Not open.' : "Couldn't reach the club. Try again in a minute."}</p>${r && r.notYet ? '' : '<button type="button" class="btn" data-rk-retry>Try again</button>'}`;
}
function rkDraw() {
  const b = document.getElementById('rk-iq'),
    c = document.getElementById('rk-bd');
  if (!b) return;
  /* Daily IQ */
  const q = RK.iq;
  if (!b);
  else if (!q || !q.ok) rkFail(b, q);
  else {
    const done = q.marked
      .map(
        (m, i) =>
          `<li><span>${i + 1}</span><b>${m.points}/100</b><small>You: ${iqEsc(Array.isArray(m.answer) ? m.answer.join(' ') : m.answer === null ? 'no finish' : m.answer)}${m.correct != null && m.points < 100 ? ` · answer ${iqEsc(m.correct)}` : ''}</small></li>`
      )
      .join('');
    const Q = q.question;
    let ask = '';
    if (Q) {
      const ds = Q.ds ? Q.ds.map(iqEsc).join(' ') : '';
      const p =
        Q.k === 'count'
          ? `Total of <b>${ds}</b>?`
          : Q.k === 'left'
            ? `On <b>${Q.r}</b>, threw <b>${ds}</b>. What's left?`
            : Q.k === 'recover'
              ? `On ${Q.before}: aimed ${iqEsc(Q.aim)}, hit ${iqEsc(Q.miss)}. <b>${Q.r}</b> left, ${Q.d} dart${Q.d === 1 ? '' : 's'}. Your route (or no finish)?`
              : Q.k === 'setup'
                ? `On <b>${Q.r}</b>: one dart to leave the best finish?`
                : `Checkout <b>${Q.r}</b> with ${Q.d} dart${Q.d === 1 ? '' : 's'}. Your route (or no finish)?`;
      const num = Q.k === 'count' || Q.k === 'left';
      ask = `<div class="rk-q"><span class="rk-n">Question ${q.index + 1} of 10</span><p>${p}</p><div class="rk-in">${
        num
          ? `<input data-rk-a inputmode="numeric" pattern="[0-9]*" aria-label="Your answer" autocomplete="off">${Q.k === 'left' ? '<button type="button" class="btn rk-alt" data-rk-bust>Bust</button>' : ''}`
          : `<input data-rk-a aria-label="Your route, for example T20 T19 D12" placeholder="e.g. T20 T19 D12" autocomplete="off" autocapitalize="characters">${Q.k !== 'setup' ? '<button type="button" class="btn rk-alt" data-rk-none>No finish</button>' : ''}`
      }<button type="button" class="btn" data-rk-ans>Answer</button></div><p class="rk-msg" role="status">${iqEsc(RK.msg.iq || '')}</p></div>`;
    }
    b.innerHTML = `${done ? `<ol class="rk-ml">${done}</ol>` : ''}${q.done ? `<p class="rk-end">Today's IQ: <b>${q.score}</b>.</p>` : ask}`;
  }
  /* board */
  const B = RK.bd;
  if (!c);
  else if (!B || !B.ok) rkFail(c, B);
  else {
    const li = (x, v) => `<li><span>${iqEsc(x.p)}${x.preview ? ' <small>(preview)</small>' : ''}</span> <b>${v}</b></li>`;
    c.innerHTML = `<div class="rk-bd"><div><h3>Today's Dartle</h3>${B.today.dartle.length ? `<ol>${B.today.dartle.map(x => li(x, x.s)).join('')}</ol>` : '<p class="iqc-sub">Nobody yet.</p>'}</div><div><h3>Today's Daily IQ</h3>${B.today.iq.length ? `<ol>${B.today.iq.map(x => li(x, x.s)).join('')}</ol>` : '<p class="iqc-sub">Nobody yet.</p>'}</div><div><h3>Season ${B.season} Dartle points</h3>${B.season_.length ? `<ol>${B.season_.map(x => li(x, x.dartle)).join('')}</ol>` : '<p class="iqc-sub">Nothing yet.</p>'}</div></div><p class="iqc-sub">Dartle and IQ points are just for fun: they never count in the league.</p>`;
  }
}
const rkNorm = s =>
  String(s || '')
    .toUpperCase()
    .replace(/BULLSEYE|BULL|BE/g, 'BULL')
    .split(/[\s,→>-]+/)
    .filter(Boolean)
    .map(x => (/^\d+$/.test(x) ? (x === '25' ? '25' : 'S' + x) : x === 'OB' ? '25' : x));
async function rkSend(kind, body) {
  if (RK.busy) return;
  RK.busy = true;
  document.querySelectorAll('[data-rk-ans],[data-rk-none],[data-rk-bust]').forEach(x => (x.disabled = true));
  const r = await BDC_FLAGS.call(body).catch(() => null);
  RK.busy = false;
  if (r && (r.ok || r.attempts || r.marked)) {
    if (kind === 'dt') RK.dt = Object.assign({}, r, { ok: true });
    else RK.iq = Object.assign({}, r, { ok: true });
  }
  if (r && r.stale) {
    RK.msg[kind] = r.error;
    return rkLoad();
  }
  RK.msg[kind] = r && !r.ok ? r.error || 'Not accepted.' : !r ? "Couldn't reach the club. Your guess wasn't used; try again." : '';
  if (r && r.ok && kind === 'iq' && r.done) RK.bd = await BDC_FLAGS.call({ feat: 'board' }).catch(() => RK.bd);
  rkDraw();
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-rk-ans],[data-rk-none],[data-rk-bust],[data-rk-retry]');
  if (!t) return;
  if (t.matches('[data-rk-retry]')) return rkLoad();
  const q = RK.iq,
    Q = q && q.question;
  if (!Q) return;
  let a;
  if (t.matches('[data-rk-none]')) a = null;
  else if (t.matches('[data-rk-bust]')) a = 'BUST';
  else {
    const v = (document.querySelector('[data-rk-a]') || {}).value || '';
    if (Q.k === 'count' || Q.k === 'left') {
      if (!/^\d{1,3}$/.test(v.trim())) {
        RK.msg.iq = 'Type a number.';
        return rkDraw();
      }
      a = +v.trim();
    } else {
      a = rkNorm(v);
      if (!a.length || a.length > (Q.k === 'setup' ? 1 : Q.d) || a.some(x => !RK_T.includes(x))) {
        RK.msg.iq = Q.k === 'setup' ? 'One dart, for example T20 or S19.' : `Up to ${Q.d} darts, for example T20 T19 D12.`;
        return rkDraw();
      }
    }
  }
  rkSend('iq', { feat: 'iqAnswer', date: q.date, index: q.index, idem: rkId(), answer: a });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-rk-a]')) {
    e.preventDefault();
    const b = document.querySelector('[data-rk-ans]');
    if (b && !b.disabled) b.click();
  }
});
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('[data-me-in]')) {
    if (typeof meSignIn === 'function') meSignIn();
  }
});

/* ---------- Ask Coach ---------- */
const COACH_Q = [
  ['well', 'What went well today?'],
  ['work', 'What should I work on?'],
  ['plan', 'Give me a 10-minute practice plan']
];
/* the game's own practice counts on this device (last ten unassisted practice or daily rounds), sent as self-reported */
function coachSelf(me) {
  try {
    const db = JSON.parse(localStorage.getItem('bdiq-v1:player:' + encodeURIComponent(me)) || '{}'),
      s = (db.sessions || []).filter(x => x && ['practice', 'daily'].includes(x.format) && x.mode !== 'review' && x.mode !== 'leg' && !x.assisted && x.skills).slice(-10),
      out = {};
    s.forEach(x =>
      Object.keys(x.skills).forEach(k => {
        const v = x.skills[k];
        if (!v || !Number.isInteger(v.attempts) || !Number.isInteger(v.full)) return;
        const o = out[k] || (out[k] = { attempts: 0, full: 0 });
        o.attempts += v.attempts;
        o.full += v.full;
      })
    );
    return Object.keys(out).length ? { skills: out } : null;
  } catch (_) {
    return null;
  }
}
const coachBtn = () =>
  BDC_FLAGS.on('coach') && meName()
    ? `<button type="button" class="btn coach-btn" data-coach aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/></svg>Ask Coach</button>`
    : '';
function coachOpen(after) {
  let p = document.querySelector('.coach');
  if (p) {
    p.remove();
    document.querySelectorAll('[data-coach]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    return;
  }
  p = document.createElement('section');
  p.className = 'coach';
  p.setAttribute('aria-label', 'Ask Coach');
  p.innerHTML = `<div class="coach-h"><b>Ask Coach</b>${iqTag('coach')}<small>Private to you. Uses your results${BDC_FLAGS.on('iq') ? ' and your Bad Darts IQ practice' : ''}.</small></div><div class="coach-q">${COACH_Q.map(([k, t]) => `<button type="button" class="btn" data-coach-q="${k}">${t}</button>`).join('')}</div><form class="coach-ask"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Or ask your own: darts and the league only" aria-label="Your own question about darts or the league"><button type="submit" class="btn" data-coach-ask>Ask</button></form><div class="coach-a" aria-live="polite"></div>`;
  // inside your summary box, under its buttons, so it's clearly part of the same thing (owner, 16 Dec 2026)
  if (after.classList && after.classList.contains('me-sum')) {
    p.classList.add('coach-in');
    after.appendChild(p);
  } else after.after(p);
  document.querySelectorAll('[data-coach]').forEach(b => b.setAttribute('aria-expanded', 'true'));
}
/* "Coach is thinking": a little board, three darts thud in one after another, get pulled out, again (owner, 16 Dec 2026).
   Transform and opacity only; with reduced motion the darts just sit in the board. */
function coachThinking() {
  const ring = (r, w, a, b) => `<circle r="${r}" fill="none" stroke="${a}" stroke-width="${w}" stroke-dasharray="${((2 * Math.PI * r) / 20).toFixed(3)}"/><circle r="${r}" fill="none" stroke="${b}" stroke-width="${w}" stroke-dasharray="${((2 * Math.PI * r) / 20).toFixed(3)}" stroke-dashoffset="${((2 * Math.PI * r) / 20).toFixed(3)}"/>`;
  const dart = (i, x, y) => `<g class="cth-d cth-d${i}" style="--x:${x}px;--y:${y}px"><g transform="rotate(-38) scale(1.5)"><path d="M0 0 L2.4 -1.2 L16 -1.2 L16 1.2 L2.4 1.2 Z" fill="#c9ced8"/><path d="M16 -1.6 h9 v3.2 h-9 Z" fill="#7d8594"/><path d="M25 0 l10 -6 l4 0 l-6 6 l6 6 l-4 0 Z" fill="var(--acc)"/></g></g>`;
  return `<div class="cth" role="status"><svg class="cth-b" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="56" fill="#111"/><circle r="44" fill="#ece4cf"/>${ring(41, 6, '#c2352b', '#2f7d4a')}<circle r="33" fill="#1c1c1c"/><circle r="33" fill="none" stroke="#ece4cf" stroke-width="33" stroke-dasharray="${((2 * Math.PI * 16.5) / 20).toFixed(3)}" transform="scale(0.5)"/><circle r="26" fill="none" stroke="#1c1c1c" stroke-width="0"/>${ring(25, 4, '#c2352b', '#2f7d4a')}<circle r="7" fill="#2f7d4a"/><circle r="3.2" fill="#c2352b"/>${dart(1, -9, -14)}${dart(2, 6, -4)}${dart(3, -2, 9)}</svg><span>Coach is thinking<i>.</i><i>.</i><i>.</i></span></div>`;
}
async function coachAsk(q, text) {
  const box = document.querySelector('.coach .coach-a'),
    me = meName();
  if (!box || !me) return;
  document.querySelectorAll('[data-coach-q],[data-coach-ask]').forEach(b => (b.disabled = true));
  box.innerHTML = coachThinking();
  const r = await BDC_FLAGS.call({ feat: 'coach', q, text: text || undefined, self: coachSelf(me) }, 30000).catch(() => null);
  document.querySelectorAll('[data-coach-q],[data-coach-ask]').forEach(b => (b.disabled = false));
  if (meName() !== me || !document.querySelector('.coach')) return; // signed out or switched while it was thinking
  if (!r || !r.ok) {
    box.innerHTML = `<p>${r && (r.notYet || r.error) ? iqEsc(r.error) : r && r.signedOut ? 'Signed out. Sign in again.' : r && r.off ? 'Ask Coach is switched off.' : "Couldn't reach the coach. Try again in a minute."}</p>`;
    return;
  }
  box.innerHTML = `${r.q === 'ask' ? `<p class="coach-you">You asked: ${iqEsc(r.question)}</p>` : `<p class="coach-win">${iqEsc(r.window || '')}</p>`}<p>${iqEsc(r.observation)}</p>${r.next_step ? `<p>${iqEsc(r.next_step)}</p>` : ''}${
    r.home ? `<div class="coach-home"><small>At your board</small><b>${iqEsc(r.home.name)}</b><p>${iqEsc(r.home.how)}</p><p class="coach-goal">Goal: ${iqEsc(r.home.goal)}</p>${hlForm(r.home.id)}</div>` : ''
  }${
    BDC_FLAGS.on('iq') && r.drill ? `<a class="btn coach-go" href="./assets/iq/?start=${encodeURIComponent(r.drill.start)}">${r.home ? 'Darts maths: ' : 'Start '}${iqEsc(r.drill.name)}</a>` : ''
  }<p class="coach-src">${r.source === 'ai' ? 'AI coach' : 'Free coach'}${r.saved ? ' · saved' : ''}${r.q === 'plan' ? ' · this plan stays until next Friday' : ''}${r.sample === 'self-reported' ? ' · practice from this device' : ''}${r.note ? ' · ' + iqEsc(r.note) : ''}</p>`;
}
document.addEventListener('submit', e => {
  const f = e.target.closest && e.target.closest('.coach-ask');
  if (!f) return;
  e.preventDefault();
  const i = f.querySelector('input'),
    t = (i.value || '').trim();
  if (t.length < 3) return i.focus();
  coachAsk('ask', t);
});
document.addEventListener('click', e => {
  const c = e.target.closest && e.target.closest('[data-coach],[data-coach-q],[data-coach-open]');
  if (!c) return;
  if (c.matches('[data-coach-q]')) return coachAsk(c.dataset.coachQ);
  if (c.matches('[data-coach]')) return coachOpen(c.closest('.me-sum') || c);
  // from the profile menu: go to Home, open the panel under your summary
  if (location.hash !== '#home' && location.hash !== '') location.hash = 'home';
  setTimeout(() => {
    const s = document.querySelector('.me-sum');
    if (s && !document.querySelector('.coach')) coachOpen(s);
    const p = document.querySelector('.coach');
    if (p) p.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, 350);
});
