/* ---------- router ---------- */

function pullCard(p, src) {
  if (document.querySelector('.pull')) return;
  const sl = src.closest('.sl'),
    r = src.getBoundingClientRect(),
    W = Math.round(
      innerWidth < 560
        ? Math.min(345, innerWidth - 40, (innerHeight - 170) / 1.4)
        : Math.min(480, innerWidth - 60, (innerHeight - 150) / 1.4)
    );
  const ov = document.createElement('div');
  ov.className = 'pull';
  const ghost = !ST[p];
  ov.innerHTML = `<button class="pull-x" aria-label="Close">×</button><div class="pull-w"><div class="pull-col"><div class="pull-c">${ghost ? `<div class="gh-card" style="width:${W}px;height:${Math.round(W * 1.4)}px;font-size:${(W / 21).toFixed(1)}px">${posterHTML(p)}</div>` : cardHTML(cardOf(p), W).replace(/-card\.webp/g, '-card.jpg')}</div><div class="pull-h">${ghost ? 'Not played this season' : '<button type="button" class="flip-cue">Tap to flip</button>'}</div></div></div>`;
  document.body.appendChild(ov);
  const pc = ov.querySelector('.pull-c'),
    t = pc.getBoundingClientRect(),
    k = r.width / t.width,
    dx = r.left - t.left,
    dy = r.top - t.top,
    lift = r.height * 0.75;
  sl.classList.add('out');
  const from = `translate(${dx}px,${dy}px) scale(${k})`,
    up = `translate(${dx}px,${dy - lift}px) scale(${k}) rotate(-4deg)`;
  pc.animate([{ transform: from }, { transform: up, offset: 0.35 }, { transform: 'none' }], {
    duration: 720,
    easing: 'cubic-bezier(.3,.7,.2,1)'
  });
  requestAnimationFrame(() => ov.classList.add('in'));
  const close = () => {
    if (ov.dataset.closing) return;
    ov.dataset.closing = 1;
    ov.classList.remove('in');
    const r2 = src.getBoundingClientRect(),
      t2 = pc.getBoundingClientRect(),
      k2 = r2.width / t2.width,
      dx2 = r2.left - t2.left,
      dy2 = r2.top - t2.top;
    const a = pc.animate(
      [
        { transform: 'none' },
        { transform: `translate(${dx2}px,${dy2 - r2.height * 0.75}px) scale(${k2}) rotate(-4deg)`, offset: 0.6 },
        { transform: `translate(${dx2}px,${dy2}px) scale(${k2})` }
      ],
      { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }
    );
    a.onfinish = () => {
      sl.classList.remove('out');
      ov.remove();
    };
  };
  ov.addEventListener('click', e => {
    if (!e.target.closest('.pull-c,.pull-h,.ppanel,.full-btn')) close(); // the Tap to flip button sits under the card
  });
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', esc);
    }
  });
}
document.addEventListener(
  'click',
  e => {
    const m = e.target.closest('.wr-mini');
    if (m) {
      e.preventDefault();
      return;
    }
    const c = e.target.closest('.sl .pcard:not(.alien)');
    if (c && !document.querySelector('.pull')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      pullCard(c.closest('.sl').dataset.p, c);
      return;
    }
    const g = e.target.closest('.sl-ghost .gh-ph');
    if (g && !document.querySelector('.pull')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      pullCard(g.closest('.sl').dataset.p, g);
    }
  },
  true
);

function toast(html, ms) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.innerHTML = `<div style="flex:1">${html}</div><button aria-label="Dismiss">×</button>`;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  const go = () => {
    t.classList.remove('in');
    setTimeout(() => t.remove(), 400);
  };
  t.querySelector('button').onclick = go;
  if (ms) {
    setTimeout(go, ms);
    // and any tap or scroll after a moment clears it, so it never sits over the page
    setTimeout(() => {
      addEventListener('pointerdown', go, { once: true, capture: true });
      addEventListener('scroll', go, { once: true, passive: true });
    }, 700);
  }
}
function ochre() {
  const hd = document.querySelector('.brand');
  if (!hd) return;
  let el = document.getElementById('och');
  const d = new Date(),
    day = d.getDay(),
    live = N > 0 && N < (L.total || 99);
  const mode = !live ? '' : day === 5 && d.getHours() >= 12 ? 'open' : day === 6 || day === 0 ? 'res' : '';
  if (!mode) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('span');
    el.id = 'och';
    hd.appendChild(el);
  }
  el.className = 'och' + (mode === 'res' ? ' res' : '');
  el.innerHTML = `<i></i>${mode === 'open' ? 'Oche’s open' : 'Results are in'}`;
}
const DART =
  '<svg viewBox="0 0 22 70" width="22" height="70" aria-hidden="true"><path d="M11 0l2 14h-4z" fill="#d9dde3"/><rect x="8.5" y="14" width="5" height="24" rx="2" fill="#2FBF85"/><rect x="9.5" y="38" width="3" height="10" fill="#9aa0ad"/><path d="M11 46l9 20-9-6-9 6z" fill="#C8102E"/></svg>';
