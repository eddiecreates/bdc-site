// Weekly trophy (owner, 11 Dec 2026): the gold trophy that's passed round each week, shown on Home
// beside the week winner's card. Plate: the winner's nickname + "WEEK X".
// Sways left to right (45° either side). Live three.js (assets/vendor), model assets/trophy.bin (gzip). Nothing loads until a trophy is on screen;
// it stops drawing when scrolled away or the tab is hidden, and frees its WebGL context when Home goes.
function weekTrophyHTML(p, n) {
  const nick = String(L.nicks[p] || p).toUpperCase();
  return `<div class="wtro" data-wtp="${esc(p)}" data-wtn="${esc(nick)}" data-wk="WEEK ${n}" role="button" tabindex="0" aria-label="Weekly trophy: ${esc(nick)}, week ${n}. Open the showcase"><i class="wtro-glow"></i></div>`;
}
// tap the trophy: its own showcase, page blurred behind
function wtShow(src) {
  const ov = document.createElement('div');
  ov.className = 'wts';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Weekly trophy');
  ov.innerHTML = `<button type="button" class="wts-x" aria-label="Close">×</button>
<div class="wts-in"><div class="wtro wts-t" data-wtn="${esc(src.dataset.wtn)}" data-wk="${esc(src.dataset.wk)}" role="img" aria-label="${esc(src.getAttribute('aria-label').split('.')[0])}"><i class="wtro-glow"></i></div>
<div class="wts-cap"><small>Weekly trophy</small><b>${esc(src.dataset.wtn)}</b><span>${esc(src.dataset.wk.replace('WEEK', 'Week'))} · drag to turn it</span></div></div>`;
  const close = () => {
    document.removeEventListener('keydown', key);
    document.body.classList.remove('wts-open');
    const t = ov.querySelector('.wtro');
    if (t && t._kill) t._kill();
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 250);
    src.focus({ preventScroll: true });
  };
  const key = e => e.key === 'Escape' && close();
  ov.addEventListener('click', e => {
    if (e.target.closest('.wts-x') || !e.target.closest('.wtro')) close();
  });
  document.addEventListener('keydown', key);
  document.body.appendChild(ov);
  document.body.classList.add('wts-open');
  ov.querySelector('.wts-x').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('.wtro');
  if (!t || t.closest('.wts') || t._moved > 6) return;
  wtShow(t);
});
document.addEventListener('keydown', e => {
  const t = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.wtro[role="button"]');
  if (!t) return;
  e.preventDefault();
  wtShow(t);
});
let WT_LIB = null;
const WT_LIVE = new Set(); // running trophies, freed once they leave the page
function wtLib() {
  return (WT_LIB =
    WT_LIB ||
    Promise.all([
      import('./assets/vendor/three.module.min.js'),
      fetch('./assets/trophy.bin').then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    ]).then(async ([T, ab]) => ({ T, parts: wtParse(T, await wtUnzip(ab)) })));
}
async function wtUnzip(ab) {
  const b = new Uint8Array(ab);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return ab;
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function wtParse(T, ab) {
  const dv = new DataView(ab),
    n = dv.getUint32(4, true),
    lo = [0, 1, 2].map(k => dv.getFloat32(8 + k * 4, true)),
    hi = [0, 1, 2].map(k => dv.getFloat32(20 + k * 4, true)),
    parts = [];
  let o = 32;
  for (let p = 0; p < n; p++) {
    const nv = dv.getUint32(o, true),
      nf = dv.getUint32(o + 4, true);
    o += 8;
    const q = new Uint16Array(ab, o, nv * 3);
    o += nv * 6;
    const qn = new Int8Array(ab, o, nv * 3);
    o += nv * 3;
    o += o % 2;
    const idx = new Uint16Array(ab, o, nf * 3);
    o += nf * 6;
    o += (4 - (o % 4)) % 4;
    const pos = new Float32Array(nv * 3),
      nor = new Float32Array(nv * 3),
      uv = new Float32Array(nv * 2);
    for (let i = 0; i < nv; i++) {
      for (let k = 0; k < 3; k++) {
        pos[i * 3 + k] = lo[k] + (q[i * 3 + k] / 65535) * (hi[k] - lo[k]);
        nor[i * 3 + k] = qn[i * 3 + k] / 127;
      }
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (p === 0) {
        const up = Math.abs(nor[i * 3 + 1]) > 0.7;
        uv[i * 2] = (up ? x : x + z) * 0.09;
        uv[i * 2 + 1] = (up ? z : y) * 0.09;
      } else {
        uv[i * 2] = Math.atan2(x, z) / 6.2832 + 0.5;
        uv[i * 2 + 1] = y / 13.55;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(idx, 1));
    parts.push(g);
  }
  return parts;
}
function wtCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
// studio lighting for reflections: a dark room with a few bright softboxes
function wtEnv(T, R) {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x1c1310, side: T.BackSide })));
  const box = (w, h, x, y, z, i, c) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(9, 3, 0, 9, 1, 6, 0xfff1dc);
  box(3, 9, -9, 2, 3, 3.2, 0xffd9b0);
  box(3, 9, 9, 1, -2, 4, 0xffe6c8);
  box(12, 2, 0, -3, 9, 1.4, 0xffffff);
  box(7, 2, 0, 3, -9, 2.4, 0xffc4a0);
  const pm = new T.PMREMGenerator(R),
    t = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return t;
}
// black marble with gold veins (tileable)
let WT_MARBLE = null;
function wtMarble() {
  if (WT_MARBLE) return WT_MARBLE;
  const S = 256,
    H = new Float32Array(4096);
  let sd = 12345;
  for (let i = 0; i < 4096; i++) H[i] = (sd = (sd * 16807) % 2147483647) / 2147483647;
  const h = (x, y) => H[((x & 63) * 64 + (y & 63)) & 4095];
  const vn = (x, y, p) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = h(xi % p, yi % p), b = h((xi + 1) % p, yi % p), c = h(xi % p, (yi + 1) % p), d = h((xi + 1) % p, (yi + 1) % p);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y, p) => {
    let f = 0, a = 0.5;
    for (let o = 0; o < 5; o++, p *= 2, a /= 2) f += a * vn(x * p, y * p, p);
    return f;
  };
  const c = wtCanvas(S, S), g = c.getContext('2d'), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, t = fbm(u, v, 3);
      const m = Math.min(1, Math.pow(1 - Math.abs(Math.sin((u * 2 + v * 3 + t * 3.2) * Math.PI)), 10) + 0.12 * t), i = (y * S + x) * 4;
      im.data[i] = 11 + 206 * m;
      im.data[i + 1] = 9 + 155 * m;
      im.data[i + 2] = 9 + 56 * m;
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return (WT_MARBLE = c);
}
function wtPlate(c, nick, wk) {
  const g = c.getContext('2d'), W = c.width, H = c.height;
  const lg = g.createLinearGradient(0, 0, 0, H);
  lg.addColorStop(0, '#ffe08a');
  lg.addColorStop(0.5, '#c8902a');
  lg.addColorStop(1, '#ffe08a');
  g.fillStyle = lg;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.07})`;
    g.fillRect(0, Math.random() * H, W, 1);
  }
  g.strokeStyle = 'rgba(60,30,5,.75)';
  g.lineWidth = 5;
  g.strokeRect(22, 22, W - 44, H - 44);
  g.strokeStyle = 'rgba(255,255,255,.5)';
  g.lineWidth = 2;
  g.strokeRect(30, 30, W - 60, H - 60);
  const line = (s, y, sz, wt) => {
    g.font = `${wt} ${sz}px Kanit, sans-serif`;
    const w = g.measureText(s).width;
    if (w > W - 140) g.font = `${wt} ${(sz * (W - 140)) / w}px Kanit, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.fillText(s, W / 2 + 1, y + 3);
    g.fillStyle = 'rgba(45,22,4,.92)';
    g.fillText(s, W / 2, y);
  };
  line(nick, H * 0.41, 130, 800);
  line(wk, H * 0.76, 78, 700);
}
// the sweeping highlight on the metal
function wtShine(m, U) {
  m.onBeforeCompile = s => {
    s.uniforms.uShine = U;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uShine;varying vec3 vWP;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\nfloat sd=vWP.y-uShine+vWP.x*0.35;totalEmissiveRadiance+=vec3(1.0,0.84,0.55)*exp(-sd*sd*12.0)*0.8;'
      );
  };
  return m;
}
function wtStart(el, { T, parts }) {
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.outputColorSpace = T.SRGBColorSpace;
  R.toneMapping = T.ACESFilmicToneMapping;
  el.appendChild(R.domElement);
  const sc = new T.Scene();
  sc.environment = wtEnv(T, R);
  sc.add(new T.HemisphereLight(0xffe8cc, 0x2a1408, 0.4));
  const key = new T.DirectionalLight(0xfff1dc, 2.2);
  key.position.set(8, 20, 16);
  const rim = new T.DirectionalLight(0xffc7a0, 1.6);
  rim.position.set(-14, 10, -12);
  sc.add(key, rim);
  const cam = new T.PerspectiveCamera(24, 1, 0.5, 100);
  const U = { value: -50 };
  const mt = new T.CanvasTexture(wtMarble());
  mt.wrapS = mt.wrapT = T.RepeatWrapping;
  mt.colorSpace = T.SRGBColorSpace;
  const pc = wtCanvas(1024, 330), pt = new T.CanvasTexture(pc);
  pt.colorSpace = T.SRGBColorSpace;
  pt.anisotropy = 4;
  const draw = () => {
    wtPlate(pc, el.dataset.wtn, el.dataset.wk);
    pt.needsUpdate = true;
  };
  draw();
  if (document.fonts) document.fonts.load('800 60px Kanit').then(draw, () => {});
  const mats = [
    new T.MeshPhysicalMaterial({ map: mt, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 }),
    wtShine(new T.MeshPhysicalMaterial({ color: 0xf2b544, metalness: 1, roughness: 0.3 }), U),
    wtShine(new T.MeshPhysicalMaterial({ color: 0xffc75a, metalness: 1, roughness: 0.12, clearcoat: 0.4, clearcoatRoughness: 0.06 }), U)
  ];
  const tro = new T.Group();
  parts.forEach((g, i) => tro.add(new T.Mesh(g, mats[i])));
  const plateMat = wtShine(new T.MeshPhysicalMaterial({ map: pt, metalness: 0.85, roughness: 0.32 }), U);
  const plate = new T.Mesh(new T.BoxGeometry(3.9, 1.26, 0.05), plateMat);
  plate.position.set(0, 1.38, 2.3);
  plate.rotation.x = -Math.atan2(0.3, 1.4);
  tro.add(plate);
  // on Home it leans 5° away from the winner's card (top to the left when the card is on its right, as on desktop;
  // top to the right when the card is on its left, as on phones); upright in the showcase
  // (decided by the layout, not by measuring: on first load the card may not be laid out yet, which flipped it:
  // the Home cover puts the trophy left of the card on desktop, right of it on phones)
  const lean = new T.Group(),
    away = innerWidth <= 760 ? -1 : 1;
  lean.rotation.z = el.closest('.wts') ? 0 : (away * 5 * Math.PI) / 180;
  lean.add(tro);
  sc.add(lean);
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    // fit 15.5 units of height, or 8.5 of width on narrow boxes
    const vh = Math.max(15.5, 8.5 / cam.aspect), d = vh / 2 / Math.tan((12 * Math.PI) / 180);
    cam.position.set(0, 7.4, d);
    cam.lookAt(0, 6.85, 0);
    cam.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(() => { fit(); go(); });
  ro.observe(el);
  fit();
  // drag to turn, with a little momentum
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // sways: faces our left, turns to our right, back again (45° either side, ~8.8 s each way)
  const SWAY = Math.PI / 4, LEG = 8.8;
  let off = 0, ph = 0, drag = null;
  el.addEventListener('pointerdown', e => {
    drag = e.clientX;
    el._moved = 0;
    el.setPointerCapture(e.pointerId);
    el.classList.add('grab');
  });
  el.addEventListener('pointermove', e => {
    if (drag == null) return;
    off += (e.clientX - drag) * 0.012;
    el._moved += Math.abs(e.clientX - drag);
    drag = e.clientX;
    go();
  });
  const up = () => {
    drag = null;
    el.classList.remove('grab');
  };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  let raf = 0, t0 = performance.now(), sweep = 1.2;
  function frame(now) {
    raf = 0;
    if (!el.isConnected) return el._kill();
    const dt = Math.min((now - t0) / 1000, 0.05);
    t0 = now;
    if (drag == null) {
      off *= Math.exp(-2.5 * dt); // let go: eases back into the sway
      ph += dt;
    }
    tro.rotation.y = (still ? -0.35 : -Math.cos((ph * Math.PI) / LEG) * SWAY) + off;
    sweep += dt;
    if (sweep > 7) sweep = 0;
    U.value = still ? -50 : sweep < 2 ? -2 + sweep * 9 : -50;
    R.render(sc, cam);
    if (!still && el._vis && !document.hidden) go();
  }
  function go() {
    if (!raf) raf = requestAnimationFrame(t => frame(t));
  }
  el._kill = () => {
    if (el._dead) return;
    el._dead = 1;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    document.removeEventListener('visibilitychange', resume);
    el._io && el._io.disconnect();
    WT_LIVE.delete(el);
    mats.concat(plateMat).forEach(m => m.dispose());
    R.dispose();
    R.forceContextLoss();
  };
  WT_LIVE.add(el);
  el._kick = () => {
    t0 = performance.now();
    go();
  };
  function resume() { if (!document.hidden && el._vis) el._kick(); }
  document.addEventListener('visibilitychange', resume);
  el.classList.add('wt-on');
  go();
}
function wtMount(el) {
  el.dataset.on = '1';
  const io = new IntersectionObserver(
    es => {
      el._vis = es[es.length - 1].isIntersecting;
      if (!el._vis) return;
      if (!el._go) {
        el._go = 1;
        wtLib()
          .then(lib => wtStart(el, lib))
          .catch(() => {
            // Older Safari and devices with WebGL disabled still get a named trophy.
            el.classList.add('wt-on');
            el.innerHTML = `<svg viewBox="0 0 120 230" width="100%" height="100%" aria-hidden="true">
              <defs><linearGradient id="cupGold"><stop stop-color="#916121"/><stop offset=".23" stop-color="#ffec96"/><stop offset=".42" stop-color="#ba7721"/><stop offset=".72" stop-color="#fff4bf"/><stop offset="1" stop-color="#ad701a"/></linearGradient></defs>
              <g fill="url(#cupGold)"><path d="M33 35H5Q5 104 54 106V95Q15 88 16 46H33M87 35H115Q115 104 66 106V95Q105 88 104 46H87"/>
              <path d="M24 23H96Q95 106 68 110L73 158H91V171H29V158H47L52 110Q25 106 24 23"/><rect x="18" y="170" width="84" height="43" rx="5"/></g>
              <rect x="22" y="176" width="76" height="32" rx="2" fill="#251908"/>
              <g fill="#ffe998" text-anchor="middle" font-family="Barlow Condensed" font-weight="700"><text x="60" y="190" font-size="${Math.min(11,110/el.dataset.wtn.length)}">${esc(el.dataset.wtn)}</text><text x="60" y="202" font-size="9">${esc(el.dataset.wk)}</text></g></svg>`;
          });
      } else if (el._kick) el._kick();
    },
    { rootMargin: '120px' }
  );
  io.observe(el);
  el._io = io;
}
BDC_HOOK.on(() => {
  if (!window.WebGLRenderingContext || !window.DecompressionStream) return;
  document.querySelectorAll('.wtro:not([data-on])').forEach(wtMount);
  WT_LIVE.forEach(el => !el.isConnected && el._kill());
});
