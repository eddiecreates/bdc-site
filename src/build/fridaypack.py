# ---------- 16. Friday pack: winner card reveal inside the site ----------
FP_JS = r"""
function fpTear(PW) { const raw = []; let x = 0;
  const a = Math.random() * 6.28, b = Math.random() * 6.28;
  while (x < PW) { const k = x / PW; raw.push([x, 54 + k * 10 + Math.sin(k * 7 + a) * 1.6 + Math.sin(k * 17 + b) * .8 + (Math.random() - .5) * 1.2]); x += 5 + Math.random() * 4; }
  raw.push([PW, 64 + (Math.random() - .5) * 2]);
  return raw.map((p, i) => i && i < raw.length - 1 ? [p[0], (raw[i - 1][1] + p[1] * 2 + raw[i + 1][1]) / 4] : p); }
function packDue() {
  if (!N) return false; const cur = L.nights[N - 1], now = new Date(); if (now.getDay() !== 5) return false;
  const m = /(\d{1,2})\s+([A-Za-z]{3})/.exec(cur.date || ''); if (!m || +m[1] !== now.getDate() || 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 !== now.getMonth()) return false;
  try { return localStorage.getItem('bdc_pack') !== SEASON + '-' + cur.n; } catch (e) { return true; } }
function fridayPack() {
  if (!N || document.querySelector('.fp')) return;
  const cur = L.nights[N - 1], wr = cur.r.find(r => r.f === 1); if (!wr || !ST[wr.p]) return;
  const w = wr.p, PW = 250, PH = 400, pts = fpTear(PW), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anim = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }, o)).finished;
  const inner = pts.map(([x, y], i) => [x, Math.max(30, y - 20 - Math.sin(i * .9) * 1.5)]);
  const polyIn = `polygon(${inner.map(([x, y]) => x + 'px ' + y + 'px').join(',')},${PW}px ${PH}px,0px ${PH}px)`;
  const poly = up => up ? `polygon(0px 0px,${PW}px 0px,${pts.slice().reverse().map(([x, y]) => x + 'px ' + (y + 2) + 'px').join(',')})` : `polygon(${pts.map(([x, y]) => x + 'px ' + y + 'px').join(',')},${PW}px ${PH}px,0px ${PH}px)`;
  const dPath = a => { if (a.length < 3) return a.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
    let s = `M${a[0][0].toFixed(1)} ${a[0][1].toFixed(1)}`; for (let i = 1; i < a.length - 1; i++) { const mx = (a[i][0] + a[i + 1][0]) / 2, my = (a[i][1] + a[i + 1][1]) / 2; s += ` Q${a[i][0].toFixed(1)} ${a[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; }
    const l = a[a.length - 1]; return s + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; };
  const crk = '<svg class="fpp-crk" viewBox="0 0 250 400" preserveAspectRatio="none"><rect width="250" height="400" filter="url(#fpcrk)"/></svg>';
  const fx = '<div class="fpp-sh"></div>' + crk + '<div class="fpp-gl"></div><div class="fpp-st"></div>';
  const glint = [[12, 16], [84, 24], [18, 82], [80, 76], [70, 40]].map(([x, y], i) => `<i class="fpp-tw" style="left:${x}%;top:${y}%;animation-delay:${i * .7}s"></i>`).join('');
  const sheet = `<div class="fpp-part fpp-top fpp-tt">${fx}</div><div class="fpp-part fpp-body">${fx}<div class="fpp-pinch"></div><div class="fpp-pinch b"></div><div class="fpp-edge"></div>${glint}</div><div class="fpp-part fpp-bot fpp-tb">${fx}</div><div class="fpp-art"><span class="fpp-logo">BDC</span><div class="fpp-msg">Champion of the week</div><div class="fpp-sub">WEEK ${cur.n} · 1 CARD</div></div>`;
  const ov = document.createElement('div'); ov.className = 'fp';
  ov.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fpcrk" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.022 0.035" numOctaves="4" seed="11"/><feDiffuseLighting lighting-color="#fff" surfaceScale="3"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting></filter><filter id="fprough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="1.6"/></filter></svg>
<button class="pull-x fp-x" aria-label="Close">×</button>
<div class="fp-st idle"><div class="fp-rays"></div><div class="fp-ring"></div><div class="fp-floor"></div><div class="fp-flash"></div>
<div class="fp-follow fp-backl"><div class="fp-in" style="clip-path:${polyIn}"></div></div>
<div class="fp-follow fp-card"><div class="fp-cbox">${cardHTML(cardOf(w), 240)}</div></div>
<div class="fp-cap"><span class="fp-ban">Week ${cur.n} winner</span><b>${esc(w)}</b><small>${wr.tot} point${wr.tot === 1 ? '' : 's'} and the weekly trophy</small></div>
<div class="fp-follow fp-tilt"><div class="fp-pk"><div class="fp-sheet fp-lo" style="clip-path:${poly(false)}">${sheet}</div><div class="fp-sheet fp-up" style="clip-path:${poly(true)}">${sheet}<span class="fp-fold"></span></div>
<svg class="fp-rip fp-rip2" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none"><path class="fp-sh2" d=""/><path class="fp-sil" d=""/></svg><svg class="fp-rip fp-rip1" viewBox="0 0 ${PW} ${PH}" preserveAspectRatio="none"><path class="fp-fib" d=""/><path class="fp-fib2" d=""/></svg></div></div>
<div class="fp-hint">Grab the top and <b>drag right</b> to tear it open</div></div>`;
  document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('in'));
  const st = ov.querySelector('.fp-st'), tilt = ov.querySelector('.fp-tilt'), up = ov.querySelector('.fp-up'), fold = ov.querySelector('.fp-fold'), r1 = ov.querySelector('.fp-rip1'), fib = ov.querySelector('.fp-fib'), fib2 = ov.querySelector('.fp-fib2'), sil = ov.querySelector('.fp-sil'), card = ov.querySelector('.fp-card'), back = ov.querySelector('.fp-backl'), sh2 = ov.querySelector('.fp-sh2'), hint = ov.querySelector('.fp-hint');
  const set = (k, v) => st.style.setProperty(k, v);
  let done = false, down = false, p = 0;
  const peel = q => `perspective(700px) translate(${q * 12}px,${-q * 14}px) rotate(${q * 9}deg) rotateX(${q * 34}deg)`;
  const tearTo = q => { const part = pts.filter(([x]) => x <= q * PW); if (part.length > 1) { fib.setAttribute('d', dPath(part.map(([x, y]) => [x, y - .6]))); fib2.setAttribute('d', dPath(part.map(([x, y]) => [x, y - 2.6]))); sil.setAttribute('d', dPath(part.map(([x, y]) => [x, y + .8]))); sh2.setAttribute('d', dPath(part.map(([x, y]) => [x, y + 3.2]))); }
    up.style.transform = r1.style.transform = peel(q); fold.style.opacity = q; };
  const light = (x, y) => { const r = st.getBoundingClientRect(), nx = Math.max(0, Math.min(1, (x - r.left) / r.width)), ny = Math.max(0, Math.min(1, (y - r.top) / r.height));
    set('--lx', (36 + nx * 28) + '%'); set('--ly', (26 + ny * 30) + '%'); set('--mx', (40 + nx * 20) + '%'); set('--sx', (66 - nx * 32) + '%');
    if (!down) { set('--ry', ((nx - .5) * 30) + 'deg'); set('--rx', ((.5 - ny) * 20) + 'deg'); set('--tx', ((nx - .5) * 22) + 'px'); set('--ty', ((ny - .5) * 14) + 'px'); } };
  const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 350); };
  ov.querySelector('.fp-x').onclick = close; ov.addEventListener('click', e => { if (st.classList.contains('done') && !e.target.closest('.fp-card')) close(); });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  st.addEventListener('pointermove', e => { if (done) return; st.classList.remove('idle'); light(e.clientX, e.clientY);
    if (down) { const r = tilt.getBoundingClientRect(); p = Math.max(p, Math.min(1, (e.clientX - r.left) / r.width)); tearTo(p); } });
  st.addEventListener('pointerleave', () => { if (done || down) return; st.classList.add('idle'); ['--rx', '--ry', '--lx', '--ly', '--mx', '--sx', '--tx', '--ty'].forEach(v => st.style.removeProperty(v)); });
  tilt.addEventListener('pointerdown', e => { if (done) return; const r = tilt.getBoundingClientRect(); if (e.clientY - r.top > r.height * .4) { hint.classList.remove('nudge'); void hint.offsetWidth; hint.classList.add('nudge'); return; }
    down = true; st.setPointerCapture(e.pointerId); e.preventDefault(); });
  st.addEventListener('pointerup', () => { if (done || !down) return; down = false; if (p > .55) open(); else { p = 0; up.style.transition = r1.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)'; fold.style.opacity = 0; fib.setAttribute('d', ''); fib2.setAttribute('d', ''); sil.setAttribute('d', ''); sh2.setAttribute('d', ''); up.style.transform = r1.style.transform = ''; setTimeout(() => { up.style.transition = r1.style.transition = ''; }, 360); } });
  const burst = (n, col, spread) => { for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'fp-spk'; s.style.background = col; if (i % 3 === 0) { s.style.width = '10px'; s.style.height = '4px'; s.style.borderRadius = '2px'; } st.appendChild(s); const a = Math.random() * 6.28, d = spread * (.5 + Math.random());
    anim(s, [{ transform: 'translate(-50%,-50%) rotate(0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 720}deg) scale(.2)`, opacity: 0 }], { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }).then(() => s.remove()); } };
  async function open() { done = true; hint.style.opacity = 0; st.classList.remove('idle'); ['--rx', '--ry'].forEach(v => set(v, '0deg')); ['--tx', '--ty'].forEach(v => set(v, '0px'));
    tearTo(1);
    const fly = [{ transform: peel(1) }, { transform: 'perspective(700px) translate(230px,-320px) rotate(40deg) rotateX(70deg)', opacity: 0 }];
    anim(r1, fly, { duration: RM ? 1 : 750, easing: 'cubic-bezier(.3,.5,.4,1)' });
    await anim(up, fly, { duration: RM ? 1 : 750, easing: 'cubic-bezier(.3,.5,.4,1)' });
    try { localStorage.setItem('bdc_pack', SEASON + '-' + cur.n); } catch (e) {}
    await anim(card, [{ transform: 'translateY(0)' }, { transform: 'translateY(-150px)' }], { duration: RM ? 1 : 900, easing: 'cubic-bezier(.4,0,.2,1)' });
    anim(back, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(330px) rotate(8deg)', opacity: 1, offset: .65 }, { transform: 'translateY(560px) rotate(12deg)', opacity: 0 }], { duration: RM ? 1 : 650, easing: 'cubic-bezier(.6,0,.9,.4)' });
    anim(tilt, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(330px) rotate(8deg)', opacity: 1, offset: .65 }, { transform: 'translateY(560px) rotate(12deg)', opacity: 0 }], { duration: RM ? 1 : 650, easing: 'cubic-bezier(.6,0,.9,.4)' });
    ov.querySelector('.fp-floor').style.opacity = 0;
    ov.querySelector('.fp-rays').classList.add('on');
    await new Promise(r => setTimeout(r, RM ? 0 : 420)); card.classList.add('out');
    await anim(card, [{ transform: 'translateY(-150px)' }, { transform: 'translateY(4px) scale(1.14)' }], { duration: RM ? 1 : 750, easing: 'cubic-bezier(.2,1.3,.4,1)' });
    anim(ov.querySelector('.fp-flash'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(10)' }], { duration: 900 });
    anim(ov.querySelector('.fp-ring'), [{ opacity: .9, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(3.2)' }], { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)' });
    burst(40, '#f6dc8a', 260); burst(22, '#ffffff', 200); burst(14, 'var(--acc)', 230);
    st.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(0,0)' }], { duration: 380 });
    await anim(card, [{ transform: 'translateY(4px) scale(1.14)' }, { transform: 'translateY(-16px) scale(1)' }], { duration: RM ? 1 : 500, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    const cap = ov.querySelector('.fp-cap'); cap.style.opacity = 1;
    anim(cap.querySelector('.fp-ban'), [{ opacity: 0, transform: 'scale(2.2) rotate(-6deg)' }, { opacity: 1, transform: 'scale(1) rotate(-3deg)' }], { duration: RM ? 1 : 420, easing: 'cubic-bezier(.2,1.5,.4,1)' });
    anim(cap.querySelector('b'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 180 });
    anim(cap.querySelector('small'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 380 });
    setTimeout(() => burst(16, '#f6dc8a', 180), 500);
    st.classList.add('done'); }
}
window.__fp = fridayPack;
"""
FP_CSS = r"""/* Friday pack */
.fp{position:fixed;inset:0;z-index:300;display:grid;place-items:center;background:rgba(6,7,9,0);backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0);transition:background .35s,backdrop-filter .35s;overflow:hidden}
.fp.in{background:rgba(6,7,9,.8);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.fp .pull-x{opacity:0}.fp.in .pull-x{opacity:1}
.fp-st{position:relative;width:min(560px,100vw);height:min(760px,100vh);perspective:1200px;touch-action:none;user-select:none;-webkit-user-select:none;opacity:0;transform:scale(.94);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.3,1.2);--lx:40%;--ly:30%;--mx:50%;--sx:60%;--rx:0deg;--ry:0deg;--tx:0px;--ty:0px}
.fp.in .fp-st{opacity:1;transform:none}
.fp-floor{position:absolute;left:50%;top:50%;width:250px;height:32px;margin:200px 0 0 -125px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.8),transparent);filter:blur(5px);transition:opacity .4s}
.fp-follow{position:absolute;left:50%;top:50%;width:250px;height:400px;margin:-220px 0 0 -125px;transform-style:preserve-3d;transform:translate(var(--tx),var(--ty)) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.fp-st.idle .fp-follow{animation:fphov 5s ease-in-out infinite}
.fp-tilt{z-index:12;cursor:grab}
.fp-backl{z-index:10;filter:drop-shadow(0 28px 26px rgba(0,0,0,.4))}
.fp-in{position:absolute;inset:0;background:linear-gradient(180deg,#ffffff 0,#dfe3e8 10%,#aab0b8 18%,#6d737b 26%,#2e3238 38%,#16181c 50%),linear-gradient(110deg,transparent 30%,rgba(255,255,255,.5) 45%,transparent 60%);background-blend-mode:overlay}
.fp-in::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(95deg,transparent 0 7px,rgba(255,255,255,.18) 7px 8px,transparent 8px 13px,rgba(0,0,0,.25) 13px 14px,transparent 14px 20px);mix-blend-mode:overlay}
.fp-card{z-index:11;pointer-events:none;clip-path:inset(0 6px 0 6px)}
.fp-card.out{clip-path:none}
.fp-st:not(.done) .fp-card .pc-idle{animation:none!important;transform:none!important}
.fp-cbox{position:absolute;left:5px;top:42px;width:240px;height:336px}
.fp-st.done .fp-card{pointer-events:auto}
@keyframes fphov{0%,100%{transform:translateY(0) rotateY(-10deg) rotateX(3deg)}50%{transform:translateY(-9px) rotateY(10deg) rotateX(-3deg)}}
.fp-pk{position:absolute;inset:0;filter:drop-shadow(0 28px 26px rgba(0,0,0,.65))}
.fp-sheet{position:absolute;inset:0}
.fp-up{z-index:6;transform-origin:100% 0}
.fp-fold{position:absolute;inset:0;opacity:0;pointer-events:none;background:linear-gradient(180deg,transparent 8%,rgba(255,255,255,.08) 14%,rgba(220,225,232,.55) 22%,rgba(255,255,255,.05) 28%,transparent 40%);mix-blend-mode:screen}
.fp-rip{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none;overflow:visible}
.fp-rip1{transform-origin:100% 0}
.fp-rip path{fill:none;stroke-linecap:round;stroke-linejoin:round;filter:url(#fprough)}
.fp-fib{stroke:#F6F1E4;stroke-width:4.4}.fp-fib2{stroke:rgba(0,0,0,.35);stroke-width:1.4}
.fp-sil{stroke:#F6F1E4;stroke-width:4.4}.fp-sh2{stroke:rgba(0,0,0,.45);stroke-width:2}
.fpp-part{position:absolute;left:0;right:0;overflow:hidden;background:linear-gradient(125deg,#0b0c0f 0%,#16181d 22%,#2b2f38 40%,#1a1c22 55%,#24272f 75%,#0d0e12 100%);background-size:180% 180%;background-repeat:no-repeat;background-position:var(--mx) 50%;transition:background-position .45s ease-out}
.fpp-tt{clip-path:polygon(0 3px,2% 0,4% 3px,6% 0,8% 3px,10% 0,12% 3px,14% 0,16% 3px,18% 0,20% 3px,22% 0,24% 3px,26% 0,28% 3px,30% 0,32% 3px,34% 0,36% 3px,38% 0,40% 3px,42% 0,44% 3px,46% 0,48% 3px,50% 0,52% 3px,54% 0,56% 3px,58% 0,60% 3px,62% 0,64% 3px,66% 0,68% 3px,70% 0,72% 3px,74% 0,76% 3px,78% 0,80% 3px,82% 0,84% 3px,86% 0,88% 3px,90% 0,92% 3px,94% 0,96% 3px,98% 0,100% 3px,100% 100%,0 100%)}
.fpp-tb{clip-path:polygon(0 0,100% 0,100% calc(100% - 3px),98% 100%,96% calc(100% - 3px),94% 100%,92% calc(100% - 3px),90% 100%,88% calc(100% - 3px),86% 100%,84% calc(100% - 3px),82% 100%,80% calc(100% - 3px),78% 100%,76% calc(100% - 3px),74% 100%,72% calc(100% - 3px),70% 100%,68% calc(100% - 3px),66% 100%,64% calc(100% - 3px),62% 100%,60% calc(100% - 3px),58% 100%,56% calc(100% - 3px),54% 100%,52% calc(100% - 3px),50% 100%,48% calc(100% - 3px),46% 100%,44% calc(100% - 3px),42% 100%,40% calc(100% - 3px),38% 100%,36% calc(100% - 3px),34% 100%,32% calc(100% - 3px),30% 100%,28% calc(100% - 3px),26% 100%,24% calc(100% - 3px),22% 100%,20% calc(100% - 3px),18% 100%,16% calc(100% - 3px),14% 100%,12% calc(100% - 3px),10% 100%,8% calc(100% - 3px),6% 100%,4% calc(100% - 3px),2% 100%,0 calc(100% - 3px))}
.fpp-top{top:0;height:46px}.fpp-bot{bottom:0;height:40px}.fpp-body{top:46px;bottom:40px}
.fpp-top::before,.fpp-bot::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.14) 0 1px,rgba(0,0,0,.45) 1px 2.5px,transparent 2.5px 4px)}
.fpp-top::after,.fpp-bot::after{content:"";position:absolute;left:0;right:0;height:6px;background:linear-gradient(180deg,rgba(0,0,0,.6),transparent)}
.fpp-top::after{bottom:0;transform:scaleY(-1)}.fpp-bot::after{top:0}
.fpp-sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.7) 0,rgba(0,0,0,.2) 7%,transparent 20%,transparent 80%,rgba(0,0,0,.2) 93%,rgba(0,0,0,.7) 100%),linear-gradient(180deg,rgba(0,0,0,.55) 0,transparent 14%,transparent 86%,rgba(0,0,0,.55) 100%)}
.fpp-pinch{position:absolute;left:0;right:0;height:44px;pointer-events:none;opacity:.5;background:repeating-linear-gradient(100deg,transparent 0 9px,rgba(255,255,255,.12) 9px 10px,transparent 10px 15px,rgba(0,0,0,.4) 15px 16px,transparent 16px 24px);-webkit-mask:linear-gradient(180deg,#000,transparent);mask:linear-gradient(180deg,#000,transparent)}
.fpp-pinch.b{bottom:0;transform:scaleY(-1)}
.fpp-edge{position:absolute;inset:0;pointer-events:none;box-shadow:inset 1.5px 0 0 rgba(255,255,255,.22),inset -1px 0 0 rgba(0,0,0,.5)}
.fpp-crk{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:overlay;opacity:.32;pointer-events:none}
.fpp-gl{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;background:radial-gradient(55% 35% at var(--lx) var(--ly),rgba(255,255,255,.55),rgba(255,255,255,.1) 45%,transparent 72%);transition:background .45s ease-out}
.fpp-st{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.35;background:linear-gradient(110deg,transparent 38%,rgba(255,244,210,.55) 48%,rgba(255,244,210,.1) 53%,transparent 60%);background-size:220% 100%;background-repeat:no-repeat;background-position:var(--sx) 0;transition:background-position .45s ease-out}
.fp-st.idle .fpp-st{animation:fpsw 6s ease-in-out infinite}@keyframes fpsw{0%,100%{background-position:80% 0}50%{background-position:20% 0}}
.fpp-tw{position:absolute;width:14px;height:14px;pointer-events:none;background:#fff6d6;clip-path:polygon(50% 0,57% 43%,100% 50%,57% 57%,50% 100%,43% 57%,0 50%,43% 43%);filter:drop-shadow(0 0 5px #f3d67a);opacity:0;animation:fptw 3.2s ease-in-out infinite}
@keyframes fptw{0%,70%,100%{opacity:0;transform:scale(.3) rotate(0)}80%{opacity:1;transform:scale(1.15) rotate(45deg)}}
.fpp-art{position:absolute;left:0;right:0;top:46px;bottom:40px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;z-index:3;pointer-events:none}
.fpp-logo{position:relative;display:inline-block;padding:.02em .2em .04em .16em;font:italic 900 74px/1 Kanit,sans-serif;color:#2a1a00;transform:rotate(-7deg);clip-path:polygon(0 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%);background:linear-gradient(115deg,#8a6a1f,#c9a23f 20%,#f6dc8a 38%,#fff4c9 46%,#d9b04b 58%,#f3d67a 76%,#8a6a1f);background-size:200% 100%;background-repeat:no-repeat;background-position:var(--mx) 0;transition:background-position .45s ease-out}
.fpp-art .fpp-logo{filter:drop-shadow(0 0 14px rgba(243,214,122,.5)) drop-shadow(0 0 3px rgba(255,240,200,.7))}
.fpp-logo::before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.9) 48%,transparent 60%);background-size:300% 100%;background-position:150% 0;animation:fpgold 3.8s ease-in-out infinite;mix-blend-mode:overlay}
@keyframes fpgold{0%,55%{background-position:150% 0}85%,100%{background-position:-60% 0}}
.fpp-logo::after{content:"";position:absolute;right:0;bottom:0;width:14px;height:14px;background:linear-gradient(135deg,#fff4c9 0%,#c9a23f 50%,transparent 51%)}
.fpp-msg{font:italic 900 22px/1.02 Kanit,sans-serif;text-transform:uppercase;max-width:200px;text-wrap:balance;background:linear-gradient(100deg,#a77d25,#f0cf72 30%,#fff6d6 45%,#c9a23f 60%,#f6dd92);background-size:200% 100%;background-repeat:no-repeat;background-position:var(--mx) 0;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 8px rgba(243,214,122,.35));transition:background-position .45s ease-out}
.fpp-sub{font:800 9.5px Inter;letter-spacing:.26em;color:#cfae5a;margin-top:-6px}
.fp-rays{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-480px 0 0 -450px;border-radius:50%;opacity:0;pointer-events:none;background:repeating-conic-gradient(from 0deg,rgba(255,226,150,.16) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(closest-side,#000 20%,transparent 75%);mask:radial-gradient(closest-side,#000 20%,transparent 75%);transition:opacity .8s}
.fp-rays.on{opacity:1}
.fp-ring{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-180px 0 0 -150px;border-radius:50%;border:3px solid #f6dc8a;opacity:0;pointer-events:none;box-shadow:0 0 30px rgba(246,220,138,.6)}
.fp-flash{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-37px 0 0 -7px;border-radius:50%;background:#fff3c4;opacity:0;z-index:9;box-shadow:0 0 100px 80px rgba(243,214,122,.5)}
.fp-spk{position:absolute;left:50%;top:44%;width:7px;height:7px;border-radius:50%;z-index:20;pointer-events:none}
.fp-cap{position:absolute;left:0;right:0;top:50%;margin-top:172px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;opacity:0;z-index:15;pointer-events:none}
.fp-ban{display:inline-block;padding:5px 14px;border-radius:6px;font:italic 900 15px Kanit,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#2a1a00;background:linear-gradient(115deg,#c9a23f,#fff4c9 45%,#d9b04b);box-shadow:0 0 22px rgba(243,214,122,.55);transform:rotate(-3deg)}
.fp-cap b{font:italic 900 40px/1 Kanit,sans-serif;text-transform:uppercase;background:linear-gradient(100deg,#a77d25,#f0cf72 30%,#fff6d6 45%,#c9a23f 60%,#f6dd92);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(243,214,122,.4));padding-right:.08em}
.fp-cap small{font-size:13px;color:var(--soft)}
.fp-hint{position:absolute;left:0;right:0;bottom:24px;text-align:center;font-size:14px;color:var(--soft);transition:opacity .3s;pointer-events:none}
.fp-hint b{color:#f3d67a}.fp-hint.nudge{animation:fpnudge .5s}@keyframes fpnudge{30%{transform:translateX(-6px)}60%{transform:translateX(6px)}}
.fp-go{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);opacity:0;pointer-events:none;transition:opacity .4s 1s;border-color:#c9a23f;background:rgba(20,23,29,.85)}
.fp-st.done .fp-go{opacity:1;pointer-events:auto}
@media(max-height:700px){.fp-st{transform:scale(.86)}.fp.in .fp-st{transform:scale(.86)}}
@media(prefers-reduced-motion:reduce){.fp-st.idle .fp-follow,.fpp-logo::before,.fpp-tw{animation:none}}
/* season finished home */"""
