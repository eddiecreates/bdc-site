  /* ---------- version B ---------- */
  let TKH = '';
  (() => {
    const b = document.createElement('div');
    b.className = 'bk';
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = Array.from(
      { length: 18 },
      (_, i) =>
        `<i style="left:${(i * 61) % 100}%;top:${(i * 37) % 90}%;width:${30 + ((i * 13) % 70)}px;height:${30 + ((i * 13) % 70)}px;animation-delay:-${i * 1.7}s"></i>`
    ).join('');
    document.body.prepend(b);
  })();
  function ticker(key) {
    if (!N || key !== 'home') {
      const t = document.getElementById('tkr');
      if (t) t.remove();
      TKH = '';
      document.body.classList.remove('has-tkr');
      return;
    } // Home only (owner, 7 Dec)
    const top = standings.slice(0, 5),
      wk = last.r.slice().sort((a, b) => a.f - b.f);
    const items = [
      `<span><b>Week ${last.n}</b>${esc(last.head)}</span>`,
      `<span><b>Table</b>${top.map((s, i) => `${i + 1}. ${esc(s.name)} ${s.pts}`).join('<span class="sep">/</span>')}</span>`,
      ...wk.filter(r => r.vd).map(r => `<span><b>${esc(r.p)}</b>${esc(r.vd.split(/(?<=[.!?])\s/)[0])}</span>`),
      (b =>
        b
          ? `<span><b>Bed &amp; Breakfast</b>${esc(b.p)} · ${b.b26 > 1 ? b.b26 + ' breakfasts served' : 'one 26, toast on the side'}</span>`
          : '')(wk.filter(r => r.b26 > 0).sort((a, b) => b.b26 - a.b26)[0]),
      last.tv ? `<span><b>Top score</b>${last.tv} · ${esc((last.by || []).joinAnd())}</span>` : '',
      (T =>
        T.status === 'playoff'
          ? `<span><b>Title play-off</b>${esc(T.leaders.joinAnd())} finished level</span>`
          : T.status === 'sealed' || (T.status === 'won' && L.done)
            ? `<span><b>Champion</b>${esc(T.champion)}</span>`
            : standings[1]
              ? `<span><b>Gap at the top</b>${standings[0].pts === standings[1].pts ? `${esc(standings[0].name)} and ${esc(standings[1].name)} level` : `${esc(standings[0].name)} leads ${esc(standings[1].name)} by ${standings[0].pts - standings[1].pts}`}</span>`
              : '')(L.title || { status: 'open' })
    ];
    const html = items.filter(Boolean).join('');
    let t = document.getElementById('tkr');
    if (!t) {
      t = document.createElement('div');
      t.className = 'tkr';
      t.id = 'tkr';
      t.setAttribute('role', 'marquee');
      t.setAttribute('aria-label', 'Latest');
      t.innerHTML =
        '<span class="tkr-l"><i></i>LATEST</span><div class="tkr-v"><div class="tkr-run"></div></div><button type="button" class="tkr-p" aria-label="Pause the ticker" aria-pressed="false"></button>';
      document.body.appendChild(t);
      const pb = t.querySelector('.tkr-p'),
        setP = on => {
          t.classList.toggle('paused', on);
          pb.setAttribute('aria-pressed', String(on));
          pb.setAttribute('aria-label', on ? 'Play the ticker' : 'Pause the ticker');
        };
      let was = false;
      try {
        was = localStorage.getItem('bdc_tkr_paused') === '1';
      } catch (e) {}
      setP(was);
      pb.onclick = () => {
        const on = !t.classList.contains('paused');
        setP(on);
        try {
          localStorage.setItem('bdc_tkr_paused', on ? '1' : '0');
        } catch (e) {}
      };
    }
    document.body.classList.add('has-tkr');
    if (TKH !== html) {
      TKH = html;
      const r = t.querySelector('.tkr-run');
      r.innerHTML = html + html + html + html;
      r.style.setProperty('--dur', Math.max(100, Math.round(html.replace(/<[^>]+>/g, '').length / 4)) + 's');
    }
  }
  function hdMeasure() {
    const h = document.querySelector('header');
    if (!h || document.body.classList.contains('mini')) return;
    document.documentElement.style.setProperty('--hdh', h.offsetHeight + 'px');
  }
  addEventListener('resize', () => {
    const m = document.body.classList.contains('mini');
    document.body.classList.remove('mini');
    hdMeasure();
    document.body.classList.toggle('mini', m);
  });
  (() => {
    const t = document.getElementById('stitle');
    if (t) {
      const b = t.querySelector('.bdc-bad');
      if (b && !b.querySelector('.b1')) b.innerHTML = '<span class="b1">BAD</span><span class="b2" aria-hidden="true">BDC</span>';
    }
    let on = false;
    const set = () => {
      const y = scrollY,
        want = on ? y > 40 : y > 90;
      if (want !== on) {
        on = want;
        document.body.classList.toggle('mini', on);
      }
    };
    addEventListener('scroll', set, { passive: true });
  })();
  function fold() {
    const p = document.querySelector('#app .hero-x>p');
    if (!p || (p.nextElementSibling && p.nextElementSibling.classList.contains('rmore'))) return;
    p.classList.add('rc');
    const b = document.createElement('button');
    b.className = 'rmore';
    b.type = 'button';
    b.textContent = 'Full report';
    b.setAttribute('aria-expanded', 'false');
    b.onclick = () => {
      const c = p.classList.toggle('rc');
      b.classList.toggle('open', !c);
      b.textContent = c ? 'Full report' : 'Less';
      b.setAttribute('aria-expanded', String(!c));
    };
    p.after(b);
  }
  let PK = null;
  function afterRender(key) {
    ticker(key);
    if (key === 'home') fold();
    document.body.classList.remove('mini');
    hdMeasure();
    requestAnimationFrame(hdMeasure);
    let seen = [];
    try {
      seen = JSON.parse(sessionStorage.getItem('bdc_seen_pages') || '[]');
    } catch (e) {}
    const fresh = PK !== key && seen.indexOf(key) < 0;
    document.body.classList.toggle('calm', !fresh);
    if (fresh) {
      seen.push(key);
      try {
        sessionStorage.setItem('bdc_seen_pages', JSON.stringify(seen));
      } catch (e) {}
    }
    PK = key;
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const r = e.target.closest && e.target.closest('.ltr[data-open],.pwr[data-open]');
    if (r) {
      e.preventDefault();
      if (r.classList.contains('pwr')) location.hash = playerHref(r.dataset.open);
      else openCard(r.dataset.open);
    }
  });
  /* the podium trio, fanned out like a hand of cards */
  function podFan() {
    const sm = innerWidth < 560,
      top = [standings[1], standings[0], standings[2]];
    return `<div class="lt-fan">${top.map((x, i) => (x ? `<div class="fc ${['l', 'm', 'r'][i]}" style="--i:${i}">${cardHTML(cardOf(x.name), (i === 1 ? 196 : 176) * (sm ? 0.62 : 1), { compact: true, pop: true, delay: 250 + [1, 0, 2][i] * 140 })}</div>` : '')).join('')}</div>`;
  }
  function leadTable() {
    const PO = L.title && L.title.status === 'playoff' ? L.title.leaders : [],
      prev = N > 1 ? tableAt(N - 1) : [],
      lead = standings[0],
      lp = lead.name;
    const rows = standings
      .map((s, i) => {
        const pi = prev.findIndex(x => x.name === s.name),
          d = pi < 0 ? null : pi - i;
        const mv =
          d === null
            ? N > 1
              ? '<em class="nw">NEW</em>'
              : ''
            : d > 0
              ? `<em class="up">▲${d}</em>`
              : d < 0
                ? `<em class="dn">▼${-d}</em>`
                : '';
        const form = L.nights
          .slice(-5)
          .map(n => {
            const r = n.r.find(x => x.p === s.name);
            return `<i class="${!r ? 'x' : r.f === 1 ? 'w' : r.f <= 3 ? 'p2' : ''}">${!r ? '' : r.f === 1 ? 'W' : r.f}</i>`;
          })
          .join('');
        const po = PO.includes(s.name); // level at the top with the title to be settled by a play-off: shown as joint 1st
        return `<div class="ltr ${i < 3 ? 't' + (i + 1) : ''} ${po ? 'lt-po' : ''}" data-open="${esc(s.name)}" role="button" tabindex="0" aria-label="${esc(s.name)}, ${po ? 'joint 1st, title play-off' : ordn(s.rank)}, ${s.pts} points" style="--d:${120 + i * 45}ms"><span class="p">${po ? '=1' : s.rank}</span><span class="n"><span class="n-nm">${esc(s.name)}</span>${(t => (t ? `<span class="n-tg">${t}</span>` : ''))(mv + attTags(s.name) + (po ? '<em class="po">PLAY-OFF</em>' : ''))}</span><span class="hsm">${ST[s.name].played}</span><span>${s.wins}</span><span class="f">${form}</span><span class="hsm">${i ? '−' + (lead.pts - s.pts) : '—'}</span><span class="pt">${s.pts}</span></div>`;
      })
      .join('');
    return `<section class="lt">${podFan()}
<div class="lt-t"><h2 class="pg-t wk-t">The table</h2><div class="kick">After week <b>${last.n}</b> of ${L.total || last.n}</div><div class="ltr ltr-h" aria-hidden="true"><span>Pos</span><span>Player</span><span class="hsm">P</span><span>W</span><span>Form</span><span class="hsm">Gap</span><span>Pts</span></div>${rows}</div></section>`;
  }

  let CARD_IO = null;
  function watchCards() {
    if (!('IntersectionObserver' in window)) return;
    if (CARD_IO) CARD_IO.disconnect();
    CARD_IO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '400px' });
    document.querySelectorAll('#app .pcard').forEach(c => CARD_IO.observe(c));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rv]');
    if (!b) return;
    const k = b.dataset.rv;
    if (k === 'season') {
      location.hash = 'nights';
      return;
    }
    S.av = k === 'trophy' || (k === 'power' && !BDC_ARCHIVED.power) ? k : 'champs';
    if (location.hash === '#archive') {
      render();
      scrollTo(0, 0);
    } else location.hash = 'archive';
  });
  function render() {
    const HK = wkNorm(decodeURIComponent(location.hash.slice(1)));
    let key =
      HK !== 'player' && PAGES[HK]
        ? HK
        : /^player\//.test(HK)
          ? 'player'
          : /^past\/\d+\/\d+$/.test(HK)
            ? 'past'
            : /^week-\d+$/.test(HK)
              ? 'nights'
              : /^compare\/.+-v-.+$/.test(HK)
                ? 'compare'
                : 'home';
    if (window.__hk !== HK) {
      window.__hk = HK;
      // opening the Results tab (plain #nights, not a link to a week) always starts on the latest week
      if (HK === 'nights' && N) S.night = N - 1;
      if (/^week-\d+$/.test(HK)) {
        const wi = L.nights.findIndex(n => n.n === +HK.slice(5));
        if (wi > -1) S.night = wi;
      }
      if (/^compare\//.test(HK)) {
        const ab = HK.slice(8).split('-v-');
        if (ab.length === 2) {
          S.a = ab[0];
          S.b = ab[1];
        }
      }
    }
    // a link to a week this season doesn't have gets the "That week isn't here" page, not some other week
    if (/^week-\d+$/.test(HK) && !L.nights.some(n => n.n === +HK.slice(5))) {
      window.__hk = 'past/' + curNo() + '/' + HK.slice(5);
      key = 'past';
    }
    if (!N && key === 'nights') key = 'archive';
    if (!N && key !== 'archive' && key !== 'rules' && key !== 'past' && key !== 'player' && key !== 'world' && key !== 'iq') key = 'home';
    const FIN = key === 'home' ? finishedSeason() : null;
    clubTheme(FIN || L);
    document.getElementById('app').innerHTML = FIN
      ? finishedHome(FIN)
      : !N && key === 'home'
        ? preseason()
        : key === 'nights' || key === 'archive'
          ? rvSeg(key) + PAGES[key]()
          : PAGES[key]();
    if (key === 'archive') {
      const sw = document.querySelector('#app .seg2 [data-av]');
      if (sw) sw.parentElement.remove();
    }
    if (!N)
      document.querySelectorAll('#nav a, #tabbar a').forEach(a => {
        a.style.display = ['#home', '#club', '#world'].indexOf(a.getAttribute('href')) > -1 || a.id === 'tb-me' ? '' : 'none';
      });
    document
      .querySelectorAll('#nav a, #tabbar a')
      .forEach(a =>
        a.classList.toggle(
          'on',
          a.getAttribute('href') ===
            '#' +
              (key === 'world'
                ? a.closest('#tabbar')
                  ? 'club'
                  : 'world'
                : key === 'archive' || key === 'rules' || key === 'iq'
                  ? 'club'
                  : key === 'past'
                    ? 'nights'
                    : key === 'player'
                      ? 'deck'
                      : key)
        )
      );
    document.getElementById('nav').classList.remove('open');
    if (key === 'home' && N && !FIN) {
      countUp();
    } else if (FIN) countUp();
    if ((key === 'nights' || key === 'home') && N && document.getElementById('race')) drawRace();
    if (key === 'nights' && N && L.nights[S.night]) {
      const wh = wkHash(L.nights[S.night].n);
      if (decodeURIComponent(location.hash) !== wh) {
        history.replaceState(null, '', wh);
        window.__hk = wkNorm(wh.slice(1));
      }
    }
    if (FIN && seasonDone() && !document.querySelector('.swr-pick')) {
      const ap = document.getElementById('app'),
        f0 = ap.firstElementChild,
        at = f0 && f0.classList.contains('stack') && f0.firstElementChild ? f0.firstElementChild : f0;
      if (at) at.insertAdjacentHTML('afterend', wrappedPicker());
    }
    {
      const WH = decodeURIComponent(location.hash.slice(1));
      if (/^wrapped\//.test(WH)) setTimeout(() => openWrapped(WH.slice(8)), 60);
    }
    mountChampionship();
    watchCards();
    afterRender(key);
    meChrome();
    cdTick();
    youWon();
    psOpen();
    if (key === 'home') { meHome(); clubJump(); }
    bodgeReactions.mount(key);
    setTimeout(meScroll, 120);
    const sb = document.getElementById('ssub');
    if (sb) {
      const sn = innerWidth < 560 && String(SEASON).length > 10 && L.seasonNo ? 'Season ' + L.seasonNo : SEASON;
      sb.textContent =
        FIN && !FIN.cur
          ? `${innerWidth < 560 ? 'Archive' : FIN.key} · Final table`
          : FIN
            ? `${sn} · Final table`
            : N
              ? innerWidth < 560
                ? `${sn} · Wk ${N}/${L.total || '?'}`
                : `${SEASON} · Week ${N} of ${L.total || '?'}`
              : `${sn} · starts ${L.start || 'soon'}`;
    }
    ochre();
    if (key === 'compare') {
      const keep = () => {
        try {
          localStorage.setItem('bdc_compare', JSON.stringify([S.a, S.b]));
        } catch (x) {}
      };
      document.getElementById('pa').onchange = e => {
        S.a = e.target.value;
        S.b = S.b || standings[1].name;
        keep();
        render();
      };
      document.getElementById('pb').onchange = e => {
        S.b = e.target.value;
        S.a = S.a || standings[0].name;
        keep();
        render();
      };
    }
    if (key === 'nights') {
      const on = document.querySelector('.wk-strip .wk-b.on');
      if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) {
      if (o.closest('.sts, .pwr, .pk-under, .wkbox')) location.hash = playerHref(o.dataset.open);
      else openCard(o.dataset.open);
      return;
    }
    const n = e.target.closest('[data-night]');
    if (n) {
      S.night = +n.dataset.night;
      render();
      return;
    }
    const rm = e.target.closest('[data-rm]');
    if (rm) {
      S.rm = rm.dataset.rm;
      drawRace();
      return;
    }
    const rb = e.target.closest('[data-race]');
    if (rb) {
      S.race = rb.dataset.race;
      S.focus = null;
      drawRace();
      return;
    }
    const rp = e.target.closest('[data-rp]');
    if (rp) {
      const all = standings.map(x => x.name),
        p = rp.dataset.rp;
      let cur = Array.isArray(S.race) ? S.race.slice() : null;
      if (!cur) cur = [p];
      else if (cur.length === 1 && cur[0] === p) cur = null;
      else {
        const i = cur.indexOf(p);
        if (i > -1) cur.splice(i, 1);
        else cur.push(p);
        if (!cur.length) cur = null;
      }
      S.race = !cur || cur.length === all.length ? 'all' : cur;
      drawRace();
      return;
    }
    const f = e.target.closest('[data-focus]');
    if (f) {
      S.focus = S.focus === f.dataset.focus ? null : f.dataset.focus;
      drawRace();
      return;
    }
  });
  document.getElementById('menu').onclick = () => document.getElementById('nav').classList.toggle('open');
  /* scroll memory: going back (browser back, or a page's back link) returns to where you were on that page;
   anything else, including a tab in the menu, opens at the top (owner, 7 Dec) */
  (() => {
    try {
      history.scrollRestoration = 'manual';
    } catch (e) {}
    const SCR = {},
      VIS = [location.hash || '#home'];
    let cur = VIS[0],
      fresh = false,
      busy = 0;
    addEventListener(
      'scroll',
      () => {
        if (!busy) SCR[cur] = scrollY;
      },
      { passive: true }
    );
    document.addEventListener(
      'click',
      e => {
        if (e.target.closest && e.target.closest('#tabbar a, #nav a, .award-table')) fresh = true;
      },
      true
    );
    window.addEventListener('hashchange', () => {
      const h = location.hash || '#home',
        back = !fresh && VIS.length > 1 && VIS[VIS.length - 2] === h;
      fresh = false;
      if (back) VIS.pop();
      else VIS.push(h);
      if (VIS.length > 40) VIS.splice(0, VIS.length - 40);
      cur = h;
      busy++;
      render();
      const y = back ? SCR[h] || 0 : 0;
      scrollTo(0, y);
      if (back && y) {
        requestAnimationFrame(() => scrollTo(0, y));
        setTimeout(() => scrollTo(0, y), 350);
      } // again once cards and images have taken their space
      setTimeout(
        () => {
          busy--;
          SCR[cur] = scrollY;
        },
        back && y ? 400 : 60
      );
    });
  })();
  render();
  if (LIVE && packDue()) setTimeout(fridayPack, 900);
  try {
    if (!LIVE && sessionStorage.getItem('bdc_open_pack')) {
      sessionStorage.removeItem('bdc_open_pack');
      setTimeout(fridayPack, 700);
    }
  } catch (e) {}
  /* warm the photo cache once the page has settled: the sharp card photo, foil mask and outline for every player, table order first,
   so an opened card shows straight away even on a slow connection. Skipped when the phone asks to save data. (owner, 10 Dec) */
  setTimeout(() => {
    const nc = navigator.connection || {};
    if (nc.saveData || /(^|-)2g$/.test(nc.effectiveType || '')) return;
    const order = standings
      .map(s => s.name)
      .concat(Object.keys(IMAGES))
      .filter((p, i, a) => a.indexOf(p) === i && IMAGES[p] && CUT[p]);
    let i = 0;
    const next = () => {
      if (i >= order.length) return;
      const p = order[i++],
        k = CUT[p];
      [IMAGES[p].img, `${IMG_BASE}players/${k}-foil-mask.png`, `${IMG_BASE}players/${k}-outline.png`].forEach(u => {
        const im = new Image();
        im.decoding = 'async';
        im.src = u;
      });
      (window.requestIdleCallback || (f => setTimeout(f, 200)))(next);
    };
    next();
  }, 2500);
}
boot();
