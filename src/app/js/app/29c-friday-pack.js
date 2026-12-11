/* Friday pack (owner, 11 Dec 2026): the week winner's card comes in a 3D foil packet, drawn in CSS 3D (no three.js).
   The packet is a real box: front, back, sides, crimped seals and slanted shoulders. It turns with your finger or the phone,
   and the foil shine follows. Grab the tear strip at the top and drag right: the top peels off and flies away, a card
   (face down) rises out of the opening, flips round to the winner's card, and a caption panel slides in underneath.
   The card is clipped to the opening while it rises and only drawn once the packet is torn, so it can never show through. */
function fpTear(PW) {
  const raw = [];
  let x = 0;
  const a = Math.random() * 6.28,
    b = Math.random() * 6.28;
  while (x < PW) {
    const k = x / PW;
    raw.push([x, 54 + k * 10 + Math.sin(k * 7 + a) * 1.6 + Math.sin(k * 17 + b) * 0.8 + (Math.random() - 0.5) * 1.2]);
    x += 5 + Math.random() * 4;
  }
  raw.push([PW, 64 + (Math.random() - 0.5) * 2]);
  return raw.map((p, i) => (i && i < raw.length - 1 ? [p[0], (raw[i - 1][1] + p[1] * 2 + raw[i + 1][1]) / 4] : p));
}
function packDue() {
  if (!N) return false;
  const cur = L.nights[N - 1],
    now = new Date();
  if (now.getDay() !== 5) return false;
  const m = /(\d{1,2})\s+([A-Za-z]{3})/.exec(cur.date || '');
  if (!m || +m[1] !== now.getDate() || 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(m[2].toLowerCase()) / 3 !== now.getMonth())
    return false;
  try {
    return localStorage.getItem('bdc_pack') !== SEASON + '-' + cur.n;
  } catch (e) {
    return true;
  }
}
/* crumpled-foil texture, drawn once: random faceted light and dark patches */
function fpFoil() {
  if (fpFoil.u) return fpFoil.u;
  const c = document.createElement('canvas');
  c.width = 250;
  c.height = 400;
  const g = c.getContext('2d');
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 250, 400);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 250,
      y = Math.random() * 400,
      r = 14 + Math.random() * 40,
      a = Math.random() * 6.28,
      v = Math.random() < 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${(0.04 + Math.random() * 0.08).toFixed(3)})`;
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      const t = a + k * 2.1 + Math.random() * 0.8;
      g[k ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r * 1.4);
    }
    g.fill();
  }
  try {
    fpFoil.u = c.toDataURL('image/png');
  } catch (e) {
    fpFoil.u = '';
  }
  return fpFoil.u;
}
function fridayPack() {
  if (!N || document.querySelector('.fp')) return;
  const cur = L.nights[N - 1],
    wr = cur.r.find(r => r.f === 1);
  if (!wr || !ST[wr.p]) return;
  const w = wr.p,
    PW = 250, // packet width
    FT = 42, // body face top (below the top seal and shoulder)
    FH = 316, // body face height
    D = 12, // thickness
    pts = fpTear(PW).map(([x, y]) => [x, y - FT]), // tear line, in face coordinates
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches,
    ms = t => (RM ? 1 : t);
  const anim = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }, o)).finished;
  const ptsS = a => a.map(([x, y]) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px').join(',');
  const upper = `polygon(0px -2px,${PW}px -2px,${ptsS(pts.slice().reverse().map(([x, y]) => [x, y + 1.5]))})`,
    lower = `polygon(${ptsS(pts)},${PW}px ${FH}px,0px ${FH}px)`;
  // opening for the rising card, in the card window's coordinates (window starts at the face top, 5px in)
  const mouth = `polygon(-400px -900px,${PW + 400}px -900px,${PW + 400}px ${pts[pts.length - 1][1] - 4}px,${ptsS(
    pts.slice().reverse().map(([x, y]) => [x - 5, y - 4])
  )},-400px ${pts[0][1] - 4}px)`;
  const dPath = a => {
    if (a.length < 3) return a.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
    let s = `M${a[0][0].toFixed(1)} ${a[0][1].toFixed(1)}`;
    for (let i = 1; i < a.length - 1; i++)
      s += ` Q${a[i][0].toFixed(1)} ${a[i][1].toFixed(1)} ${((a[i][0] + a[i + 1][0]) / 2).toFixed(1)} ${((a[i][1] + a[i + 1][1]) / 2).toFixed(1)}`;
    const l = a[a.length - 1];
    return s + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
  };
  const tearY = Math.round(pts.reduce((s, p) => s + p[1], 0) / pts.length);
  const foil = fpFoil();
  const fx = `<i class="fp-cr"${foil ? ` style="background-image:url(${foil})"` : ''}></i><i class="fp-gl"></i><i class="fp-band"></i>`;
  const front = `<div class="fp-art"><span class="fp-logo">BDC</span><div class="fp-msg">Champion<br>of the week</div><div class="fp-sub">WEEK ${cur.n} · 1 CARD</div></div><div class="fp-strip" style="top:${tearY - 13}px"><span>TEAR</span><svg viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h20M15 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></div>${fx}`;
  const bars = Array.from({ length: 26 }, (_, i) => `<i style="width:${1 + ((i * 7) % 3)}px"></i>`).join('');
  const back = `<div class="fp-bart"><b>BAD DARTS CLUB</b><span>${esc(SEASON)}</span><p>One card inside. Collect them all.<br>Lose them all. Blame the board.</p><div class="fp-bc">${bars}</div><small>WEEK ${cur.n} · NOT FOR RESALE · CONTAINS NO CHECKOUTS</small></div>${fx}`;
  // one half of the packet (lid = top, body = rest), each a little 3D box
  const half = lid => {
    const clip = lid ? upper : lower,
      side = lid ? `top:${FT}px;height:${tearY}px` : `top:${FT + tearY}px;height:${FH - tearY}px`;
    return `<div class="fp-half ${lid ? 'fp-lid' : 'fp-body'}">
