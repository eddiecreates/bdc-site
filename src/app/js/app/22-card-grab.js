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
  new MutationObserver(sync).observe(document.body, { childList: true });
  new MutationObserver(sync).observe(document.getElementById('modal') || document.body, { childList: true, subtree: true });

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
})();
