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

function pkRise() {
  if (typeof PWR_WEEKS === 'undefined' || N < 2 || typeof standings === 'undefined') return '';
  const k = Math.min(4, N - 1),
    key = p => PWR_AKA[p] || p,
    at = (i, p) => {
      const o = PWR_WEEKS[i] || {};
      return o[key(p)] == null ? 1000 : o[key(p)];
    };
  const played = p => L.nights.slice(N - k).some(n => n.r.some(r => r.p === p));
  const ups = standings
    .map(s => s.name)
    .filter(played)
    .map(p => ({ p, d: Math.round(at(N - 1, p) - at(N - 1 - k, p)), now: Math.round(at(N - 1, p)) }))
    .filter(x => x.d > 0)
    .sort((a, b) => b.d - a.d)
    .slice(0, 3);
  if (!ups.length) return '';
  return `<div class="pkp-rise"><small>On the rise</small><em>Power gained, last ${k} week${k > 1 ? 's' : ''}</em>${ups.map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 1}</i><span>${esc(x.p)}<em>now ${x.now}</em></span><b>+${x.d}</b></div>`).join('')}</div>`;
}
function peakPowerHTML() {
  const seen = new Set(),
    pk = Object.keys(PWR)
      .filter(p => !PWR_AKA[p])
      .map(p => ({ p, ...PWR[p].pk }))
      .filter(x => x.w)
      .sort((a, b) => b.v - a.v)
      .slice(0, 6);
  if (!pk.length) return '';
  const t = pk[0];
  return `<section class="pkp"><div><h2 class="pg-t wk-t">Peak power</h2><div class="kick" style="margin-top:10px">The highest power rating anyone has ever reached</div></div>
<div class="pkp-g pkp-3"><div class="pkp-top" data-open="${esc(t.p)}"><div class="pkp-tx"><small>Highest power ever</small><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${t.v}</b><span>${esc(t.p)} · Season ${t.s}, week ${t.w}</span></div>${ST[t.p] || IMAGES[t.p] ? `<div class="pkp-card">${cardHTML(cardOf(t.p), 132, { compact: true })}</div>` : ''}</div>${pkRise()}
<div class="pkp-l">${pk
    .slice(1)
    .map((x, i) => `<div data-open="${esc(x.p)}"><i>${i + 2}</i><span>${esc(x.p)}<em>S${x.s} · wk ${x.w}</em></span><b>${x.v}</b></div>`)
    .join('')}</div></div></section>`;
}
