/* ---------- small site-wide bits: page fade, Compare inside the Deck, hand-awarded trophies, test unlocks ---------- */
/* soft fade between pages on phones */
addEventListener('hashchange', () => { if (innerWidth > 760 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const a = document.getElementById('app'); if (!a) return; a.classList.remove('pg-in'); void a.offsetWidth; a.classList.add('pg-in'); });
/* Compare lives as a tab inside the Deck */
BDC_HOOK.on(() => { const h = location.hash, isC = /^#compare(\/|$)/.test(h), isD = /^#deck(\/|$)/.test(h);
  if (isC) document.querySelectorAll('#nav a[href="#deck"]:not(.on), #tabbar a[href="#deck"]:not(.on)').forEach(a => a.classList.add('on'));
  const app = document.getElementById('app'); if (!app || !(isC || isD)) return;
  const cur = app.querySelector(':scope > .dk-sw'); if (cur && cur.dataset.k === (isC ? 'c' : 'd')) return; if (cur) cur.remove();
  const d = document.createElement('div'); d.className = 'dk-sw'; d.dataset.k = isC ? 'c' : 'd'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Deck or Compare');
  d.innerHTML = `<a href="#deck"${isD ? ' class="on" aria-current="page"' : ''}>The Deck</a><a href="#compare"${isC ? ' class="on" aria-current="page"' : ''}>Compare</a>`;
  app.prepend(d); });


/* TEMPORARY (owner testing, 6 Dec): unlock styles for a player. Remove when he says he's done. */
const BDC_TEST_UNLOCKS = {};

/* tapping the tab you're already on scrolls back to the top of that page (owner, 7 Dec) */
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#tabbar a[href^="#"], #nav a[href^="#"]'); if (!a) return;
  const h = a.getAttribute('href'), cur = location.hash || '#home'; if (h !== cur) return;
  e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
