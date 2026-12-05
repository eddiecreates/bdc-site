/* ---------- table fan opens as it scrolls into the middle of the screen ---------- */
(function () {
  if (window.__fanScroll) return; window.__fanScroll = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let ticking = false;
  function amount(el) {
    const r = el.getBoundingClientRect(), H = innerHeight;
    const c = (r.top + r.height / 2) / H;           // 0 = top of screen, 1 = bottom
    if (c >= .4 && c <= .6) return 1;                // safe zone: middle 20%, fully open
    const d = c < .4 ? (c - .05) / .35 : (.95 - c) / .35;
    return ease(Math.max(0, Math.min(1, d)));
  }
  function update() {
    ticking = false;
    document.querySelectorAll('.lt-fan').forEach(f => {
      const m = f.querySelector('.fc.m'); if (!m) return;
      const k = reduce.matches ? 1 : amount(f);
      const w = m.offsetWidth || 180, sm = innerWidth <= 560;
      const X = w * (sm ? .44 : .56), A = sm ? 13 : 18;
      const set = (el, v) => { if (!el) return; el.style.setProperty('transition', 'transform .15s linear', 'important'); el.style.setProperty('transform', v, 'important'); };
      const x = 6 + (X - 6) * k, a = 3 + (A - 3) * k;   // closed = tight stack with a peek
      set(f.querySelector('.fc.l'), `translateX(-50%) translateX(${-x}px) rotate(${-a}deg)`);
      set(f.querySelector('.fc.r'), `translateX(-50%) translateX(${x}px) rotate(${a}deg)`);
      set(m, `translateX(-50%) translateY(${-18 * k}px)`);
    });
  }
  const go = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
  addEventListener('hashchange', () => setTimeout(go, 60));
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  window.fanScrollUpdate = update;
})();
