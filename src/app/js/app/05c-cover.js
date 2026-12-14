/* ---------- Home: the weekly cover (owner, 14 Dec 2026) ----------
   One story per week. The winner's NICKNAME as big as it fits (sized to its column by the hook below), a second line
   (the sheet's own Headline if it's more than "X wins it", else worked out: back to back, n in a row, off the mark,
   is back, or a verb), one plain sentence, Read the full week + Share, and the winner's card with the weekly trophy.
   Under it: the Next Friday / Season finale bar (date, 1pm, and what's at stake, the sealed title included) and the
   week in numbers (top visit, a labelled podium). Desktop: words left, card right. Phones: words, card, buttons. */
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
// A dartboard wire behind the physical card, with the regulation clockwise number order.
function coverBoard() {
  const numbers = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  return `<svg class="wire" viewBox="-220 -220 440 440" aria-hidden="true">
    <g transform="rotate(-13)" stroke="currentColor" stroke-width=".65" fill="none">
      ${[6,16,99,107,162,170,203,205].map(r => `<circle r="${r}"/>`).join('')}
      ${numbers.map((n,i) => `<g transform="rotate(${18*i})">
        <path d="M0 -16V-170" transform="rotate(9)"/>
        <text y="-179" fill="currentColor" stroke="none" text-anchor="middle">${n}</text>
      </g>`).join('')}
    </g></svg>`;
}
function covHero() {
  const s = covStory(),
    wide = innerWidth > 760,
    cw = wide ? Math.round(Math.min(374, Math.max(224, innerWidth * 0.2465))) : Math.min(288, Math.round(innerWidth * 0.655));
  const card = cardHTML(cardOf(s.w), cw, { delay: 150, pop: true });
  return `<section class="hero cov">
<div class="cov-k"><strong>Week ${last.n}</strong>${last.date ? `<span>${esc(last.date)}</span>` : ''}</div>
<h1 class="cov-h"><span class="sr-o">Week ${last.n}: </span><span class="cov-nm" data-fit>${esc(s.names)}</span><span class="cov-l2">${esc(s.line)}</span></h1>
<p class="cov-sum">${s.ws.includes(meName()) ? (s.ws.length === 1 ? '<b>YOU won it!</b> ' : '<b>YOU shared it!</b> ') : ''}${esc(s.sum)}</p>
<div class="cov-fig">${coverBoard()}${weekTrophyHTML(s.w, last.n)}${card}</div>
<div class="hx-act cov-act"><a class="btn hx-read hx-main" href="${wkHash(last.n)}">Read the full week <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></a><button type="button" class="btn share-wk hx-share" data-share-week="${last.n}" aria-label="Share this week"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v6h14v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Share</span></button></div>
</section>`;
}
/* the week in numbers: top visit (if the board was read) and the podium, each place spelt out */
function covNums() {
  const tv = last.tv || (last.top && last.top.v),
    by = last.by && last.by.length ? last.by : last.top ? [last.top.p] : [];
  const pod = last.r
    .filter(r => r.f <= 3)
    .sort((a, b) => a.f - b.f)
    .map(r => `<button type="button" class="cov-pl p${r.f}" data-open="${esc(r.p)}"><b>${ordn(r.f)}</b><span><i>${esc(r.p)}</i><small>${ptsW(r.tot)}</small></span></button>`)
    .join('');
  return `<section class="cov-nums" aria-label="The week in numbers">${tv ? `<div class="cov-tv"><small>Top visit</small><b>${tv}</b><span>${esc(by.joinAnd())}</span></div>` : ''}<div class="cov-pod"><small>This week's podium</small><div>${pod}</div></div></section>`;
}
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
      el.classList.remove('cov-wrap');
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
