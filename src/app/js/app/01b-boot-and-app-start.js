/* ---------- start-up: cache-first boot, then app(L) draws the site (app() closes at the end of 30-ticker-and-boot.js) ---------- */
async function boot() {
  const CK = 'darts_cache',
    KK = 'bdc_keys';
  const getLS = k => {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null');
    } catch (e) {
      return null;
    }
  };
  const setLS = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
  /* players.json (which players have photos) loads alongside the sheet */
  const keysP = (async () => {
    try {
      const ctl = new AbortController(),
        t = setTimeout(() => ctl.abort(), 4000);
      const r = await fetch(IMG_BASE + 'players.json', { cache: 'no-cache', signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) {
        const j = await r.json();
        if (j && Array.isArray(j.players) && j.players.length) return j.players.map(String);
      }
    } catch (e) {}
    return null;
  })();
  const keysNow = (k => (Array.isArray(k) && k.length ? k : null))(getLS(KK));
  /* the sheet gets 15 seconds; after that we use the last saved results (with a note) or offer Try again */
  const sheet = () => Promise.race([loadSheet(SHEET), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
  const save = d => {
    setLS(CK, d);
    setLS(CK + '_t', Date.now());
  };
  const start = (d, keys) => {
    if (keys) ASSET_KEYS = keys;
    {
      const st = document.createElement('style');
      st.textContent = ASSET_KEYS.filter(k => /^[a-z0-9_-]+$/i.test(k))
        .map(
          k =>
            `.pl-${k}{-webkit-mask-image:url(${IMG_BASE}players/${k}-outline.png);mask-image:url(${IMG_BASE}players/${k}-outline.png)}.pm-${k}{-webkit-mask-image:url(${IMG_BASE}players/${k}-foil-mask.png);mask-image:url(${IMG_BASE}players/${k}-foil-mask.png)}`
        )
        .join('');
      document.head.appendChild(st);
    }
    if (d.history) Object.assign(HISTORY, d.history);
    app(d);
  };
  if (!LIVE) {
    const d = demoData(),
      k = await keysP;
    if (!d || !d.nights) {
      waiting(d);
      return;
    }
    start(d, k || keysNow);
    return;
  }
  const cached = getLS(CK);
  if (cached && cached.nights && keysNow) {
    /* repeat visit: draw straight away from the last saved data, then check the sheet behind the scenes */
    start(cached, keysNow);
    try {
      const [d, k] = await Promise.all([sheet(), keysP]);
      const keys = k || keysNow,
        same = JSON.stringify(d) === JSON.stringify(cached) && JSON.stringify(keys) === JSON.stringify(keysNow);
      save(d);
      setLS(KK, keys);
      if (!same) bdcFresh(d);
    } catch (e) {
      bdcStale(getLS(CK + '_t'));
    }
    return;
  }
  /* first visit: the skeleton shows while the sheet and players.json load together */
  let d = null,
    k = null;
  try {
    [d, k] = await Promise.all([sheet(), keysP]);
    save(d);
    if (k) setLS(KK, k);
  } catch (e) {
    console.warn('Sheet load failed', e);
    d = cached && cached.nights ? cached : null;
    k = await keysP;
    if (d) setTimeout(() => bdcStale(getLS(CK + '_t')), 800);
    else {
      const a = document.getElementById('app');
      if (a) {
        a.innerHTML =
          '<section class="ld-err"><h1 class="pg-t">Results won\'t load</h1><p>The results sheet isn\'t answering right now. It\'s usually back in a minute.</p><button type="button" class="btn" onclick="location.reload()">Try again</button></section>';
        return;
      }
    }
  }
  if (!d || !d.nights) {
    waiting(d);
    return;
  }
  start(d, k || keysNow);
}
/* the sheet didn't answer: say how old the results on screen are, and offer another go */
function bdcStale(t) {
  if (document.getElementById('bdcold')) return;
  const m = t ? Math.round((Date.now() - t) / 60000) : null;
  const ago =
    m == null
      ? 'earlier'
      : m < 2
        ? 'just now'
        : m < 60
          ? m + ' minutes ago'
          : m < 1440
            ? Math.round(m / 60) + ' hour' + (Math.round(m / 60) === 1 ? '' : 's') + ' ago'
            : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const el = document.createElement('div');
  el.className = 'toast in';
  el.id = 'bdcold';
  el.setAttribute('role', 'status');
  el.innerHTML =
    '<div><b>Last updated ' +
    ago +
    '</b>Couldn\'t reach the results sheet. Tap to try again</div><button aria-label="Try again">↻</button>';
  el.onclick = () => location.reload();
  document.body.appendChild(el);
}
/* newer data arrived after a cached draw: swap it in by itself unless the visitor is busy (a pop-up open, or they've
   started reading: tapped, typed or scrolled down). Once per new data set, so it can never loop. Otherwise offer it. */
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => (window.__bdcTouched = 1), { once: true, capture: true }));
addEventListener('scroll', () => scrollY > 300 && (window.__bdcTouched = 1), { passive: true });
function bdcFresh(d) {
  const busy = [...document.querySelectorAll('.modal,.pull,.wx,.fp,.phm,.pin-ov,.me-menu,[aria-modal="true"]')].some(x => !x.hidden && x.offsetParent !== null);
  const sig = ((d && d.nights) || []).length + ':' + JSON.stringify(d || '').length;
  let tried = '';
  try {
    tried = sessionStorage.getItem('bdc_fresh') || '';
  } catch (e) {}
  if (!busy && tried !== sig && !window.__bdcTouched) {
    try {
      sessionStorage.setItem('bdc_fresh', sig);
    } catch (e) {}
    location.reload();
    return;
  }
  if (document.getElementById('bdcnew')) return;
  const t = document.createElement('div');
  t.className = 'toast in';
  t.id = 'bdcnew';
  t.innerHTML = '<div><b>New results are in</b>Tap to update</div><button aria-label="Update">↻</button>';
  t.onclick = () => location.reload();
  document.body.appendChild(t);
}