function summonGold() {
  if (!P.length) return;
  colSet('eggs', { gold: 1 });
  const pool = P.filter(p => p !== SHINY);
  SHINY = pool[Math.floor(Math.random() * pool.length)] || P[0];
  render();
  toast(`<b>\u2726 Gold summoned: ${esc(SHINY)}</b>Secret cheat activated. Don\u2019t tell the others.`, 4500);
}
function e180() {
  colSet('eggs', { e180: 1 });
  if (document.querySelector('.e180')) return;
  const w = document.createElement('div');
  w.className = 'e180';
  w.innerHTML =
    Array.from(
      { length: 26 },
      () =>
        `<span class="dt" style="left:${Math.random() * 96}%;--d:${(1.1 + Math.random() * 1).toFixed(2)}s;--w:${(Math.random() * 0.9).toFixed(2)}s;--r:${(Math.random() * 60 - 30).toFixed(0)}deg">${DART}</span>`
    ).join('') + '<b>One hundred<br>and eightyyy!</b>';
  document.body.appendChild(w);
  document.body.classList.remove('shake');
  void document.body.offsetWidth;
  document.body.classList.add('shake');
  setTimeout(() => {
    w.remove();
    document.body.classList.remove('shake');
  }, 3200);
}
function shame() {
  if (!N) return;
  colSet('eggs', { shame: 1 });
  const all = [];
  L.nights.forEach(n => n.r.forEach(r => all.push(Object.assign({ n: n.n, cnt: n.r.length }, r))));
  const cnt = f => {
    const c = {};
    L.nights.forEach(n => {
      const p = f(n);
      if (p) c[p] = (c[p] || 0) + 1;
    });
    const k = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return k ? [k, c[k]] : null;
  };
  const spoons = L.full ? cnt(n => (n.r.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0] || {}).p) : null,
    lasts = cnt(n => (n.r.slice().sort((a, b) => b.f - a.f)[0] || {}).p);
  const lost = {};
  GL.filter(g => g.t === 'Tiebreak').forEach(g =>
    [g.p2, g.p3]
      .concat(g.l || [])
      .filter(Boolean)
      .forEach(p => (lost[p] = (lost[p] || 0) + 1))
  );
  const lk = Object.keys(lost).sort((a, b) => lost[b] - lost[a])[0];
  const dr = P.map(p => {
    let c = 0,
      m = 0;
    L.nights.forEach(n => {
      const r = n.r.find(x => x.p === p);
      if (!r) return;
      if (r.f > 3) {
        c++;
        m = Math.max(m, c);
      } else c = 0;
    });
    return [p, m];
  }).sort((a, b) => b[1] - a[1])[0];
  const low = L.full ? all.filter(r => r.avg != null).sort((a, b) => a.avg - b.avg)[0] : null;
  const row = (lab, p, v, line) =>
    p
      ? `<div class="sh-r">${IMAGES[p] ? `<span class="wr-mini"><img src="${IMAGES[p].sm}" loading="lazy" decoding="async" alt=""><i>${esc(p)}</i></span>` : ''}<div><small>${lab}</small><span><b style="font-size:16px;color:var(--ink);font-style:normal;font-family:inherit">${esc(p)}</b> · ${line}</span></div><b>${v}</b></div>`
      : '';
  const html = `<div class="modal" id="shb" style="align-items:center;justify-content:center;padding:20px"><div class="shame" role="dialog" aria-label="Hall of Shame"><div style="display:flex;align-items:flex-start;gap:12px"><div style="flex:1"><h2>Hall of Shame</h2><div style="font-size:13px;color:#a08758;margin-bottom:6px">You found it. Nobody asked for this.</div></div><button class="btn" id="shx" aria-label="Close" style="padding:8px 12px">×</button></div>
${spoons ? row('Wooden spoons', spoons[0], spoons[1], 'Collecting cutlery like it’s a pension plan.') : ''}${row('Last places', lasts && lasts[0], lasts && lasts[1], 'Holding the league up from underneath. Someone has to.')}${lk ? row('Tiebreaks lost', lk, lost[lk], 'Brilliant under pressure. For the other bloke.') : ''}${dr && dr[1] > 1 ? row('Podium drought', dr[0], dr[1], 'Weeks in a row off the podium. Thoughts and prayers.') : ''}${low ? row('Lowest average', low.p, low.avg, `Week ${low.n}. The board is still recovering.`) : ''}</div></div>`;
  const m = document.getElementById('modal');
  m.innerHTML = html;
  document.getElementById('shb').onclick = e => {
    if (e.target.id === 'shb' || e.target.id === 'shx') m.innerHTML = '';
  };
}
(() => {
  let buf = '',
    taps = [],
    rings = [],
    lp = null,
    lpFired = false;
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '')) return;
    buf = (buf + e.key.toLowerCase()).slice(-4);
    if (buf.slice(-3) === '180') {
      buf = '';
      e180();
    } else if (buf === 'gold') {
      buf = '';
      summonGold();
    }
  });
  document.addEventListener(
    'click',
    e => {
      const rg = e.target.closest('.bd-rings');
      if (rg) {
        const now = Date.now();
        rings = rings.filter(x => now - x < 900).concat(now);
        if (rings.length >= 5) {
          rings = [];
          summonGold();
        }
      }
      const t = e.target.closest('#stitle');
      if (t) {
        const now = Date.now();
        taps = taps.filter(x => now - x < 700).concat(now);
        if (taps.length >= 3) {
          taps = [];
          e.preventDefault();
          e180();
        }
      }
      if (lpFired) {
        lpFired = false;
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );
  const SP = 'svg[aria-label="Wooden spoon"], .wr-t.k-spoon';
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest(SP)) return;
    clearTimeout(lp);
    lp = setTimeout(() => {
      lpFired = true;
      if (navigator.vibrate) navigator.vibrate(30);
      shame();
    }, 650);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => clearTimeout(lp)));
  document.addEventListener('contextmenu', e => {
    if (e.target.closest(SP)) e.preventDefault();
  });
  if (SHINY) colSet('shiny', { [SHINY]: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) });
  if (SHINY)
    setTimeout(
      () => toast(`<b>✦ Rare find: shiny ${esc(SHINY)}!</b>A 1-in-1000 card. Refresh and it’s gone, so screenshot it now.`, 9000),
      1200
    );
})();
