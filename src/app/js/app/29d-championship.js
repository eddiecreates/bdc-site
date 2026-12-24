// Shared by the confirmed season result and the permanent Hall of Fame.
function championshipStats(F, ch) {
  const champA = {
    season: F.key,
    year: F.year,
    champion: F.champion,
    pts: F.pts != null ? F.pts : ch.pts,
    logo: F.logo || (+F.no === 2 ? 'assets/timewasters/badge.webp' : ''),
    capsule: F.capsule,
    nick: F.nick,
    acc: F.acc,
    stats: []
  };
  const pp = ch.ppn != null ? (+ch.ppn).toFixed(2) : ch.played ? (ch.pts / ch.played).toFixed(2) : '—';
  return {champA, pp};
}

function championshipPair(F, ch, champA, pp) {
  const back = `<div class="sb-card"><div class="sb-n">${esc(F.champion)}</div><div class="sb-s">${esc(F.key)} champion · Season ${F.no} · ${esc(String(F.year || ''))}</div>${[
    ['Points', champA.pts],
    ['Weeks won', ch.wins],
    ['Weeks played', ch.played],
    ['Best week', ch.best != null ? ch.best + ' pts' : null],
    ['Points per week', pp]
  ]
    .filter(r => r[1] != null && r[1] !== '')
    .map(r => `<div class="sb-r"><span>${r[0]}</span><b>${esc(String(r[1]))}</b></div>`)
    .join('')}</div>`;
  const slab = `<div class="slab3d"><div class="slab-in"><div class="slab slab-f"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>${esc(F.champion)} · ${esc(F.key)} · ${esc(String(F.year || ''))}</span><b>${esc(String(champA.pts))}</b></div>${cardHTML(champCard(champA), 250)}<span class="slab-glare"></span></div><div class="slab slab-b"><div class="slab-lab"><i style="${slabLogo(champA.logo)}"></i><span>Season ${F.no} Champion</span><b>★</b></div>${back}<span class="slab-glare"></span></div></div></div>`;
  return trophyWithCard(F.no, F.key, slab);
}

// Each Hall of Fame entry keeps its own season, case, statistics and stickers.
function trophyWithCard(no, name, slab, inHall = false) {
  if (inHall && ![1, 2].includes(+no)) return slab;
  const inspect = inHall ? `<button class="award-control award-open" type="button">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/></svg>
    View in 3D</button>` : '';
  const trophy = +no === 2
    ? `<timewasters-room winner><img src="assets/timewasters/poster.webp" alt="Gold dartboard watch"></timewasters-room>`
    : `<img src="assets/championship/Atlas.webp" alt="Gold globe trophy for ${esc(name)}" decoding="async">
       <iframe loading="lazy" title="Tap to spin the globe. Drag to turn the trophy." src="assets/championship/index.html"></iframe>`;
  return `<div class="award-pair">
    <div class="award-model">
      ${trophy}
      ${inspect}
    </div>
    <div class="award-card">
      <div class="award-case"><div class="award-lean">${slab}</div></div>
      <button type="button" class="award-control award-flip"><span>Click the case to flip it</span><span>Tap to flip</span><span>Show front</span></button>
    </div>
  </div>`;
}
function championshipRoom() {
  // The mystery card stays until the season is complete and any play-off is resolved.
  if (curNo() !== 2 || unreleasedCup || finishedSeason()?.cur) return '';
  return `<div id="season-prize" class="cup-splash"><timewasters-splash room>
    <div class="cup-loading"><img src="assets/timewasters/poster.webp" alt="Gold dartboard watch">
      <b>Season 2 · The Timewasters Cup</b></div>
  </timewasters-splash></div><h2 class="award-heading">Club achievements</h2>`;
}

function mountChampionship() {
  document.querySelector('dialog.award-detail')?.close();
  const app = document.getElementById('app');
  if (app.querySelector('timewasters-splash')) {
    // The sheet clock owns the launch. Repaint it after the custom element upgrades.
    import('./assets/timewasters/splash.js').then(cdTick).catch(() => {
      // A failed module request must leave the poster and the existing countdown usable.
    });
  }
  if (app.querySelector('timewasters-room')) {
    import('./assets/timewasters/room.js').catch(() => {
      // Leave the fallback image in place. Other prizes remain interactive.
      app.querySelectorAll('.award-model:has(timewasters-room) .award-open').forEach(b => b.hidden = true);
    });
  }
  app.querySelectorAll('.award-pair').forEach(mountTrophyPair);
}
function mountTrophyPair(root) {
  const model = root.querySelector('.award-model');
  const cup = model.querySelector('timewasters-room');
  const frame = model.querySelector('iframe');
  const card = root.querySelector('.award-lean');
  const slab = card.querySelector('.slab3d');
  const flip = root.querySelector('.award-flip');
  // Keep keyboard focus on the stationary control, including while the card turns.
  slab.querySelector('.pcard').tabIndex = -1;
  // The existing slab click handler owns both faces, foil and the reverse stats.
  flip.onclick = () => flipSlab(slab);
  const inspect = root.querySelector('.award-open');
  if (cup) {
    if (inspect) inspect.onclick = () => cup.inspect?.(inspect);
    return;
  }
  if (inspect) inspect.onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'award-detail';
    dialog.setAttribute('aria-label', 'Explore the championship trophy');
    dialog.innerHTML = `<button type="button" aria-label="Close trophy viewer">×</button>
      <iframe title="Explore the trophy in 3D" src="assets/championship/index.html?controls=1&amp;background=studio&amp;spin=1"></iframe>`;
    document.body.append(dialog);
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  };
  let lean;
  frame.addEventListener('whoosh', () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lean?.cancel();
    const angles = [[0,0],[140,1.4],[390,-.42],[610,.51],[840,-.14],[1100,.18],[1500,0]];
    lean = card.animate(angles.map(([t,angle]) => ({
      offset:t/1500, transform:'rotate('+angle+'deg)', easing:'ease-in-out'
    })), {duration:1500});
  });
  // Keep the poster, including its floor shadow, until WebGL has actually drawn.
  function loaded() {
    const doc = frame.contentDocument;
    const status = doc?.querySelector('p[role=status]');
    if (!status) return;
    function ready() {
      if (!status.hidden) return;
      watch.disconnect();
      if (doc.querySelector('canvas')) requestAnimationFrame(() => requestAnimationFrame(() => model.classList.add('ready')));
    }
    const watch = new MutationObserver(ready);
    watch.observe(status, {attributes:true, attributeFilter:['hidden']});
    ready();
  }
  frame.addEventListener('load', loaded);
  if (frame.contentDocument?.readyState === 'complete') loaded();
}
