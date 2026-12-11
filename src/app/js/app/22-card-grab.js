/* ---------- opened card: press and drag to tilt it (phone and mouse), page behind blurred and locked ---------- */
(function () {
  if (window.__cardGrab) return;
  window.__cardGrab = 1;
  const OV = '.pull, #mb';
  const wrap = () =>
    document.querySelectorAll(OV).forEach(ov => {
      ov.querySelectorAll('.pcard, .gh-card').forEach(c => {
        if (c.parentElement.classList.contains('cg-t') || c.closest('.sl-tag')) return;
        const w = document.createElement('div');
        w.className = 'cg-t';
        c.parentNode.insertBefore(w, c);
        w.appendChild(c);
      });
    });
  const sync = () => {
    document.querySelectorAll('.pull:not([data-cg])').forEach(o => {
      o.dataset.cg = 1;
      new MutationObserver(sync).observe(o, { attributes: true, attributeFilter: ['class'] });
    });
    const open = !!document.querySelector('.pull.in, #mb');
    document.documentElement.classList.toggle('cg-open', open);
    if (open) wrap();
  };
  BDC_HOOK.on(sync);

  let g = null,
    swallow = false;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  document.addEventListener(
    'pointerdown',
    e => {
      const t = e.target.closest('.cg-t');
      if (!t || e.button > 0) return;
      g = { t, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      t.style.transition = 'none';
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x,
        dy = e.clientY - g.y;
      if (!g.moved && Math.hypot(dx, dy) < 6) return;
      if (!g.moved) {
        g.moved = true;
        try {
          g.t.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      e.preventDefault();
      const ry = clamp(dx * 0.35, 40),
        rx = clamp(-dy * 0.3, 28);
      g.t.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      g.t.style.setProperty('--cg-x', 50 + ry * 1.1 + '%');
      g.t.style.setProperty('--cg-y', 50 - rx * 1.4 + '%');
      g.t.classList.add('cg-on');
      /* drive the card's own foil, border shine, light and depth the way a mouse hover does on desktop */
      if (typeof applyCard === 'function') {
        const lx = Math.max(0, Math.min(100, 50 + (ry / 40) * 60)),
          ly = Math.max(0, Math.min(100, 50 - (rx / 28) * 60));
        g.t.querySelectorAll('.pcard').forEach(pc => {
          applyCard(pc, lx, ly, true);
          const c = pc.querySelector('.pc-card');
          if (c) c.style.transform = '';
        });
      }
    },
    { passive: false }
  );
  const end = () => {
    if (!g) return;
    const t = g.t;
    if (g.moved) swallow = true; // a drag is not a tap: don't flip or close
    if (g.moved && typeof applyCard === 'function') t.querySelectorAll('.pcard').forEach(pc => applyCard(pc, 50, 50, false));
    t.style.transition = 'transform .7s cubic-bezier(.2,1.4,.4,1)';
    t.style.transform = '';
    t.classList.remove('cg-on');
    g = null;
    setTimeout(() => {
      swallow = false;
    }, 60);
  };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  document.addEventListener(
    'click',
    e => {
      if (swallow) {
        e.preventDefault();
        e.stopPropagation();
        swallow = false;
      }
    },
    true
  );

  /* phone tilt: the opened card (or the card on a player page) follows the phone, smoothed so it doesn't jitter.
     Flat is wherever the phone was held when the card appeared. iPhones ask once, on the first tap. */
  let base = null, cur = [0, 0], aim = [0, 0], who = null, raf = 0, asked = false;
  const target = () => document.querySelector('.pull.in .pcard') || document.querySelector('.plp-c .pcard');
  const step = () => {
    raf = 0;
    if (!who || !who.isConnected || g) return;
    cur = cur.map((v, i) => v + (aim[i] - v) * 0.22);
    applyCard(who, 50 + cur[0] * 50, 50 + cur[1] * 50, true);
    // phone tilt turns the card further than a mouse hover does (up to 30° side to side, 22° up and down)
    const c = who.querySelector('.pc-card');
    if (c) c.style.transform = `perspective(900px) rotateY(${(cur[0] * 30).toFixed(2)}deg) rotateX(${(-cur[1] * 22).toFixed(2)}deg)`;
    if (Math.abs(aim[0] - cur[0]) + Math.abs(aim[1] - cur[1]) > 0.002) raf = requestAnimationFrame(step);
  };
  addEventListener('deviceorientation', e => {
    if (e.beta == null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pc = target();
    if (pc !== who) { who = pc; base = null; cur = [0, 0]; }
    if (!pc) return;
    if (!base) base = [e.beta, e.gamma];
    aim = [Math.max(-1, Math.min(1, (e.gamma - base[1]) / 15)), Math.max(-1, Math.min(1, (e.beta - base[0]) / 15))];
    if (!raf) raf = requestAnimationFrame(step);
  });
  document.addEventListener('pointerup', e => {
    if (asked || !e.target.closest('.pull.in, .plp-c')) return;
    asked = true;
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => {});
  }, true);
})();
