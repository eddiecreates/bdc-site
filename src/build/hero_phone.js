/* ---------- Phone Home hero: "Poster" (owner picked A, 6 Dec) ----------
   The winner's card big and tilted over a giant outline week number, then the kicker and "NAME WINS IT",
   a slim title race bar (top 3, weeks left, taps to the table), every sticker the week earned in a sideways
   strip that drifts slowly on its own, and a compact Share button with Read the full week as a link.
   Desktop and tablet keep the old hero (home0). */
function heroPhone() {
  const winner = last.r.slice().sort((a, b) => a.f - b.f)[0].p, left = (L.total || N) - N, top3 = standings.slice(0, 3);
  const cw = Math.min(270, Math.round(innerWidth * .68));
  const wk = left > 0 ? `${left} week${left > 1 ? 's' : ''} left` : (L.total && N >= L.total ? 'final standings' : 'final week');
  return `<section class="hero hp">
<div class="hp-stage"><b class="hp-num" aria-hidden="true">${last.n}</b><div class="hp-card">${cardHTML(Object.assign(cardOf(winner), { sub: `Week ${last.n} winner` }), cw, { delay: 150, pop: true })}</div></div>
<div class="hp-k">Week ${last.n} · ${esc(SEASON)}</div>
${heroTitle([winner])}
<button type="button" class="hp-race" data-to-table><span class="hp-rl">Title race<em>${wk}</em></span><span class="hp-rn">${top3.map(s => `<span><b>${esc(s.name)}</b> ${s.pts}</span>`).join('<i>·</i>')}</span></button>
<div class="hp-strip" aria-label="This week's stickers"><div class="tks wst hp-track">${weekStickers(last, 12)}</div></div>
<div class="hp-act"><button type="button" class="btn share-wk" data-share-week="${last.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Share the week</button><a class="hp-read" href="#week-${last.n}">Read the full week →</a></div>
</section>`;
}
function home() { const h = home0(); return innerWidth <= 760 && typeof last !== 'undefined' && last ? h.replace(/<section class="hero"[\s\S]*?<\/section>/, heroPhone()) : h; }
(() => {
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-to-table]'); if (!b) return;
    const t = document.querySelector('.ltr, .lt-wrap, #lt'); const sec = t && (t.closest('section') || t); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  // the sticker strip: sideways only, drifts slowly; a copy of the set follows so it loops; any touch pauses it for a few seconds
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arm = st => { if (st.dataset.hp) return; st.dataset.hp = 1; const tr = st.firstElementChild; if (!tr || tr.children.length < 2) return;
    if (st.scrollWidth <= st.clientWidth + 4) return;
    const n = tr.children.length; [...tr.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tr.appendChild(k); });
    let hold = 0, x = st.scrollLeft, last = 0;
    const half = () => tr.children[n].offsetLeft - tr.children[0].offsetLeft;
    const pause = () => { hold = performance.now() + 3500; };
    ['pointerdown', 'touchstart', 'wheel'].forEach(ev => st.addEventListener(ev, pause, { passive: true }));
    st.addEventListener('scroll', () => { if (performance.now() < hold) { const H = half(); if (st.scrollLeft >= H) st.scrollLeft -= H; x = st.scrollLeft; } }, { passive: true });
    const step = t => { if (!st.isConnected) return; const dt = last ? Math.min(50, t - last) : 0; last = t;
      if (!RM && t > hold && !document.hidden) { x += dt * .012; const H = half(); if (x >= H) x -= H; st.scrollLeft = x; }
      requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  new MutationObserver(() => document.querySelectorAll('.hp-strip:not([data-hp])').forEach(st => setTimeout(() => arm(st), 900))).observe(document.documentElement, { childList: true, subtree: true });
})();
