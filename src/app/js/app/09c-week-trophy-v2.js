// Weekly trophy showcase, v2 (owner preview, 16 Dec 2026; goes with 05d). On Home the trophy is part of the cover's scene
// (05c, assets/scene from the owner's handoff). Tapping it (.cov-cup, laid over the trophy) opens this showcase: the page
// blurred behind, the big trophy with the winner's nickname and week on its plate, swaying 45° either side; drag to turn
// it and it eases back. Uses the scene's own engine and model (assets/scene/engine.js, BDC-Gold.glb): one trophy, one copy
// of three.js. Still under reduced motion.
function wtShow2(src) {
  const ov = document.createElement('div');
  ov.className = 'wts wts2';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Weekly trophy');
  ov.innerHTML = `<button type="button" class="wts-x" aria-label="Close">×</button>
<div class="wts-in"><div class="wtro wts-t" data-on="v2" role="img" aria-label="Weekly trophy: ${esc(src.dataset.wtn)}, ${esc(src.dataset.wk.toLowerCase())}"><i class="wtro-glow"></i></div>
<div class="wts-cap"><small>Weekly trophy</small><b>${esc(src.dataset.wtn)}</b><span>${esc(src.dataset.wk.replace('WEEK', 'Week'))} · drag to turn it</span></div></div>`;
  const t = ov.querySelector('.wtro');
  const close = () => {
    document.removeEventListener('keydown', key);
    document.body.classList.remove('wts-open');
    t._kill && t._kill();
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 250);
    src.focus({ preventScroll: true });
  };
  const key = e => e.key === 'Escape' && close();
  ov.addEventListener('click', e => {
    if (e.target.closest('.wts-x') || (!e.target.closest('.wtro') && !t._moved)) close();
    t._moved = 0;
  });
  document.addEventListener('keydown', key);
  document.body.appendChild(ov);
  document.body.classList.add('wts-open');
  ov.querySelector('.wts-x').focus({ preventScroll: true });
  wtStart2(t, src.dataset.wtn, +String(src.dataset.wk).replace(/\D/g, ''));
}
// added once (app() runs again when fresh results arrive; twice meant two showcases stacked, owner's bug 16 Dec 2026)
window.__wt2 = wtShow2;
if (!window.__wt2on) {
  window.__wt2on = 1;
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.cov-cup');
    if (t && !document.querySelector('.wts')) window.__wt2(t);
  });
}
async function wtStart2(el, name, week) {
  let gpu;
  try {
    const [{ startTrophy }, bytes] = await Promise.all([
      import('./assets/scene/engine.js'),
      fetch('./assets/scene/BDC-Gold.glb').then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    ]);
    if (!el.isConnected) return;
    gpu = await startTrophy(bytes);
  } catch (_) {
    el.classList.add('wt-poster'); // no WebGL: the still picture of the trophy
    return;
  }
  if (!el.isConnected) return gpu.dispose();
  if (document.fonts) await document.fonts.load('800 60px Kanit').catch(() => {});
  gpu.label(name, week);
  el.prepend(gpu.canvas);
  el.classList.add('wt-on');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, last = 0, ph = 0, drag = null, off = 0;
  el.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, o: off };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    off = drag.o + (e.clientX - drag.x) * 0.6;
    if (Math.abs(e.clientX - drag.x) > 6) el._moved = 1;
    if (still) gpu.draw(off);
  });
  const up = () => (drag = null);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  function frame(now) {
    if (!el.isConnected) return el._kill();
    if (last) ph += Math.min(65, now - last) * 0.00036; // ~8.8 s from one side to the other
    last = now;
    if (!drag) off *= 0.94; // let go: it eases back into the sway
    gpu.draw(Math.sin(ph) * 45 + off);
    raf = requestAnimationFrame(frame);
  }
  el._kill = () => {
    cancelAnimationFrame(raf);
    gpu.dispose();
    gpu.canvas.remove();
    el._kill = null;
  };
  if (still) gpu.draw(0);
  else raf = requestAnimationFrame(frame);
}