function app(L) {
  // Only the Season 2 countdown shows the prize before the first Friday.
  // Keep it out of the previous finale, next-season links and the Trophy Room.
  // The saved sheet and archive keep their real names and assets.
  if (+L.next?.no === 2) L = { ...L, next: { ...L.next, name: 'Season 2' } };
  let unreleasedCup = null;
  if (curNo() === 2 && !cupStarted()) {
    unreleasedCup = { season: L.season, logo: L.logo };
    L = { ...L, season: 'Season 2', logo: false };
  }
  window.BDC = {
    L,
    st: () => ST,
    card: (p, w, o) => cardHTML(cardOf(p), w, o),
    czItems: s => czItems(s),
    czUnlocked: p => czUnlocked(p),
    czLook: (p, o) => czLook(p, o),
    bdg: () => ({ BDG, parse: bdgParse }),
    rerender: () => render(),
    openCard: p => openCard(p),
    photo: p => (IMAGES[p] || {}).sm || ''
  };
  document.body.classList.remove('boot');
  const IMAGES = {},
    CUT = {};
  Object.keys(
    (L.imgKeys && Object.keys(L.imgKeys).length ? L.imgKeys : null) || {
      Eddie: 'eddie',
      Willy: 'will',
      Mike: 'mike',
      Jai: 'jai',
      Ed: 'ed',
      Dunky: 'dunky',
      Darren: 'darren',
      Barry: 'barry',
      Anj: 'anj',
      Alan: 'alan'
    }
  ).forEach(p => {
    const k = ((L.imgKeys && Object.keys(L.imgKeys).length ? L.imgKeys : null) || {
      Eddie: 'eddie',
      Willy: 'will',
      Mike: 'mike',
      Jai: 'jai',
      Ed: 'ed',
      Dunky: 'dunky',
      Darren: 'darren',
      Barry: 'barry',
      Anj: 'anj',
      Alan: 'alan'
    })[p];
    if (ASSET_KEYS.indexOf(k) < 0) return;
    IMAGES[p] = {
      img: `${IMG_BASE}players/${k}-card.webp`,
      sm: `${IMG_BASE}players/${k}-card-sm.webp`,
      maskCls: 'pm-' + k,
      lineCls: 'pl-' + k,
      dk: DARK_KEYS.indexOf(k) > -1 ? 1 : 0
    };
    CUT[p] = k;
  });
  let SEASON = L.season || 'GGPWDC';

  if (L.acc) {
    document.documentElement.style.setProperty('--acc', L.acc);
    document.documentElement.style.setProperty('--acc-ink', L.accInk || '#06140E');
  }
  try {
    const da = !LIVE && localStorage.getItem('bdc_demo_acc');
    if (da) bdcAcc(da);
  } catch (e) {}
  function seasonFooter() {
    const f = document.getElementById('ftr'),
      l = document.getElementById('ftl');
    if (f)
      f.textContent = L.nights.length
        ? `Data from the ${SEASON} sheet · week ${L.nights[L.nights.length - 1].n}`
        : `${SEASON} starts ${L.start || 'soon'}`;
    if (l) l.textContent = `Bad Darts Club · ${SEASON} · Updated every Friday`;
  }
  seasonFooter();
  const HAS_GAMES = L.nights.some(n => n.games && n.games.length);
  const GL = [];
  L.nights.forEach(n => (n.games || []).forEach(g => GL.push(Object.assign({ n: n.n }, g))));
  const gWins = p => GL.filter(g => g.t !== 'Tiebreak' && g.w === p).length,
    sWins = p => GL.filter(g => g.t === 'Side' && g.w === p).length,
    tbWins = p => GL.filter(g => g.t === 'Tiebreak' && g.w === p).length;
  const BOLT =
    '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true" style="vertical-align:-1px;margin-right:3px"><path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="currentColor"/></svg>';
  const GI = {
    Main: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
    Side: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 14 10M14 10l2-6 4 4-6 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    Tiebreak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>'
  };
  const gameRow = g => {
    const k = g.t === 'Tiebreak' ? 'Tiebreak' : g.t === 'Main' ? 'Main' : 'Side',
      lab = k === 'Tiebreak' ? `Tiebreak${g.tb ? ' for ' + g.tb : ''}` : k === 'Main' ? 'Main game' : 'Side game';
    return `<div class="gm gm-${k.toLowerCase()}" title="${esc(lab)}: ${esc(g.g)}, won by ${esc(g.w)}" aria-label="${esc(lab)}: ${esc(g.g)}, won by ${esc(g.w)}"><i class="gm-i">${GI[k]}</i><span class="gm-g">${k === 'Tiebreak' && g.tb ? `<em>${esc(g.tb)}</em>` : ''}${esc(g.g)}</span><b class="gm-w">${esc(g.w)}</b></div>`;
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
