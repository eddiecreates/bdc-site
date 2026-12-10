/* ---------- phone Home: big title at the top that folds to the small header on scroll ---------- */
(function () {
  if (window.__bigTitle) return;
  window.__bigTitle = 1;
  const isHome = () => /^#?(home)?$/.test(location.hash.split('/')[0]);
  const measure = () => {
    if (typeof hdMeasure === 'function') {
      hdMeasure();
      setTimeout(hdMeasure, 700);
    }
  };
  const sync = () => {
    document.body.classList.toggle('at-home', isHome());
    measure();
  };
  addEventListener('hashchange', sync);
  new MutationObserver(m => {
    if (!document.body.classList.contains('mini')) measure();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  sync();
})();
