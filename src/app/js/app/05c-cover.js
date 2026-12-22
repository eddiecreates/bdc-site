/* ---------- Home: the weekly cover (owner, 14 Dec 2026; scene, strip and race from the owner's handoff, live 16 Dec 2026) ----------
   One story per week. The winner's NICKNAME as big as it fits (sized to its column by the hook below), a second line
   (the sheet's own Headline if it's more than "X wins it", else worked out: back to back, n in a row, off the mark,
   is back, or a verb), one plain sentence, Read the full week + Share, and the winner's card with the weekly trophy.
   Under it: the podium strip and the race (26, nextFriday). Desktop: words left, scene right (53/47). Phones: words,
   scene, sentence, buttons. Scene, strip and race from the owner's handoff (16 Dec 2026), in the site's own look. */
const COV_NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const covNum = n => COV_NUM[n] || String(n);
function covStory() {
  const ws = last.r.filter(r => r.f === 1).map(r => r.p),
    w = ws[0],
    k = L.nights.indexOf(last),
    nick = p => String(L.nicks[p] || p);
  const wonAt = L.nights.slice(0, k).flatMap((n, i) => (n.r.some(r => r.p === w && r.f === 1) ? [i] : []));
  let streak = 0;
  for (let i = k - 1; i >= 0 && L.nights[i].r.some(r => r.p === w && r.f === 1); i--) streak++;
  const lastWin = wonAt.length ? wonAt[wonAt.length - 1] : -1,
    gap = lastWin < 0 ? 0 : k - lastWin;
  const pts = (last.r.find(r => r.p === w) || {}).tot || 0,
    P = `${covNum(pts)} point${pts === 1 ? '' : 's'}`;
  let line, sum;
  if (ws.length > 1) {
    line = 'share it';
    sum = `${ws.joinAnd()} shared the week on ${P} each.`;
  } else if (streak >= 2) {
    line = `${covNum(streak + 1)} in a row`;
    sum = `${w} took ${P} for a ${ordn(streak + 1)} week win in a row.`;
  } else if (streak === 1) {
    line = 'back to back';
    sum = `${w} took ${P} to win back-to-back weeks.`;
  } else if (lastWin < 0 && k >= 3) {
    line = 'off the mark';
    sum = `${w} took ${P} for a first week win this season.`;
  } else if (gap >= 5) {
    line = 'is back';
    sum = `${w} took ${P} for a first week win since Week ${L.nights[lastWin].n}.`;
  } else {
    const VERBS = ['wins it', 'takes it', 'cleans up', 'strikes', 'delivers', 'on top'];
    line = VERBS[(last.n * 5 + 1) % VERBS.length];
    sum = `${w} took ${P} for a ${ordn(wonAt.length + 1)} week win of the season.`;
  }
  // the sheet's Headline wins when it says more than "X wins it" (a "Week N:" start is dropped)
  const head = String(last.head || '')
    .replace(/^\s*week\s+\d+\s*[:\-–]\s*/i, '')
    .replace(/\s*\b(?:in\s+)?week\s+\d+\b/i, '')
    .trim();
  if (head && !/^.+?\s+(?:wins?|takes?|shares?)(?:\s+it)?[.!]?$/i.test(head)) {
    const lead = [w, nick(w)].find(x => head.toLowerCase().startsWith(String(x).toLowerCase() + ' '));
    line = lead ? head.slice(lead.length).trim() : head;
  }
  return { ws, w, names: ws.map(nick).join(' & '), line, sum };
}
function covHero() {
  const intro = String(last.report || '').trim().split(/\n\s*\n/)[0];
  const excerpt = intro.length > 180 ? intro.slice(0,177).replace(/\s+\S*$/, '') + '…' : intro;
  const s = covStory(),
    nick = String(L.nicks[s.w] || s.w).toUpperCase();
  return `<section class="hero cov">
<div class="cov-k">Week ${last.n}${last.date ? `<span> / ${esc(last.date)}</span>` : ''}</div>
<h1 class="cov-h"><span class="sr-o">Week ${last.n}: </span><span class="cov-nm" data-fit>${esc(s.names)}</span><span class="cov-l2">${esc(s.line)}</span></h1>
<div class="cov-fig"><div class="cov-wk" ${last.n > 9 ? 'data-double' : ''} aria-hidden="true">${last.n}</div><div class="cov-scene" framed nobolt printed data-w="${esc(s.w)}" data-pn="${esc(nick)}" data-wk="${last.n}"><div class="cov-slot">${covCard(s.w, covCardW())}</div></div><button type="button" class="cov-cup" data-wtp="${esc(s.w)}" data-wtn="${esc(nick)}" data-wk="WEEK ${last.n}" aria-label="Weekly trophy: ${esc(nick)}, week ${last.n}. Open the showcase"></button></div>
<p class="cov-sum">${esc(excerpt || s.sum)}</p>
<div class="hx-act cov-act"><a class="btn hx-read hx-main" href="${wkHash(last.n)}">${intro ? 'Read the write-up' : 'See the results'}</a><button type="button" class="btn share-wk hx-share" data-share-week="${last.n}" aria-label="Share this week"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Share</span></button></div>
</section>`;
}
/* the winner's real card (their style, finish and stickers), sized to the scene's card window: 56% of the scene's width */
function covCard(p, w) {
  return cardHTML(Object.assign(cardOf(p), { sub: `Week ${last.n} winner` }), w, { pop: true });
}
function covCardW() {
  const col = innerWidth > 800 ? Math.min(1380, innerWidth * 0.9, (document.querySelector('#app') || {}).clientWidth || 1e4) * 0.47 : Math.min(460, innerWidth - 32);
  return Math.round(col * (innerWidth > 800 ? 0.56 : 0.5));
}
/* the podium strip: the week, 1st / 2nd / 3rd (shared places named together), the top visit */
function covStrip() {
  const tv = last.tv || (last.top && last.top.v),
    by = last.by && last.by.length ? last.by : last.top ? [last.top.p] : [];
  const pl = [1, 2, 3]
    .map(f => {
      const rs = last.r.filter(r => r.f === f);
      if (!rs.length) return '';
      return `<button type="button" class="cs-p p${f}" data-open="${esc(rs[0].p)}"><b>${ordn(f)}</b><span>${esc(rs.map(r => r.p).join(' & '))}</span><i>${ptsW(rs[0].tot)}</i></button>`;
    })
    .join('');
  return `<section class="cov-strip" aria-label="Week ${last.n} podium"><b class="cs-wk">Week ${last.n}</b>${pl}${tv ? `<div class="cs-tv"><small>Top visit</small><b>${tv}</b>${by.length ? `<span>${esc(by.joinAnd())}</span>` : ''}</div>` : ''}</section>`;
}
/* the scene: three.js trophy + lightning in the season colour + the real card (assets/scene, from the owner's handoff,
   16 Dec 2026). The scene tilts the card; its angle drives the card's own foils and light (applyCard) so finishes
   still catch the light. Mounted once per cover, destroyed when Home goes. */
