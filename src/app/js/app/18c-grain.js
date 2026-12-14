/* ---------- grain moves with the page (owner, 14 Dec 2026): the fixed grain layer's tile is shifted by the scroll, so the
   grain reads as part of the page rather than a screen in front of it. Runs once, however often app() runs. ---------- */
if (!window.__grain) {
  window.__grain = 1;
  const g = document.getElementById('grain');
  let raf = 0;
  addEventListener(
    'scroll',
    () =>
      g &&
      (raf ||
        (raf = requestAnimationFrame(() => {
          raf = 0;
          g.style.setProperty('--gy', -(scrollY % 100) + 'px');
        }))),
    { passive: true }
  );
}
