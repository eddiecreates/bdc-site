/* ---------- Home: the weekly cover (owner, 14 Dec 2026) ----------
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
  const s = covStory(),
    nick = String(L.nicks[s.w] || s.w).toUpperCase();
  return `<section class="hero cov">
<div class="cov-k">Week ${last.n}${last.date ? `<span> / ${esc(last.date)}</span>` : ''}</div>
<h1 class="cov-h"><span class="sr-o">Week ${last.n}: </span><span class="cov-nm" data-fit>${esc(s.names)}</span><span class="cov-l2">${esc(s.line)}</span></h1>
<div class="cov-fig"><div class="cov-scene" framed data-w="${esc(s.w)}" data-nick="${esc(nick)}" data-wk="${last.n}"><div class="cov-slot">${covCard(s.w, covCardW())}</div></div><button type="button" class="cov-cup" data-wtp="${esc(s.w)}" data-wtn="${esc(nick)}" data-wk="WEEK ${last.n}" aria-label="Weekly trophy: ${esc(nick)}, week ${last.n}. Open the showcase"></button></div>
<p class="cov-sum">${esc(s.sum)}</p>
<div class="hx-act cov-act"><a class="btn hx-read hx-main" href="${wkHash(last.n)}">Read the full week</a><button type="button" class="btn share-wk hx-share" data-share-week="${last.n}" aria-label="Share this week"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Share</span></button></div>
</section>`;
}
/* the winner's real card (their style, finish and stickers), sized to the scene's card window: 56% of the scene's width */
function covCard(p, w) {
  return cardHTML(Object.assign(cardOf(p), { sub: `Week ${last.n} winner` }), w, { pop: true });
}
function covCardW() {
  const col = innerWidth > 800 ? Math.min(1380, innerWidth * 0.9, (document.querySelector('#app') || {}).clientWidth || 1e4) * 0.47 : Math.min(460, innerWidth - 32);
  return Math.round(col * 0.56);
}
/* the podium strip: the week, 1st / 2nd / 3rd (shared places named together), the top visit */
function covStrip() {
  const tv = last.tv || (last.top && last.top.v);
  const pl = [1, 2, 3]
    .map(f => {
      const rs = last.r.filter(r => r.f === f);
      if (!rs.length) return '';
      return `<button type="button" class="cs-p p${f}" data-open="${esc(rs[0].p)}"><b>${ordn(f)}</b><span>${esc(rs.map(r => r.p).join(' & '))}</span><i>${ptsW(rs[0].tot)}</i></button>`;
    })
    .join('');
  return `<section class="cov-strip" aria-label="Week ${last.n} podium"><b class="cs-wk">Week ${last.n}</b>${pl}${tv ? `<div class="cs-tv"><small>Top visit</small><b>${tv}</b></div>` : ''}</section>`;
}
/* the scene: three.js trophy + lightning in the season colour + the real card (assets/scene, from the owner's handoff,
   16 Dec 2026). The scene tilts the card; its angle drives the card's own foils and light (applyCard) so finishes
   still catch the light. Mounted once per cover, destroyed when Home goes. */
let COV_SCENE = null;
function covScene() {
  if (COV_SCENE && !COV_SCENE.el.isConnected) {
    COV_SCENE.hero && COV_SCENE.hero.destroy();
    COV_SCENE = null;
  }
  const el = document.querySelector('.cov-scene:not([data-on])');
  if (!el) return;
  el.dataset.on = 1;
  const me = (COV_SCENE = { el, hero: null });
  let n = 0;
  const tilt = v => {
    const pc = el.querySelector('.pcard');
    if (!pc || n++ % 2) return; // every other frame is plenty for the foils
    applyCard(pc, 50 + v * 45, 38 - Math.abs(v) * 8, true);
    const c = pc.querySelector('.pc-card');
    if (c) c.style.transform = '';
  };
  const opts = () => ({ name: el.dataset.nick, week: +el.dataset.wk, seasonColour: /^#[0-9a-f]{6}$/i.test(L.acc || '') ? L.acc : undefined });
  import('./assets/scene/winner.js')
    .then(m => m.mountWinner(el, Object.assign(opts(), { onTilt: tilt })))
    .then(hero => {
      if (COV_SCENE !== me || !el.isConnected) return hero.destroy();
      me.hero = hero;
      // the plate is engraved in Kanit: once the font is in, engrave it again
      document.fonts && document.fonts.load('800 60px Kanit').then(() => me.hero && me.hero.setWinner(opts()), () => {});
    })
    .catch(() => el.classList.add('cov-flat'));
  covFitCard();
}
/* the card is drawn at a pixel width: redraw it when the scene's width changes */
function covFitCard() {
  const el = document.querySelector('.cov-scene');
  if (!el || !el.clientWidth) return;
  const w = Math.round(el.clientWidth * 0.56),
    pc = el.querySelector('.pcard');
  if (pc && Math.abs(pc.offsetWidth - w) > 2) el.querySelector('.cov-slot').innerHTML = covCard(el.dataset.w, w);
}
BDC_HOOK.on(covScene);
addEventListener('resize', () => {
  clearTimeout(covFitCard.t);
  covFitCard.t = setTimeout(covFitCard, 150);
});
/* the nickname fills its column: the size that makes it exactly as wide as the column (a cap keeps very short names
   from towering), refitted on resize and once the fonts have loaded */
(() => {
  if (window.__covFit) return;
  window.__covFit = 1;
  const fit = () =>
    document.querySelectorAll('.cov-nm[data-fit]').forEach(el => {
      const box = el.parentElement.clientWidth;
      if (!box || el._fw === box) return;
      el._fw = box;
      el.style.fontSize = '100px';
      const w = el.scrollWidth || 1,
        max = innerWidth > 760 ? 230 : 150,
        min = innerWidth > 760 ? 56 : 40,
        f = Math.max(min, Math.min(max, (100 * box) / w) * 0.985);
      el.style.fontSize = f + 'px';
      el.classList.toggle('cov-wrap', f === min && (w * min) / 100 > box); // too long even at the smallest: wrap instead
    });
  BDC_HOOK.on(fit);
  addEventListener('resize', () => {
    document.querySelectorAll('.cov-nm[data-fit]').forEach(el => (el._fw = 0));
    fit();
  });
  document.fonts &&
    document.fonts.ready.then(() => {
      document.querySelectorAll('.cov-nm[data-fit]').forEach(el => (el._fw = 0));
      fit();
    });
})();
