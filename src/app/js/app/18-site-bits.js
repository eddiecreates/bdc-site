/* ---------- small site-wide bits: page fade, Compare inside the Deck, hand-awarded trophies, test unlocks ---------- */
/* soft fade between pages on phones */
addEventListener('hashchange', () => {
  if (innerWidth > 760 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = document.getElementById('app');
  if (!a) return;
  a.classList.remove('pg-in');
  void a.offsetWidth;
  a.classList.add('pg-in');
});
/* Compare lives as a tab inside the Deck */
BDC_HOOK.on(() => {
  const h = location.hash,
    isC = /^#compare(\/|$)/.test(h),
    isD = /^#deck(\/|$)/.test(h);
  if (isC) document.querySelectorAll('#nav a[href="#deck"]:not(.on), #tabbar a[href="#deck"]:not(.on)').forEach(a => a.classList.add('on'));
  const app = document.getElementById('app');
  if (!app || !(isC || isD)) return;
  const cur = app.querySelector(':scope > .dk-sw');
  if (cur && cur.dataset.k === (isC ? 'c' : 'd')) return;
  if (cur) cur.remove();
  const d = document.createElement('div');
  d.className = 'dk-sw';
  d.dataset.k = isC ? 'c' : 'd';
  d.setAttribute('role', 'group');
  d.setAttribute('aria-label', 'Deck or Compare');
  d.innerHTML = `<a href="#deck"${isD ? ' class="on" aria-current="page"' : ''}>The Deck</a><a href="#compare"${isC ? ' class="on" aria-current="page"' : ''}>Compare</a>`;
  app.prepend(d);
});

/* TEMPORARY (owner testing, 6 Dec): unlock styles for a player. Remove when he says he's done. */

/* tapping the tab you're already on scrolls back to the top of that page (owner, 7 Dec) */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('#tabbar a[href^="#"], #nav a[href^="#"]');
  if (!a) return;
  const h = a.getAttribute('href'),
    cur = location.hash || '#home';
  if (h !== cur) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
/* a round × in the top right of every pop-up that doesn't have one (owner, 9 Dec). It closes the pop-up the same way its own
   Cancel / Close / Escape does, so nothing new has to be wired per pop-up. */
(() => {
  const PANELS = '.phm-b, .pin-b:not(.me-b), #mb .mcard, .shame, .shp';
  const add = () =>
    document.querySelectorAll(PANELS).forEach(p => {
      if (p.querySelector(':scope > .ux-x')) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ux-x';
      b.setAttribute('aria-label', 'Close');
      b.textContent = '×';
      p.prepend(b);
    });
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('.ux-x');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      const pin = b.closest('.pin-ov');
      if (pin) {
        const c = pin.querySelector('.pin-x');
        if (c) c.click();
        return;
      }
      if (b.closest('#mb')) {
        closeCard();
        return;
      }
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    },
    true
  );
  new MutationObserver(add).observe(document.body, { childList: true, subtree: true });
  add();
})();
