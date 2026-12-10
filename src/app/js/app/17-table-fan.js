/* ---------- table fan opens as it scrolls into the middle of the screen ---------- */
(function () {
  if (window.__fanScroll) return;
  window.__fanScroll = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let ticking = false;
  function amount(el) {
    const r = el.getBoundingClientRect(),
      H = innerHeight;
    const c = (r.top + r.height / 2) / H; // 0 = top of screen, 1 = bottom
    if (c >= 0.4 && c <= 0.6) return 1; // safe zone: middle 20%, fully open
    const d = c < 0.4 ? (c - 0.05) / 0.35 : (0.95 - c) / 0.35;
    return ease(Math.max(0, Math.min(1, d)));
  }
  function update() {
    ticking = false;
    document.querySelectorAll('.lt-fan').forEach(f => {
      const m = f.querySelector('.fc.m');
      if (!m) return;
      const k = reduce.matches ? 1 : amount(f);
      const w = m.offsetWidth || 180,
        sm = innerWidth <= 560;
      const X = w * (sm ? 0.62 : 0.82),
        A = sm ? 9 : 10; /* fully open: spread wide so faces and names show, gentle tilt */
      const L = f.querySelector('.fc.l'),
        R = f.querySelector('.fc.r');
      const set = (el, v) => {
        if (!el) return;
        el.style.setProperty('transition', 'none', 'important');
        el.style.setProperty('transform', v, 'important');
      };
      const place = (xl, xr) => {
        const al = 3 + (A - 3) * k * Math.min(1, xl / X),
          ar = 3 + (A - 3) * k * Math.min(1, xr / X);
        /* open, the podium steps: 1st highest, 2nd a little lower, 3rd lowest */
        set(L, `translateX(-50%) translateX(${-xl}px) translateY(${(sm ? 14 : 46) * k}px) rotate(${-al}deg)`);
        set(R, `translateX(-50%) translateX(${xr}px) translateY(${(sm ? 28 : 64) * k}px) rotate(${ar}deg)`);
      };
      let xl = 6 + (X - 6) * k,
        xr = xl; // closed = tight stack with a peek
      set(m, `translateX(-50%) translateY(${-26 * k}px)`);
      place(xl, xr);
      const t = f.parentElement && f.parentElement.querySelector('.lt-t'),
        box = f.parentElement;
      const fit = (limL, limR, both) => {
        for (let i = 0; i < 3 && R && L; i++) {
          const rr = R.getBoundingClientRect(),
            lr = L.getBoundingClientRect(),
            oR = Math.max(rr.right - limR(rr, lr), 0),
            oL = Math.max(limL() - lr.left, 0);
          if (oR < 1 && oL < 1) break;
          if (both) {
            const o = Math.max(oR, oL);
            xl = Math.max(0, xl - o);
            xr = xl;
          } else {
            xr = Math.max(0, xr - oR);
            xl = Math.max(0, xl - oL);
          }
          place(xl, xr);
        }
      };
      const besideT = (rr, lr) => {
        const tr = t && t.getBoundingClientRect();
        return tr && tr.left > lr.left + 20 && tr.top < rr.bottom && tr.bottom > rr.top ? tr : null;
      };
      /* 1: an even spread that fits inside the panel and beside the table */
      fit(
        () => box.getBoundingClientRect().left + 2,
        (rr, lr) => {
          const tr = besideT(rr, lr);
          return Math.min(
            tr ? tr.left + parseFloat(getComputedStyle(t).paddingLeft || 0) - 2 : Infinity,
            box.getBoundingClientRect().right - 2
          );
        },
        true
      );
      /* 2: then 2nd and 3rd step out another 20% of a card each: out of the panel is fine, but not off the screen or onto the table's numbers */
      {
        const cap = w * 0.86 * k; /* side cards always overlap the middle one a little */
        xl = Math.min(cap, xl + w * 0.2 * k);
        xr = Math.min(cap, xr + w * 0.2 * k);
        place(xl, xr);
        fit(
          () => 4,
          (rr, lr) => {
            const tr = besideT(rr, lr),
              num = tr ? t.querySelector('.ltr:not(.ltr-h) .p') : null;
            return Math.min(num ? num.getBoundingClientRect().left - 6 : Infinity, innerWidth - 4);
          },
          false
        );
      }
    });
  }
  const go = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', go, { passive: true });
  addEventListener('resize', go);
  addEventListener('hashchange', () => setTimeout(go, 60));
  BDC_HOOK.on(go);
  window.fanScrollUpdate = update;
})();
