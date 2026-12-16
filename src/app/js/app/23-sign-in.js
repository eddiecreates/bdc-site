/* ---------- Signing in, the profile icon and your own summary (owner, 7 Dec 2026) ----------
   Pick your name, type your PIN once. The sheet script checks it and hands back a sign-in pass that lasts 6 months.
   The device keeps only that pass (bdc_pass), never the PIN. Card edits send the pass instead of asking for a PIN.
   Nothing on the site is hidden from people who aren't signed in: signing in only adds your summary and saves PIN typing. */
const ME_URL = 'https://script.google.com/macros/s/AKfycbz36QfhA_bojNrHOFexzjzMfWJe6Qa0uSKmZwBIkhglmHln67sbZgjhROwS2JYkcNjV/exec';
function mePass() {
  try {
    const j = JSON.parse(localStorage.getItem('bdc_pass') || 'null');
    if (j && j.pass && j.player && j.exp > Date.now()) return j;
  } catch (_) {}
  return null;
}
function meName() {
  const t = window.BDC_TEST_ME;
  if (t !== undefined) return t;
  const p = mePass();
  return p ? p.player : null;
}
function meSignOut() {
  try {
    localStorage.removeItem('bdc_pass');
  } catch (_) {}
  BDC_FLAGS.reset(); // switches and any coach answer belong to the old account
  document.querySelectorAll('.coach').forEach(x => x.remove());
  meChrome();
  if (typeof render === 'function') render();
}
function meRoster() {
  const out = new Set();
  try {
    (typeof standings !== 'undefined' ? standings : []).forEach(s => out.add(s.name));
  } catch (_) {}
  try {
    Object.values(L.history || {}).forEach(h => (h.table || []).forEach(t => out.add(t.name)));
  } catch (_) {}
  try {
    (L.players || []).forEach(p => out.add(typeof p === 'string' ? p : p.name));
  } catch (_) {}
  return [...out].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
const meAv = (p, cls) =>
  IMAGES[p]
    ? `<img class="${cls || ''}" src="${IMAGES[p].sm}" alt="" decoding="async">`
    : `<span class="${cls || ''} me-ini">${esc((p || '?')[0])}</span>`;
const ME_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M4.8 20c.9-3.7 3.8-5.6 7.2-5.6s6.3 1.9 7.2 5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';

/* the round button top right: an outline when signed out, your photo when signed in */
function meChrome() {
  const hd = document.querySelector('header .hd');
  if (!hd) return;
  let b = document.getElementById('me-btn');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.id = 'me-btn';
    b.className = 'me-btn';
    hd.appendChild(b);
    b.addEventListener('click', e => {
      e.stopPropagation();
      meName() ? meMenu(b) : meSignIn();
    });
  }
  const me = meName();
  b.classList.toggle('me-in', !!me);
  b.setAttribute('aria-label', me ? `Signed in as ${me}. Open your menu` : 'Sign in');
  b.innerHTML = me ? meAv(me) : ME_ICON;
  /* phones: a You tab at the end of the bottom bar (owner, 7 Dec) instead of the round button */
  const tb = document.getElementById('tabbar');
  if (tb) {
    let t = document.getElementById('tb-me');
    if (!t) {
      t = document.createElement('a');
      t.id = 'tb-me';
      tb.appendChild(t);
      t.addEventListener('click', e => {
        e.preventDefault();
        if (!meName()) meSignIn();
        else meMenu(t);
      });
    }
    t.href = me ? playerHref(me) : '#home';
    t.setAttribute('aria-label', me ? `You: ${me}` : 'Sign in');
    t.innerHTML =
      (me ? `<span class="tb-av">${meAv(me)}</span>` : ME_ICON.replace('<svg ', '<svg width="22" height="22" ')) + (me ? 'You' : 'Sign in');
    const mine = !!me && decodeURIComponent(location.hash) === playerHref(me);
    t.classList.toggle('on', mine);
    if (mine) tb.querySelectorAll('a:not(#tb-me)').forEach(a => a.classList.remove('on'));
  }
}

