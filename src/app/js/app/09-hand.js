/* ---------- The Hand (owner, 6 Dec): every current-season card on Home, top of Season stats ----------
   Desktop: an overlapping arc of cards in table order; the podium sits bigger and higher. Hover lifts one
   card out (the only one with its effects running); click opens the usual pop-up.
   Phone: a snap rail, the centred card big, the rest small and dimmed; starts on the logged-in player. */
function handHTML() {
  if (typeof standings === 'undefined' || !standings.length) return '';
  let me = typeof meName === 'function' ? meName() : null;
  if (!me)
    try {
      me = localStorage.getItem('bdc_me') || null;
    } catch (_) {}
  const ph = innerWidth <= 760,
    n = standings.length;
  // podium in the middle (2 1 3), the rest dealt outwards
  const L0 = [],
    R0 = [];
  standings.forEach((s, i) => {
    if (i === 1) L0.push([s, i]);
    else if (i === 2) R0.push([s, i]);
    else if (i > 2) (i % 2 ? R0 : L0).push([s, i]);
  }); // 2 left, 3 right, then 4 right, 5 left...: the bigger wing is always on the right
  const order = L0.reverse().concat([[standings[0], 0]], R0),
    mid = L0.length;
  const one = set =>
    order
      .map(([s, i], j) => {
        const pod = i < 3,
          w = i === 0 ? (ph ? 168 : 157) : ph ? 150 : pod ? 140 : 132; // 1st ~12% bigger than 2nd and 3rd (owner, 13 Dec)
        return `<div class="hd-c${pod ? ' hd-pod' : ''}${s.name === me ? ' hd-me' : ''}" style="--i:${i};--n:${n};--d:${Math.abs(j - mid)}" data-rank="${i + 1}" data-hd="${esc(s.name)}" data-set="${set}"${set === 3 ? '' : ' aria-hidden="true"'}>${s.name === me ? '<span class="hd-you">You</span>' : ''}${cardHTML(cardOf(s.name), w, { compact: true })}</div>`;
      })
      .join('');
  // phone (owner, 7 Dec): one clean row in table order, 1st on the left; no copies, no endless loop
  const cards = ph
    ? standings
        .map(
          (s, i) =>
            `<div class="hd-c${i < 3 ? ' hd-pod' : ''}${s.name === me ? ' hd-me' : ''}" style="--i:${i};--n:${n};--d:${i}" data-rank="${i + 1}" data-hd="${esc(s.name)}" data-set="3">${s.name === me ? '<span class="hd-you">You</span>' : ''}${cardHTML(cardOf(s.name), i === 0 ? 168 : 150, { compact: true })}</div>`
        )
        .join('')
    : one(3);
  return `<div class="hand${ph ? ' hd-rail' : ''}" aria-label="Everyone's card this season">${cards}</div>${ph ? `<div class="hd-hint">← Swipe to find ${me ? 'your card' : "everyone's card"} →</div>` : ''}`;
}
(() => {
  const lay = h => {
    if (h.classList.contains('hd-rail')) return;
    const cs = [...h.children],
      n = cs.length,
      W = h.clientWidth;
    if (!n || !W) return;
    const cw = 132,
      mi = Math.max(
        0,
        cs.findIndex(c => c.dataset.rank === '1')
      ),
      l = mi,
      r = n - 1 - mi,
      half = (W - 170) / 2;
    // 1st dead centre; both wings reach the same distance, so the shorter wing spreads wider
    const E = Math.min(half, cw * 0.74 * Math.max(l, r, 1), cw * 0.95 * Math.max(Math.min(l, r), 1));
    const sl = l ? E / l : 0,
      sr = r ? E / r : 0;
    cs.forEach((c, i) => {
      const d = i - mi,
        f = d < 0 ? d / Math.max(l, 1) : d / Math.max(r, 1),
        x = d < 0 ? d * sl : d * sr;
      c.style.setProperty('--x', x.toFixed(1) + 'px');
      c.style.setProperty('--y', (f * f * 30 - (c.dataset.rank === '1' ? 16 : +c.dataset.rank <= 3 ? 6 : 0)).toFixed(1) + 'px'); // 1st stands proud
      c.style.setProperty('--r', (f * 9).toFixed(2) + 'deg');
      c.style.zIndex = 50 - Math.abs(d) * 2 + (d < 0 ? 0 : -1);
    });
  };
  const rail = h => {
    const r = h.getBoundingClientRect(),
      cx = r.left + r.width / 2;
    [...h.children].forEach(c => {
      const b = c.getBoundingClientRect(),
        d = Math.min(1, Math.abs(b.left + b.width / 2 - cx) / (b.width * 1.1));
      if (!SDA) {
        c.style.setProperty('--k', (1 - d * 0.14).toFixed(3));
        c.style.setProperty('--o', (1 - d * 0.3).toFixed(3));
      }
      c.classList.toggle('hd-on', d < 0.5);
    });
  };
  const SDA = window.CSS && CSS.supports && CSS.supports('animation-timeline: view()');
  const setup = () =>
    document.querySelectorAll('.hand:not([data-hd])').forEach(h => {
      h.dataset.hd = 1;
      if (h.classList.contains('hd-rail')) {
        const me = h.querySelector('[data-set="3"].hd-me') || h.querySelector('[data-set="3"][data-rank="1"]') || h.children[0];
        requestAnimationFrame(() => {
          if (me) h.scrollLeft = me.offsetLeft - (h.clientWidth - me.offsetWidth) / 2;
          rail(h);
        });
        // scale: CSS scroll timeline where supported, otherwise every frame; the middle card's own animations switch on once it settles
        let idle = 0,
          raf = 0;
        h.addEventListener(
          'scroll',
          () => {
            clearTimeout(idle);
            idle = setTimeout(() => rail(h), 120);
            if (!SDA && !raf)
              raf = requestAnimationFrame(() => {
                raf = 0;
                rail(h);
              });
          },
          { passive: true }
        );
      } else lay(h);
    });
  BDC_HOOK.on(setup);
  // a tap on a hand card goes straight to that player's page (owner, 6 Dec)
  document.addEventListener(
    'click',
    e => {
      const c = e.target.closest && e.target.closest('.hand .hd-c');
      if (!c) return;
      e.preventDefault();
      e.stopPropagation();
      location.hash = playerHref(c.dataset.hd);
    },
    true
  );
  addEventListener('resize', () => document.querySelectorAll('.hand:not(.hd-rail)').forEach(lay));
  document.addEventListener('pointerover', e => {
    const c = e.target.closest && e.target.closest('.hand:not(.hd-rail) .hd-c');
    if (!c || c.classList.contains('hd-on')) return;
    const h = c.parentNode,
      cs = [...h.children],
      k = cs.indexOf(c);
    cs.forEach((o, i) => {
      o.classList.toggle('hd-on', o === c);
      o.style.setProperty('--push', i === k ? '0px' : (i < k ? -1 : 1) * Math.max(0, 46 - Math.abs(i - k) * 8) + 'px');
    });
  });
  document.addEventListener('pointerout', e => {
    const h = e.target.closest && e.target.closest('.hand:not(.hd-rail)');
    if (!h || (e.relatedTarget && h.contains(e.relatedTarget))) return;
    [...h.children].forEach(o => {
      o.classList.remove('hd-on');
      o.style.setProperty('--push', '0px');
    });
  });
})();