let COV_SCENE = null;
function covScene() {
  if (COV_SCENE && !COV_SCENE.el.isConnected) {
    COV_SCENE.hero && COV_SCENE.hero.destroy();
    COV_SCENE.ro && COV_SCENE.ro.disconnect();
    COV_SCENE = null;
  }
  const el = document.querySelector('.cov-scene:not([data-on])');
  if (!el) return;
  el.dataset.on = 1;
  const me = (COV_SCENE = { el, hero: null });
  // the scene's angle lights the card's finishes (light vars only: the scene turns the card itself, so nothing inside
  // the card moves; per-frame transforms on the photo made it judder, owner's bug 17 Dec 2026)
  const tilt = v => {
    const pc = el.querySelector('.pcard');
    if (!pc) return;
    const lx = 50 + v * 45,
      ly = 38 - Math.abs(v) * 8;
    pc.classList.add('fx-live');
    pc.style.setProperty('--lx', lx.toFixed(1));
    pc.style.setProperty('--ly', ly.toFixed(1));
    pc.style.setProperty('--tx', ((lx - 50) / 50).toFixed(3));
    pc.style.setProperty('--ty', ((ly - 50) / 50).toFixed(3));
    pc.style.setProperty('--tilt', Math.abs(v).toFixed(3));
    pc.style.setProperty('--lit', Math.max(0, 1 - Math.hypot(lx - 28, ly - 22) / 85).toFixed(3));
  };
  const opts = () => ({ name: el.dataset.pn, week: +el.dataset.wk, seasonColour: /^#[0-9a-f]{6}$/i.test(L.acc || '') ? L.acc : undefined });
  import('./assets/scene/winner.js')
    .then(m => m.mountWinner(el, Object.assign(opts(), { onTilt: tilt })))
    .then(hero => {
      if (COV_SCENE !== me || !el.isConnected) return hero.destroy();
      me.hero = hero;
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const fig = el.closest('.cov-fig') || el;
        fig.addEventListener('pointermove', e => {
          const r = fig.getBoundingClientRect();
          hero.steer(((e.clientX - r.left) / r.width - 0.5) * 2);
        });
        fig.addEventListener('pointerleave', () => hero.steer(null));
      }
      // the plate is engraved in Kanit: once the font is in, engrave it again
      document.fonts && document.fonts.load('800 60px Kanit').then(() => me.hero && me.hero.setWinner(opts()), () => {});
      covFitCard();
    })
    .catch(() => el.classList.add('cov-flat'));
  const slot = el.querySelector('.cov-slot');
  if (window.ResizeObserver && slot) (me.ro = new ResizeObserver(() => window.__cov.fit())).observe(slot);
  covFitCard();
}
/* the card is drawn at a pixel width, so it is fitted to its window in the scene (.cov-slot): redrawn when the size is
   well off, then scaled to the exact width, so it can never be bigger than the window (owner's bug, 16 Dec 2026) */
function covFitCard() {
  const el = document.querySelector('.cov-scene'),
    slot = el && el.querySelector('.cov-slot');
  if (!slot || !slot.offsetWidth) return;
  const W = slot.offsetWidth;
  let pc = slot.querySelector('.pcard');
  if (pc && Math.abs(pc.offsetWidth - W) / W > 0.12) {
    slot.innerHTML = covCard(el.dataset.w, Math.round(W));
    pc = slot.querySelector('.pcard');
  }
  if (!pc) return;
  const k = W / pc.offsetWidth;
  pc.style.transformOrigin = '0 0';
  pc.style.transform = Math.abs(k - 1) > 0.002 ? `scale(${k.toFixed(4)})` : '';
}
// app() runs again when fresh results arrive: the page-wide listeners are added once and always call this run's code
window.__cov = { scene: covScene, fit: covFitCard };
if (!window.__covon) {
  window.__covon = 1;
  BDC_HOOK.on(() => window.__cov.scene());
}



/* Home's race section (owner's handoff, 16 Dec 2026): when the next week is, a short headline for the fight that matters
   ("Three chasing bronze"), one plain line, and only the rows in that fight. All claims come from BDC_RACE. */
function nextFriday() {
  const T = L.title || { status: 'open' },
    sch = L.schedule || [],
    NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'],
    MED = { 2: 'silver', 3: 'bronze' },
    ORD = ['first', 'second', 'third'],
    jn = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const rows = names =>
    names
      .map(n => {
        const i = standings.findIndex(x => x.name === n);
        if (i < 0) return '';
        return `<li><button type="button" data-open="${esc(n)}"><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(n)}</span><i>${standings[i].pts}</i></button></li>`;
      })
      .join('');
  const sec = (kick, head, sub, list, cls) =>
    `<section class="cov-race ${cls || ''}"><div class="cov-rw"><div class="cov-rk">${kick}</div><h2 class="cov-rh">${head}</h2>${sub ? `<p class="cov-rs">${sub}</p>` : ''}</div>${list ? `<ol class="cov-rr">${list}</ol>` : ''}</section>`;
  /* the season is over but the title isn't settled: say so, never crown anyone (P0, 16 Dec 2026) */
  if (L.done && T.status === 'playoff')
    return sec('Season over', 'Title play-off', `${esc(T.leaders.joinAnd())} finished level on ${(standings[0] || {}).pts} points. Nobody is champion until it's played.`, rows(T.leaders), 'cov-po');
  if (L.done && T.status === 'error') return sec('Season over', 'Title on hold', 'The final result is being checked. The champion shows here once it is confirmed.', '', 'cov-po');
  if (!N || !L.total || L.done) return '';
  // the next week to be played or filled in, from the season's schedule (never a week that's already in)
  const top = Math.max(0, ...L.nights.map(n => n.n)),
    nx = sch.find(x => x.st !== 'done' && x.n > top) || sch.find(x => x.st !== 'done') || { n: top + 1, st: 'future', date: '' },
    upd = sch.filter(x => x.st === 'updating'),
    miss = sch.filter(x => x.st === 'awaiting' && x.n < top),
    due = startDate(nx.date) || (startDate(last.date) ? new Date(startDate(last.date).getTime() + 7 * 864e5) : null),
    now = window.BDC_TEST_NOW ? new Date(window.BDC_TEST_NOW) : new Date(),
    gone = nx.st === 'awaiting' || (due && now - due > 864e5);
  const when = upd.some(x => x.n === nx.n) ? 'results being updated' : gone ? 'awaiting results' : due ? due.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · 1pm' : 'Friday · 1pm';
  const fin = nx.n === L.total,
    kick = `${fin ? 'Season finale' : 'Next Friday'}<span>/</span>${fin ? '' : `Week ${nx.n} · `}${esc(when)}`;
  const k = L.left == null ? L.total - N : L.left,
    M = BDC_RACE.most(L.points),
    tb = standings.map(x => ({ name: x.name, pts: x.pts })),
    pl = BDC_RACE.places(tb, k, M, 3),
    st = BDC_RACE.stakes(standings, k, L.points, T);
  let head, sub, list;
  if (T.status === 'sealed') {
    // settled from the top down (champion first), then the first place still open
    const done = [];
    for (const p of pl) {
      if (!p.settled) break;
      done.push(p.settled);
    }
    const open = pl.find(p => p.pos > 1 && !p.settled && p.who.length > 1),
      gap = standings.length > 1 ? standings[0].pts - standings[1].pts : 0;
    sub =
      done.length > 1
        ? `${jn(done.map((n, i) => (i ? esc(n) : `<b>${esc(n)}</b>`)))} have sealed ${jn(ORD.slice(0, done.length))}.`
        : `<b>${esc(T.champion)}</b> is champion, ${gap} point${gap === 1 ? '' : 's'} clear.`;
    head = open ? `${NUM[open.who.length] || open.who.length} chasing ${MED[open.pos]}` : 'All settled';
    list = rows(open ? open.who.map(x => x.name) : standings.slice(0, 3).map(x => x.name));
  } else {
    const who = pl[0] ? pl[0].who.map(x => x.name) : [],
      level = standings.length > 1 && standings[0].pts === standings[1].pts;
    head = level ? 'Level at the top' : who.length === 2 ? 'Two-horse race' : who.length <= 4 ? `${NUM[who.length]} in the hunt` : `${esc(standings[0].name)} sets the pace`;
    sub = esc(st.lead);
    list = rows(who.length <= 4 ? who : standings.slice(0, 3).map(x => x.name));
  }
  const others = upd.filter(x => x.n !== nx.n);
  sub +=
    (others.length ? ` <span class="cov-upd">Week ${others.map(x => x.n).join(', ')}: results being updated.</span>` : '') +
    (miss.length ? ` <span class="cov-upd">Week ${miss.map(x => x.n).join(', ')}: awaiting results.</span>` : '');
  return sec(kick, head, sub, list);
}
/* the nickname fills its column: the size that makes it exactly as wide as the column (a cap keeps very short names
   from towering), refitted on resize and once the fonts have loaded */
(() => {
  if (window.__covFit) return;
  window.__covFit = 1;
  // The cover can appear before the final stylesheet or the headline font.
  const measureTitle = () => {
    document.querySelectorAll('.cov-nm[data-fit]').forEach(el => {
      const box = el.parentElement.clientWidth;
      if (!box) return;
      el.classList.remove('cov-wrap');
      el.style.fontSize = '100px';
      const width = el.scrollWidth || 1;
      const max = innerWidth > 760 ? 230 : 150;
      const min = innerWidth > 760 ? 56 : 40;
      const size = Math.max(min, Math.min(max, 100 * box / width) * 0.985);
      el.style.fontSize = size + 'px';
      el.classList.toggle('cov-wrap', size === min && width * min / 100 > box);
    });
  };
  let frame;
  const queueFit = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measureTitle);
  };
  BDC_HOOK.on(() => {
    measureTitle();
    queueFit();
  });
  addEventListener('resize', queueFit);
  addEventListener('load', queueFit);
  document.addEventListener('DOMContentLoaded', queueFit);
  if (document.fonts) {
    document.fonts.ready.then(queueFit);
    document.fonts.addEventListener('loadingdone', queueFit);
  }
})();
