/* ---------- parallax (owner, 13 Dec 2026; very subtle): the page background drifts a few pixels, headings a little,
   panels least, following the cursor on computers or the tilt of the phone. Sets --plx/--ply (-1..1) on <html>;
   css/last/25-grain-and-depth.css moves things with `translate` (so it never fights their own transforms). iPhones only
   give tilt after a tap, so the first tap asks once. Off for reduced motion. Runs once, however often app() runs. */
if (!window.__plx && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.__plx = 1;
  const root = document.documentElement;
  let aim = [0, 0],
    cur = [0, 0],
    raf = 0,
    base = null;
  const step = () => {
    cur = cur.map((v, i) => v + (aim[i] - v) * 0.08);
    root.style.setProperty('--plx', cur[0].toFixed(3));
    root.style.setProperty('--ply', cur[1].toFixed(3));
    raf = Math.abs(aim[0] - cur[0]) + Math.abs(aim[1] - cur[1]) > 0.002 ? requestAnimationFrame(step) : 0;
  };
  const go = () => raf || (raf = requestAnimationFrame(step));
  const clamp = v => Math.max(-1, Math.min(1, v));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener(
      'pointermove',
      e => {
        aim = [clamp((e.clientX / innerWidth) * 2 - 1), clamp((e.clientY / innerHeight) * 2 - 1)];
        go();
      },
      { passive: true }
    );
    document.addEventListener('pointerleave', () => ((aim = [0, 0]), go()));
  } else {
    addEventListener('deviceorientation', e => {
      if (e.beta == null) return;
      if (!base) base = [e.beta, e.gamma];
      // drift the resting angle slowly, so holding the phone at any angle settles back to the middle
      base = [base[0] + (e.beta - base[0]) * 0.01, base[1] + (e.gamma - base[1]) * 0.01];
      aim = [clamp((e.gamma - base[1]) / 20), clamp((e.beta - base[0]) / 20)];
      go();
    });
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function')
      document.addEventListener('pointerup', () => DeviceOrientationEvent.requestPermission().catch(() => {}), { once: true, capture: true });
  }
}