function meMenu(anchor) {
  const old = document.getElementById('me-menu');
  if (old) {
    old.remove();
    return;
  }
  const me = meName(),
    b = anchor || document.getElementById('me-btn'),
    r = b.getBoundingClientRect(),
    up = r.top > innerHeight / 2;
  const m = document.createElement('div');
  m.id = 'me-menu';
  m.className = 'me-menu';
  m.setAttribute('role', 'menu');
  if (up) m.style.bottom = Math.round(innerHeight - r.top + 8) + 'px';
  else m.style.top = Math.round(r.bottom + 8) + 'px';
  m.style.right = Math.max(8, Math.round(innerWidth - r.right)) + 'px';
  const F = typeof lastSeasonF === 'function' ? lastSeasonF() : null,
    over = (N && seasonDone()) || !N;
  const wrap = over && F && (F.table || []).some(t => t.name === me);
  m.innerHTML = `<div class="me-mh">${meAv(me)}<div><b>${esc(me)}</b><small>Signed in</small></div></div>
<a role="menuitem" href="${playerHref(me)}">My page</a>
${BDC_FLAGS.on('iq') ? '<a role="menuitem" href="./assets/iq/">Bad Darts IQ</a>' : ''}${BDC_FLAGS.on('coach') ? '<button role="menuitem" type="button" data-coach-open>Ask Coach</button>' : ''}
<button role="menuitem" type="button" data-nick="${esc(me)}">Edit profile</button>
<button role="menuitem" type="button" data-cz="${esc(me)}">Customise</button>
<a role="menuitem" href="${playerHref(me)}" data-me-troph>Trophies</a>
${wrap ? `<a role="menuitem" href="#wrapped/${encodeURIComponent(me)}">My ${esc(F.no === 1 ? 'GGPWDC' : F.key)} wrapped</a>` : ''}
<button role="menuitem" type="button" data-me-share>Share my card</button>
<button role="menuitem" type="button" data-me-out class="me-out">Sign out</button>`;
  document.body.appendChild(m);
  const close = e => {
    if (e && m.contains(e.target) && !e.target.closest('a,button')) return;
    m.remove();
    document.removeEventListener('click', close, true);
    document.removeEventListener('keydown', esc_);
  };
  const esc_ = e => {
    if (e.key === 'Escape') {
      close();
      b.focus();
    }
  };
  setTimeout(() => {
    document.addEventListener('click', close, true);
    document.addEventListener('keydown', esc_);
  }, 0);
  m.querySelector('[data-me-troph]').addEventListener('click', () => {
    window.__meScroll = '.tp';
    if (decodeURIComponent(location.hash) === playerHref(me)) setTimeout(meScroll, 50);
  });
  m.querySelector('[data-me-share]').onclick = () => {
    close();
    shareMyCard(me);
  };
  m.querySelector('[data-me-out]').onclick = () => {
    close();
    meSignOut();
  };
  m.querySelector('a').focus();
}
/* after a page draws: jump to the bit the menu asked for (My trophies) */
function meScroll() {
  const q = window.__meScroll;
  if (!q) return;
  const el = document.querySelector('#app ' + q);
  if (!el) return;
  window.__meScroll = null;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* sign-in box: your name, then your PIN */
function meSignIn() {
  if (document.getElementById('me-ov')) return;
  const o = document.createElement('div');
  o.id = 'me-ov';
  o.className = 'pin-ov me-ov';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-label', 'Sign in');
  const names = meRoster();
  const step1 = () => {
    o.innerHTML = `<div class="pin-b me-b"><button type="button" class="me-x" aria-label="Close">✕</button><b>Sign in</b><p>Who are you?</p><div class="me-names">${names.map(n => `<button type="button" data-me-pick="${esc(n)}">${meAv(n, 'me-nav')}<span>${esc(n)}</span></button>`).join('')}</div></div>`;
    o.querySelector('.me-x').onclick = close;
    o.querySelectorAll('[data-me-pick]').forEach(x => (x.onclick = () => step2(x.dataset.mePick)));
    const f = o.querySelector('[data-me-pick]');
    if (f) setTimeout(() => f.focus(), 30);
  };
  const step2 = who => {
    o.innerHTML = `<form class="pin-b me-b"><button type="button" class="me-x" aria-label="Close">✕</button><div class="me-who">${meAv(who, 'me-nav')}<b>${esc(who)}</b></div><p>Your 4-digit PIN. You only type it once on this device.</p><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="4-digit PIN" required><p class="me-err" aria-live="polite"></p><div><button type="button" class="pin-x">Back</button><button type="submit">Sign in</button></div><p class="me-forgot">${who === 'Eddie' ? 'Forgot it? It’s in the PIN sheet in your Drive.' : 'Forgot it? Ask Eddie.'}</p></form>`;
    const i = o.querySelector('input'),
      err = o.querySelector('.me-err'),
      go = o.querySelector('[type=submit]');
    o.querySelector('.me-x').onclick = close;
    o.querySelector('.pin-x').onclick = step1;
    setTimeout(() => i.focus(), 30);
    let busy = false;
    const send = async () => {
      if (busy || !/^\d{4}$/.test(i.value)) return;
      busy = true;
      go.disabled = true;
      go.textContent = 'Checking…';
      err.textContent = '';
      try {
        const r = await fetch(ME_URL, { method: 'POST', body: JSON.stringify({ login: { player: who, pin: i.value } }) }).then(x =>
          x.json()
        );
        if (!r || !r.ok || !r.pass) throw new Error((r && r.error) || "That didn't work");
        localStorage.setItem('bdc_pass', JSON.stringify({ player: r.player || who, pass: r.pass, exp: r.exp, admin: !!r.admin }));
        BDC_FLAGS.reset();
        try {
          localStorage.setItem('bdc_me', r.player || who);
          localStorage.setItem('bdc_banner_x', '1');
        } catch (_) {}
        close();
        meChrome();
        if (typeof render === 'function') render();
      } catch (e) {
        const m = String((e && e.message) || e);
        err.textContent = /Wrong PIN/.test(m)
          ? 'Wrong PIN. Try again.'
          : /Too many/.test(m)
            ? m
            : "Couldn't sign in just now. Try again in a minute.";
        i.value = '';
        i.focus();
        busy = false;
        go.disabled = false;
        go.textContent = 'Sign in';
      }
    };
    i.addEventListener('input', () => {
      i.value = i.value.replace(/\D/g, '').slice(0, 4);
      if (i.value.length === 4) send();
    });
    o.querySelector('form').onsubmit = e => {
      e.preventDefault();
      send();
    };
  };
  const key = e => {
    if (e.key === 'Escape') close();
  };
  function close() {
    o.remove();
    document.removeEventListener('keydown', key);
    const b = document.getElementById('me-btn');
    if (b) b.focus();
  }
  o.addEventListener('click', e => {
    if (e.target === o) close();
  });
  document.addEventListener('keydown', key);
  document.body.appendChild(o);
  step1();
}

/* once a day, check the pass still works (the owner can sign everyone out) */
(function meCheck() {
  const p = mePass();
  if (!p || window.BDC_TEST_ME !== undefined) return;
  try {
    if (+localStorage.getItem('bdc_pass_chk') > Date.now() - 864e5) return;
  } catch (_) {
    return;
  }
  fetch(ME_URL, { method: 'POST', body: JSON.stringify({ check: p.pass }) })
    .then(r => r.json())
    .then(r => {
      if (r && r.ok === true) localStorage.setItem('bdc_pass_chk', String(Date.now()));
      else if (r && r.ok === false && r.signedOut) meSignOut();
    })
    .catch(() => {});
})();

document.addEventListener(
  'click',
  e => {
    const a = e.target.closest && e.target.closest('[data-me-scroll]');
    if (a) window.__meScroll = a.getAttribute('data-me-scroll');
  },
  true
); // links that jump to a part of another page
