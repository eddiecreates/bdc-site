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
      const X = w * (sm ? .42 : .5), A = sm ? 12 : 16;
      const L = f.querySelector('.fc.l'), R = f.querySelector('.fc.r');
      const set = (el, v) => { if (!el) return; el.style.setProperty('transition', 'none', 'important'); el.style.setProperty('transform', v, 'important'); };
      const place = x => { const a = 3 + (A - 3) * k * Math.min(1, x / X);
        set(L, `translateX(-50%) translateX(${-x}px) rotate(${-a}deg)`);
        set(R, `translateX(-50%) translateX(${x}px) rotate(${a}deg)`); };
      let x = 6 + (X - 6) * k;                          // closed = tight stack with a peek
      set(m, `translateX(-50%) translateY(${-18 * k}px)`);
      place(x);
      // never cover the table: keep the right card left of the table's first column, the left card inside the panel
      const t = f.parentElement && f.parentElement.querySelector('.lt-t'), box = f.parentElement;
      for (let i = 0; i < 3 && t && R && L; i++) {
        const tr = t.getBoundingClientRect(), rr = R.getBoundingClientRect(), lr = L.getBoundingClientRect(), br = box.getBoundingClientRect();
        const side = tr.left > lr.left + 20 && tr.top < rr.bottom && tr.bottom > rr.top;   // table beside the fan, not under it
        const limR = side ? tr.left + parseFloat(getComputedStyle(t).paddingLeft || 0) - 2 : Infinity;
        const over = Math.max(rr.right - limR, br.left + 2 - lr.left, 0);
        if (over < 1) break;
        x = Math.max(0, x - over); place(x);
      }
    });
  }
  const go = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
  addEventListener('hashchange', () => setTimeout(go, 60));
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  window.fanScrollUpdate = update;
})();
