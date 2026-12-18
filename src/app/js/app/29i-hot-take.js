/* ---------- Roast me (owner, 18 Dec 2026; was Hot Take) ----------
   A button on every player's row on Results: an AI stand-up roast of that player's whole career, made by the sheet
   script from the official results (feat 'hottake'), a fresh one every press, inside the shared £5 a month. It opens in
   a frosted glass pop-up, never inside the page. Anyone can press it, for anyone. From the third press of the day on
   this device the site answers with a joke about how keen you are instead (no AI call). */
const HT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="currentColor"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor" opacity=".7"/></svg>';
function htBtn(p) {
  return `<button type="button" class="ht-btn" data-ht="${esc(p)}" aria-haspopup="dialog">${HT_ICON}<span>Roast me</span></button>`;
}
const HT_WAIT = ['Checking the records', 'Finding the weak spots', 'Sharpening the punchlines', 'Warming up the crowd'];
/* third press of the day and after: a silly line instead of a roast (owner) */
const HT_KEEN = [
  'Three roasts in one day? Are you enjoying this a bit too much? Go and throw some darts instead.',
  'Again? At this point it’s not a roast, it’s a hobby. Seek help, or at least a dartboard.',
  'You’ve read enough. The roaster is having a lie down and suggests you do the same.',
  'Steady on. Three roasts a day is the recommended limit, and you’re clearly a man who ignores limits. Like doubles.'
];
function htCount() {
  const k = 'bdc_roasts_' + new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
  let n = 0;
  try {
    n = +(localStorage.getItem(k) || 0) + 1;
    Object.keys(localStorage).forEach(x => x.startsWith('bdc_roasts_') && x !== k && localStorage.removeItem(x));
    localStorage.setItem(k, String(n));
  } catch (_) {}
  return n;
}
function htOpen(p, src) {
  document.querySelector('.htk-ov') && document.querySelector('.htk-ov').remove();
  const nick = L.nicks && L.nicks[p] && L.nicks[p] !== p ? L.nicks[p] : '';
  const ov = document.createElement('div');
  ov.className = 'htk-ov';
  ov.innerHTML = `<div class="htk" id="htk" role="dialog" aria-modal="true" aria-labelledby="htk-t">
<button type="button" class="htk-x" aria-label="Close">×</button>
<div class="htk-k">${HT_ICON}<span>Roast</span></div>
<h2 class="htk-t" id="htk-t">${esc(p)}</h2>${nick ? `<p class="htk-n">${esc(nick)}</p>` : ''}
<div class="htk-b" aria-live="polite"><p class="htk-w"><i class="htk-spin">${HT_ICON}</i><span>${HT_WAIT[0]}…</span></p></div>
<p class="htk-f">An AI roast of the whole career, from the club's own results.</p></div>`;
  const press = htCount();
  const close = () => {
    document.removeEventListener('keydown', key);
    clearInterval(tick);
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 260);
    document.body.classList.remove('htk-open');
    src && src.focus({ preventScroll: true });
  };
  const key = e => e.key === 'Escape' && close();
  ov.addEventListener('click', e => {
    if (e.target === ov || e.target.closest('.htk-x')) close();
  });
  document.addEventListener('keydown', key);
  document.body.appendChild(ov);
  document.body.classList.add('htk-open');
  ov.querySelector('.htk-x').focus({ preventScroll: true });
  let i = 0;
  const tick = setInterval(() => {
    const w = ov.querySelector('.htk-w span');
    if (w) w.textContent = HT_WAIT[++i % HT_WAIT.length] + '…';
  }, 1500);
  if (press >= 3) {
    setTimeout(() => {
      clearInterval(tick);
      const b = ov.querySelector('.htk-b');
      if (b && ov.isConnected) {
        b.innerHTML = `<p class="htk-q">${HT_KEEN[(press - 3) % HT_KEEN.length]}</p>`;
        ov.querySelector('.htk-f').textContent = 'Come back tomorrow for more abuse.';
      }
    }, 900);
    return;
  }
  BDC_FLAGS.call({ feat: 'hottake', player: p }, 40000)
    .catch(() => null)
    .then(r => {
      clearInterval(tick);
      const b = ov.querySelector('.htk-b');
      if (!b || !ov.isConnected) return;
      if (r && r.ok && r.take) {
        b.innerHTML = `<p class="htk-q">${esc(r.take)}</p>`;
        ov.querySelector('.htk-f').textContent = 'AI roast of the whole career, from the club’s own results. Press again for a different one.';
      } else
        b.innerHTML = `<p class="htk-e">${
          r && r.error && r.error !== 'unknown' ? esc(r.error) : r && (r.unavailable || r.error === 'unknown') ? 'The roaster’s off the clock right now. Try again later.' : 'Couldn’t reach the roaster. Try again in a minute.'
        }</p>`;
    });
}
if (!window.__hton) {
  window.__hton = 1;
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ht]');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    window.__ht(b.dataset.ht, b);
  });
}
window.__ht = htOpen;
