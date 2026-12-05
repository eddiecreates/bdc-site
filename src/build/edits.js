/* ---------- nickname, card style and photo changes ask for that player's PIN (or the admin PIN) ---------- */
(function () {
  if (window.__editPin) return; window.__editPin = 1;
  const SCRIPT = 'script.google.com/macros/', ask = who => new Promise(res => {
    const o = document.createElement('div'); o.className = 'pin-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<form class="pin-b"><b>${esc(who)}'s PIN</b><p>Only ${esc(who)} (or the boss) can change this card.</p><input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="4-digit PIN" required><div><button type="button" class="pin-x">Cancel</button><button type="submit">OK</button></div></form>`;
    document.body.appendChild(o); const i = o.querySelector('input'); setTimeout(() => i.focus(), 30);
    const done = v => { o.remove(); res(v); };
    o.querySelector('.pin-x').onclick = () => done(null);
    o.addEventListener('click', e => { if (e.target === o) done(null); });
    i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 4); if (i.value.length === 4) done(i.value); });
    o.querySelector('form').onsubmit = e => { e.preventDefault(); if (/^\d{4}$/.test(i.value)) done(i.value); };
  });
  const f0 = window.fetch;
  window.fetch = async function (u, o) {
    try {
      if (String(u && u.url || u).includes(SCRIPT) && o && typeof o.body === 'string') {
        const d = JSON.parse(o.body);
        if (d && d.player && (d.nickname !== undefined || d.look || d.image) && !d.pin) {
          let me = null; try { me = JSON.parse(localStorage.getItem('bdc_punter') || 'null'); } catch (_) {}
          const pin = me && me.player && me.player.toLowerCase() === String(d.player).toLowerCase() ? me.pin : await ask(d.player);
          if (!pin) throw new Error('No PIN, no change');
          d.pin = pin; o = Object.assign({}, o, { body: JSON.stringify(d) });
        }
      }
    } catch (e) { if (e && /No PIN/.test(e.message)) return Promise.resolve(new Response(JSON.stringify({ ok: false, error: 'No PIN, no change' }), { headers: { 'Content-Type': 'application/json' } })); }
    return f0.call(this, u, o);
  };
})();
