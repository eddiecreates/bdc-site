/* Friday reveal (owner, 11 Dec 2026): on a results Friday the week winner's card appears face down, then flips round by itself
   (or straight away if you tap it), with a flash and confetti, and a caption panel slides in underneath. No packet. */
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
function fridayPack() {
  if (!N || document.querySelector('.fp')) return;
  const cur = L.nights[N - 1],
    wr = cur.r.find(r => r.f === 1);
  if (!wr || !ST[wr.p]) return;
  const w = wr.p,
    RM = matchMedia('(prefers-reduced-motion: reduce)').matches,
    ms = t => (RM ? 1 : t);
  const anim = (el, kf, o) => el.animate(kf, Object.assign({ fill: 'forwards', easing: 'cubic-bezier(.2,.8,.2,1)' }, o)).finished;
  const ov = document.createElement('div');
  ov.className = 'fp';
  ov.innerHTML = `<button class="pull-x fp-x" aria-label="Close">×</button>
<div class="fp-st"><div class="fp-rays"></div><div class="fp-flash"></div>
<div class="fp-rise"><div class="fp-cback"><span>BDC</span><small>Week ${cur.n} winner</small></div><div class="fp-cbox">${cardHTML(cardOf(w), 240)}</div></div>
<div class="fp-cap"><span class="fp-ban">Week ${cur.n} winner</span><b class="fp-who">${esc(w)}</b><small>${wr.tot} point${wr.tot === 1 ? '' : 's'} and the weekly trophy</small></div></div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('in'));
  const $ = s => ov.querySelector(s);
  const st = $('.fp-st'),
    rise = $('.fp-rise'),
    cback = $('.fp-cback'),
    cbox = $('.fp-cbox'),
    cap = $('.fp-cap');
  rise.style.scale = Math.min(1, (innerHeight - 220) / 380, (innerWidth - 40) / 260).toFixed(3);
  const close = () => {
    clearTimeout(auto);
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
    if (!flipped) {
      if (e.target.closest('.fp-rise')) reveal();
      return;
    }
    if (st.classList.contains('done') && !e.target.closest('.fp-cbox, .fp-cap')) close();
  });
  // reduced motion: no flash, no confetti; the card just turns round (owner, 13 Dec 2026)
  const burst = (n, col, spread) => {
    if (RM) return;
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
  let flipped = false;
  async function reveal() {
    if (flipped) return;
    flipped = true;
    clearTimeout(auto);
    rise.classList.remove('wait');
    await anim(rise, [{ transform: 'perspective(900px) scale(1)' }, { transform: 'perspective(900px) scale(1.1) rotateY(90deg)' }], {
      duration: ms(260),
      easing: 'cubic-bezier(.5,0,1,1)'
    });
    cback.style.display = 'none';
    cbox.classList.add('on');
    $('.fp-rays').classList.add('on');
    if (!RM) anim($('.fp-flash'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(10)' }], { duration: 900 });
    burst(40, '#f6dc8a', 260);
    burst(22, '#ffffff', 200);
    burst(14, 'var(--acc)', 230);
    await anim(rise, [{ transform: 'perspective(900px) scale(1.1) rotateY(-90deg)' }, { transform: 'perspective(900px) scale(1) rotateY(0deg)' }], {
      duration: ms(650),
      easing: 'cubic-bezier(.2,1.4,.4,1)'
    });
    try {
      localStorage.setItem('bdc_pack', SEASON + '-' + cur.n);
    } catch (e) {}
    const r = cbox.getBoundingClientRect(),
      sr = st.getBoundingClientRect();
    cap.style.top = Math.min(r.bottom - sr.top + 30, sr.height - cap.offsetHeight - 12) + 'px';
    cap.classList.add('on');
    setTimeout(() => burst(16, '#f6dc8a', 180), ms(500));
    st.classList.add('done');
  }
  rise.classList.add('wait');
  const auto = setTimeout(reveal, RM ? 300 : 1400);
}
window.__fp = fridayPack;