<div class="fp-f fp-fr" style="top:${FT}px;height:${FH}px;clip-path:${clip}">${front}${lid ? '<span class="fp-fold"></span>' : '<svg class="fp-rip" viewBox="0 0 ' + PW + ' ' + FH + '"><path class="fp-fib" d=""/><path class="fp-fib2" d=""/></svg>'}</div>
<div class="fp-f fp-bk" style="top:${FT}px;height:${FH}px;clip-path:${clip.replace(/(-?[\d.]+)px (-?[\d.]+)px/g, (m, x, y) => PW - x + 'px ' + y + 'px')}">${back}</div>
<div class="fp-sd fp-sl" style="${side}"></div><div class="fp-sd fp-sr" style="${side}"></div>
${lid ? `<div class="fp-seal t"></div><div class="fp-sh t f"></div><div class="fp-sh t b"></div>` : `<div class="fp-seal b"></div><div class="fp-sh b f"></div><div class="fp-sh b b2"></div>`}
</div>`;
  };
  const ov = document.createElement('div');
  ov.className = 'fp';
  ov.style.setProperty('--d', D / 2 + 'px');
  ov.innerHTML = `<button class="pull-x fp-x" aria-label="Close">×</button>
<div class="fp-st idle"><div class="fp-rays"></div><div class="fp-flash"></div><div class="fp-floor"></div>
<div class="fp-obj"><div class="fp-pk">${half(false)}${half(true)}</div>
<div class="fp-win" style="top:${FT}px;clip-path:${mouth}"><div class="fp-rise" style="top:${tearY + 4}px"><div class="fp-cback"><span>BDC</span></div><div class="fp-cbox">${cardHTML(cardOf(w), 240)}</div></div></div></div>
<div class="fp-cap"><span class="fp-ban">Week ${cur.n} winner</span><b class="fp-who">${esc(w)}</b><small>${wr.tot} point${wr.tot === 1 ? '' : 's'} and the weekly trophy</small></div>
<button class="fp-hint" type="button">Grab the top and <b>drag right</b> to tear it open</button></div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('in'));
  const $ = s => ov.querySelector(s);
  const st = $('.fp-st'),
    obj = $('.fp-obj'),
    lid = $('.fp-lid'),
    body = $('.fp-body'),
    fold = $('.fp-fold'),
    fib = $('.fp-fib'),
    fib2 = $('.fp-fib2'),
    win = $('.fp-win'),
    rise = $('.fp-rise'),
    cback = $('.fp-cback'),
    cbox = $('.fp-cbox'),
    hint = $('.fp-hint'),
    cap = $('.fp-cap');
  // shrink the packet on short or narrow screens so the card and its caption always fit
  obj.style.scale = Math.min(1, (innerHeight - 200) / 430, (innerWidth - 40) / 290).toFixed(3);

  /* turning: finger (while hovering / touching but not tearing) or phone tilt, smoothed */
  let aim = [0, 0],
    now = [0, 0],
    raf = 0,
    finger = false,
    base = null,
    done = false,
    down = false,
    p = 0;
  const paint = () => {
    raf = 0;
    now = now.map((v, i) => v + (aim[i] - v) * 0.16);
    const [x, y] = now;
    st.style.setProperty('--ry', (x * 32).toFixed(2) + 'deg');
    st.style.setProperty('--rx', (-y * 20).toFixed(2) + 'deg');
    st.style.setProperty('--lx', (50 - x * 40).toFixed(1) + '%'); // light hot spot slides against the turn
    st.style.setProperty('--ly', (34 - y * 26).toFixed(1) + '%');
    st.style.setProperty('--bx', (50 + x * 70).toFixed(1) + '%'); // the bright band sweeps across with the turn
    st.style.setProperty('--sl', Math.max(0, -x).toFixed(3)); // left side catches light when turned right, and back
    st.style.setProperty('--sr', Math.max(0, x).toFixed(3));
    if (Math.abs(aim[0] - x) + Math.abs(aim[1] - y) > 0.002) raf = requestAnimationFrame(paint);
  };
  const turn = (x, y) => {
    aim = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
    st.classList.remove('idle');
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const onTilt = e => {
    if (e.beta == null || RM || finger || down) return;
    if (!base) base = [e.beta, e.gamma];
    turn((e.gamma - base[1]) / 15, (e.beta - base[0]) / 15);
  };
  addEventListener('deviceorientation', onTilt);
  let asked = false;
  const askTilt = () => {
    if (asked) return;
    asked = true;
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function')
      DeviceOrientationEvent.requestPermission().catch(() => {});
  };

  const close = () => {
    removeEventListener('deviceorientation', onTilt);
    document.removeEventListener('keydown', key);
    ov.classList.remove('in');
    setTimeout(() => ov.remove(), 350);
  };
  const key = e => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', key);
  $('.fp-x').onclick = close;
  ov.addEventListener('click', e => {
    if (st.classList.contains('done') && !e.target.closest('.fp-cbox, .fp-cap')) close();
  });
  hint.onclick = () => {
    if (!done) open();
  };

  /* tearing */
  const peel = q =>
    `translate3d(${(q * 14).toFixed(1)}px,${(-q * 18).toFixed(1)}px,${(q * 26).toFixed(1)}px) rotateZ(${(q * 10).toFixed(1)}deg) rotateX(${(q * 38).toFixed(1)}deg)`;
  const tearTo = q => {
    const part = pts.filter(([x]) => x <= q * PW);
    if (part.length > 1) {
      fib.setAttribute('d', dPath(part.map(([x, y]) => [x, y + 0.8])));
      fib2.setAttribute('d', dPath(part.map(([x, y]) => [x, y + 3])));
    }
    lid.style.transform = peel(q);
    fold.style.opacity = q;
  };
  const springBack = () => {
    p = 0;
    lid.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)';
    fold.style.opacity = 0;
    fib.setAttribute('d', '');
    fib2.setAttribute('d', '');
    lid.style.transform = '';
    setTimeout(() => (lid.style.transition = ''), 360);
  };
  const packRect = () => body.querySelector('.fp-fr').getBoundingClientRect();
  st.addEventListener('pointermove', e => {
    if (done) return;
    if (down) {
      const r = packRect();
      p = Math.max(p, Math.min(1, (e.clientX - r.left) / r.width));
      tearTo(p);
      return;
    }
    if (e.pointerType === 'mouse' || e.buttons) {
      finger = true;
      const r = st.getBoundingClientRect();
      turn(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    }
  });
  st.addEventListener('pointerleave', () => {
    if (done || down) return;
    finger = false;
    base = null;
    turn(0, 0);
    st.classList.add('idle');
  });
  st.addEventListener('pointerdown', e => {
    askTilt();
    if (done || e.target.closest('.fp-hint')) return;
    const r = packRect();
    const inX = e.clientX > r.left - 30 && e.clientX < r.right + 30;
    if (!inX || e.clientY < r.top - FT - 30 || e.clientY > r.top + r.height * 0.32) {
      if (inX && e.clientY > r.top && e.clientY < r.bottom) {
        hint.classList.remove('nudge');
        void hint.offsetWidth;
        hint.classList.add('nudge');
      }
      return;
    }
    down = true;
    finger = true;
    st.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  const up = () => {
    finger = false;
    if (done || !down) return;
    down = false;
    if (p > 0.55) open();
    else springBack();
  };
  st.addEventListener('pointerup', up);
  st.addEventListener('pointercancel', up);

  const burst = (n, col, spread) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'fp-spk';
      s.style.background = col;
      if (i % 3 === 0) Object.assign(s.style, { width: '10px', height: '4px', borderRadius: '2px' });
      st.appendChild(s);
      const a = Math.random() * 6.28,
        d = spread * (0.5 + Math.random());
      anim(
        s,
        [
          { transform: 'translate(-50%,-50%) rotate(0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 720}deg) scale(.2)`, opacity: 0 }
        ],
        { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)' }
      ).then(() => s.remove());
    }
  };
  const wait = t => new Promise(r => setTimeout(r, ms(t)));
  async function open() {
    done = true;
    down = false;
    hint.style.opacity = 0;
    hint.disabled = true;
    st.classList.remove('idle');
    st.classList.add('torn');
    tearTo(1);
    // the top flies off, spinning
    await anim(
      lid,
      [{ transform: peel(1) }, { transform: 'translate3d(240px,-360px,160px) rotateZ(48deg) rotateX(80deg) rotateY(220deg)', opacity: 0 }],
      { duration: ms(700), easing: 'cubic-bezier(.3,.5,.4,1)' }
    );
    lid.style.display = 'none';
    try {
      localStorage.setItem('bdc_pack', SEASON + '-' + cur.n);
    } catch (e) {}
    // a face-down card rises out of the opening
    win.classList.add('on');
    await anim(rise, [{ transform: 'translateY(0)' }, { transform: 'translateY(-190px)' }], {
      duration: ms(950),
      easing: 'cubic-bezier(.45,0,.2,1)'
    });
    // the empty packet drops away, the card comes forward and flips round
    anim(
      body,
      [
        { transform: 'none', opacity: 1 },
        { transform: 'translate3d(0,340px,-40px) rotateZ(9deg) rotateX(-30deg)', opacity: 1, offset: 0.65 },
        { transform: 'translate3d(0,560px,-80px) rotateZ(14deg) rotateX(-40deg)', opacity: 0 }
      ],
      { duration: ms(700), easing: 'cubic-bezier(.6,0,.9,.4)' }
    );
    $('.fp-floor').style.opacity = 0;
    win.style.clipPath = 'none';
    await anim(rise, [{ transform: 'translateY(-190px)' }, { transform: 'translateY(-30px) translateZ(60px) scale(1.06)' }], {
      duration: ms(520),
      easing: 'cubic-bezier(.3,0,.2,1)'
    });
    await anim(rise, [{ transform: 'translateY(-30px) translateZ(60px) scale(1.06)' }, { transform: 'translateY(-30px) translateZ(60px) scale(1.12) rotateY(90deg)' }], {
      duration: ms(200),
      easing: 'cubic-bezier(.5,0,1,1)'
    });
    cback.style.display = 'none';
    cbox.classList.add('on');
    $('.fp-rays').classList.add('on');
    anim($('.fp-flash'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(10)' }], { duration: 900 });
    burst(40, '#f6dc8a', 260);
    burst(22, '#ffffff', 200);
    burst(14, 'var(--acc)', 230);
    await anim(rise, [{ transform: 'translateY(-30px) translateZ(60px) scale(1.12) rotateY(-90deg)' }, { transform: 'translateY(-30px) translateZ(60px) scale(1) rotateY(0deg)' }], {
      duration: ms(650),
      easing: 'cubic-bezier(.2,1.4,.4,1)'
    });
    // caption panel under the card, wherever the card ended up
    const r = cbox.getBoundingClientRect(),
      sr = st.getBoundingClientRect();
    cap.style.top = Math.min(r.bottom - sr.top + 30, sr.height - cap.offsetHeight - 12) + 'px';
    cap.classList.add('on');
    setTimeout(() => burst(16, '#f6dc8a', 180), ms(500));
    st.classList.add('done');
  }
}
window.__fp = fridayPack;
