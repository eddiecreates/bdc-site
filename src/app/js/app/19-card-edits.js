/* ---------- nickname, card style and photo changes need that player's sign-in pass, or else their PIN (or the admin PIN) ---------- */
(function () {
  if (window.__editPin) return;
  window.__editPin = 1;
  try {
    localStorage.removeItem('bdc_punter');
  } catch (_) {} // old Baddy Power login kept the raw PIN: clear it
  const SCRIPT = 'script.google.com/macros/',
    ask = who =>
      new Promise(res => {
        const o = document.createElement('div');
        o.className = 'pin-ov';
        o.setAttribute('role', 'dialog');
        o.setAttribute('aria-modal', 'true');
        o.innerHTML = `<form class="pin-b"><b>${esc(who)}'s PIN</b><p>Only ${esc(who)} (or the boss) can change this card.</p><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="4-digit PIN" required><div><button type="button" class="pin-x">Cancel</button><button type="submit">OK</button></div></form>`;
        document.body.appendChild(o);
        const i = o.querySelector('input');
        setTimeout(() => i.focus(), 30);
        const done = v => {
          o.remove();
          res(v);
        };
        o.querySelector('.pin-x').onclick = () => done(null);
        o.addEventListener('click', e => {
          if (e.target === o) done(null);
        });
        i.addEventListener('input', () => {
          i.value = i.value.replace(/\D/g, '').slice(0, 4);
          if (i.value.length === 4) done(i.value);
        });
        o.querySelector('form').onsubmit = e => {
          e.preventDefault();
          if (/^\d{4}$/.test(i.value)) done(i.value);
        };
      });
  const f0 = window.fetch;
  window.fetch = async function (u, o) {
    try {
      if (String((u && u.url) || u).includes(SCRIPT) && o && typeof o.body === 'string') {
        const d = JSON.parse(o.body);
        if (d && d.player && (d.nickname !== undefined || d.look || d.image) && !d.pin) {
          // signed in as this player (or as the boss): send the sign-in pass instead of asking for the PIN
          const ps = typeof mePass === 'function' ? mePass() : null;
          if (ps && (ps.admin || String(ps.player).toLowerCase() === String(d.player).toLowerCase())) {
            const r0 = await f0.call(this, u, Object.assign({}, o, { body: JSON.stringify(Object.assign({}, d, { pass: ps.pass })) }));
            const j0 = await r0
              .clone()
              .json()
              .catch(() => null);
            if (!(j0 && j0.ok === false && /signed out|sign in/i.test(j0.error || ''))) return r0;
            try {
              localStorage.removeItem('bdc_pass');
            } catch (_) {}
            if (typeof meChrome === 'function') meChrome();
          }
          const pin = await ask(d.player);
          if (!pin) throw new Error('No PIN, no change');
          d.pin = pin;
          o = Object.assign({}, o, { body: JSON.stringify(d) });
          // the PIN is never stored; on success only the player's name is kept, so Home can put their card first
          const r = await f0.call(this, u, o);
          r.clone()
            .json()
            .then(j => {
              if (j && j.ok)
                try {
                  localStorage.setItem('bdc_me', d.player);
                } catch (_) {}
            })
            .catch(() => {});
          return r;
        }
      }
    } catch (e) {
      if (e && /No PIN/.test(e.message))
        return Promise.resolve(
          new Response(JSON.stringify({ ok: false, error: 'No PIN, no change' }), { headers: { 'Content-Type': 'application/json' } })
        );
    }
    return f0.call(this, u, o);
  };
})();

