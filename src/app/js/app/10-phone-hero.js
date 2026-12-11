/* ---------- Phone Home hero: "Poster" (owner picked A, 6 Dec) ----------
   The winner's card big and tilted over a giant outline week number, then the kicker and "NAME WINS IT",
   a slim title race bar (top 3, weeks left, taps to the table), every sticker the week earned in a sideways
   strip that drifts slowly on its own, and a compact Share button with Read the full week as a link.
   Desktop and tablet keep the old hero (home0). */
function heroPhone() {
  const winner = last.r.slice().sort((a, b) => a.f - b.f)[0].p,
    left = (L.total || N) - N,
    top3 = standings.slice(0, 3);
  const cw = Math.min(230, Math.round(innerWidth * 0.58));
  const wk = left > 0 ? `${left} week${left > 1 ? 's' : ''} left` : L.total && N >= L.total ? 'final standings' : 'final week';
  return `<section class="hero hp">
<div class="hp-stage"><b class="hp-num" aria-hidden="true">${last.n}</b><div class="hp-card">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), cw, { delay: 150, pop: true })}</div>${weekTrophyHTML(winner, last.n)}</div>
<div class="hp-k">Week ${last.n} · ${esc(SEASON)}</div>
${heroTitle([winner])}
<button type="button" class="hp-race" data-to-table><span class="hp-rl">Title race<em>${wk}</em></span><span class="hp-rn">${top3.map((s, i) => `<span class="hp-p${i + 1}"><b>${esc(s.name)}</b> ${s.pts}</span>`).join('')}</span></button>
<div class="hp-strip" aria-label="This week's stickers"><div class="tks wst hp-track">${weekStickers(last, 12)}</div></div>
<div class="hp-act"><a class="btn hx-read hx-main" href="${wkHash(last.n)}">Read the full week</a><button type="button" class="btn share-wk hx-share" data-share-week="${last.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Share</button></div>${nextFriday()}
</section>`;
}
function home() {
  const h = home0();
  return innerWidth <= 760 && typeof last !== 'undefined' && last ? h.replace(/<section class="hero"[\s\S]*?<\/section>/, heroPhone()) : h;
}
(() => {
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-to-table]');
    if (!b) return;
    const t = document.querySelector('.ltr, .lt-wrap, #lt');
    const sec = t && (t.closest('section') || t);
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // the sticker strip (owner, 6 Dec: smooth, loops both ways): moved with a transform, not scrolling, so it glides at sub-pixel speed.
  // Copies of the set follow it so it never runs out; a sideways drag moves it (with a little momentum), up/down still scrolls the page;
  // after a touch it waits 2.5s, then drifts left again
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arm = st => {
    if (st.dataset.hp) return;
    st.dataset.hp = 1;
    const tr = st.firstElementChild;
    if (!tr || !tr.children.length) return;
    const orig = [...tr.children],
      n = orig.length;
    const W = () => (tr.children[n] ? tr.children[n].offsetLeft - tr.children[0].offsetLeft : 0);
    const fill = () => {
      let k = 0;
      while ((!tr.children[n] || tr.scrollWidth < W() + st.clientWidth + 40) && k++ < 6)
        orig.forEach(c => {
          const d = c.cloneNode(true);
          d.setAttribute('aria-hidden', 'true');
          tr.appendChild(d);
        });
    };
    fill();
    let x = 0,
      v = 0,
      drag = null,
      hold = 0,
      prev = 0;
    const put = () => {
      const w = W();
      if (w > 0) {
        while (x <= -w) x += w;
        while (x > 0) x -= w;
      }
      tr.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };
    st.addEventListener('pointerdown', e => {
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, lt: e.timeStamp, on: false };
      v = 0;
      hold = performance.now() + 2500;
    });
    st.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0,
        dy = e.clientY - drag.y0;
      if (!drag.on) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          drag.on = true;
          try {
            st.setPointerCapture(e.pointerId);
          } catch (_) {}
        } else return;
      }
      const ddx = e.clientX - drag.lx,
        dt = Math.max(1, e.timeStamp - drag.lt);
      x += ddx;
      v = ddx / dt;
      drag.lx = e.clientX;
      drag.lt = e.timeStamp;
      put();
      hold = performance.now() + 2500;
    });
    const end = e => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      drag = null;
      hold = performance.now() + 2500;
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => st.addEventListener(ev, end));
    const step = t => {
      if (!st.isConnected) return;
      const dt = prev ? Math.min(50, t - prev) : 0;
      prev = t;
      if (!drag && !document.hidden) {
        if (Math.abs(v) > 0.02) {
          x += v * dt;
          v *= Math.pow(0.94, dt / 16);
          put();
        } else if (!RM && t > hold) {
          v = 0;
          x -= dt * 0.015;
          put();
        }
      }
      requestAnimationFrame(step);
    };
    put();
    requestAnimationFrame(step);
  };
  BDC_HOOK.on(() =>
    document.querySelectorAll('.hp-strip:not([data-hp]):not([data-hpq])').forEach(st => {
      st.dataset.hpq = 1;
      setTimeout(() => arm(st), 300);
    })
  );
})();
