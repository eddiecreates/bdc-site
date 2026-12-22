/* ---------- Season Wrapped (owner list item 21, full roast, shareable) ----------
   #wrapped/NAME opens a story for that player over the current page. Shown on the finished-season Home and on
   player pages once the last week is in. */
function wrappedData0(p) {
  const NW = L.nights.length,
    rs = L.nights.map(n => ({ n, r: n.r.find(x => x.p === p) })),
    mine = rs.filter(x => x.r);
  if (!mine.length) return null;
  const tab = tableAt(NW),
    pos = tab.findIndex(t => t.name === p) + 1,
    me = tab.find(t => t.name === p) || { pts: 0 };
  const best = mine.slice().sort((a, b) => b.r.tot - a.r.tot || a.n.n - b.n.n)[0];
  const h2h = {};
  L.nights.forEach(n => {
    const a = n.r.find(x => x.p === p);
    if (!a) return;
    n.r.forEach(b => {
      if (b.p === p) return;
      const o = h2h[b.p] || (h2h[b.p] = { w: 0, l: 0 });
      if (a.f < b.f) o.w++;
      else if (a.f > b.f) o.l++;
    });
  });
  const hl = Object.entries(h2h).map(([q, o]) => ({ q, ...o }));
  const nem = hl.filter(x => x.l > x.w).sort((a, b) => b.l - b.w - (a.l - a.w) || b.l - a.l)[0],
    own = hl.filter(x => x.w > x.l).sort((a, b) => b.w - b.l - (a.w - a.l) || b.w - a.w)[0];
  const pw = PWR[p] || null,
    hs = pw ? pw.h.slice(-(mine.length + 1)) : [],
    jumps = hs.slice(1).map((v, i) => v - hs[i]),
    bigJump = jumps.length ? Math.max(...jumps) : 0;
  let run = 0,
    streak = 0;
  rs.forEach(x => {
    if (x.r) {
      run++;
      streak = Math.max(streak, run);
    } else run = 0;
  });
  const fin = window.__wrapPrev || finishedSeason() || {},
    V = Object.assign({}, fin.verdicts || {}, L.verdicts || {});
  const lastVd = mine
    .slice()
    .reverse()
    .find(x => x.r.vd);
  return {
    p,
    NW,
    pos,
    of: tab.length,
    pts: me.pts,
    played: mine.length,
    wins: mine.filter(x => x.r.f === 1).length,
    pod: mine.filter(x => x.r.f <= 3).length,
    best,
    nem,
    own,
    pw,
    bigJump,
    streak,
    verdict: V[p] || (lastVd ? lastVd.r.vd : ''),
    nick: (L.nicks || {})[p] || ''
  };
}
const ordw = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function wrappedSlides(d) {
  const S = String(d.season || L.season || SEASON),
    pct = Math.round((d.played / Math.max(1, d.NW)) * 100),
    img = IMAGES[d.p] && IMAGES[d.p].img;
  const turn =
    pct >= 90
      ? 'Basically lives at the oche.'
      : pct >= 70
        ? 'Reliable. Like a cold pint.'
        : pct >= 45
          ? 'Part-timer, full-time excuses.'
          : 'Rarer than a nine-darter.';
  const posLine =
    L.champion === d.p && L.done
      ? 'Champion. Unbearable from here on.'
      : L.title && L.title.status === 'playoff' && (L.title.leaders || []).includes(d.p)
        ? 'Level at the top. The play-off decides it.'
        : d.pos === 1
          ? 'Top of the table. Not crowned yet.'
      : d.pos <= 3
        ? 'On the podium. Not the top of it.'
        : d.pos === d.of
          ? 'Dead last. Someone had to be.'
          : d.pos <= Math.ceil(d.of / 2)
            ? 'Respectable. Forgettable, but respectable.'
            : 'Somewhere in the bottom half, quietly.';
  return [
    {
      cls: 'swr-acc',
      html: `<small>${esc(S)} wrapped</small>${img ? `<div class="swr-ph" style="background-image:url('${img}')"></div>` : ''}<h2>${esc(d.p)}</h2>${d.nick ? `<p class="swr-k">${esc(d.nick)}</p>` : ''}<p class="swr-tip">Tap to see how bad it got</p>`
    },
    {
      cls: '',
      html: `<small>You finished</small><b class="swr-big">${ordw(d.pos)}</b><p>out of ${d.of}, on <b>${d.pts}</b> points.</p><p class="swr-r">${posLine}</p>`
    },
    {
      cls: 'swr-lt',
      html: `<small>You turned up</small><b class="swr-big">${d.played}<span>/${d.NW}</span></b><p>weeks. That's ${pct}%. Longest run: ${d.streak} in a row.</p><p class="swr-r">${turn}</p>`
    },
    {
      cls: '',
      html: `<small>Your best week</small><b class="swr-big">Week ${d.best.n.n}</b><p><b>+${d.best.r.tot}</b> points. ${esc(d.best.n.head || '')}.</p>${d.best.r.vd ? `<blockquote>${esc(d.best.r.vd)}</blockquote>` : ''}`
    },
    {
      cls: 'swr-red',
      html: `<small>Your nemesis</small><b class="swr-big">${d.nem ? esc(d.nem.q) : 'Nobody'}</b><p>${d.nem ? `Finished above you ${d.nem.l} times. You beat them ${d.nem.w}.` : 'Nobody had your number. Suspicious.'}</p>${d.own ? `<p class="swr-r">You owned <b>${esc(d.own.q)}</b>: ${d.own.w}–${d.own.l}.</p>` : ''}`
    },
    d.pw
      ? {
          cls: 'swr-wh',
          html: `<small>Your club rating</small><b class="swr-big">${d.pw.r}</b><p>Peak <b>${d.pw.pk.v}</b>. Best single week: <b>+${d.bigJump}</b>.</p><p class="swr-r">${d.pw.r >= d.pw.pk.v ? 'Finished the season at your best. Suspicious.' : d.pw.pk.v - d.pw.r > 40 ? 'Peaked early. Then gravity happened.' : 'Hovering near your best. Annoyingly consistent.'}</p>`
        }
      : null,
    {
      cls: 'swr-acc',
      html: `<small>The verdict</small><blockquote class="swr-v">${esc(d.verdict || 'No comment. Which says plenty.')}</blockquote>`
    },
    {
      cls: '',
      html: `<small>That's a wrap</small><h2 class="swr-sh">${esc(d.p)}'s ${esc(S)}</h2><p>Make the card, post it, take the abuse.</p><div class="swr-act"><button type="button" class="btn share-wk" data-wrap-share="${esc(d.p)}">Share my wrapped</button><a class="btn" href="${playerHref(d.p)}">Full career</a></div>`
    }
  ].filter(Boolean);
}
function openWrapped(p) {
  if (document.querySelector('.swr')) return;
  const d = wrappedData(p);
  if (!d) {
    toast(`${esc(p)} didn't play this season.`, 3000);
    return;
  }
  const sl = wrappedSlides(d);
  let i = 0;
  const ov = document.createElement('div');
  ov.className = 'swr';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', `${p}'s season wrapped`);
  ov.innerHTML = `<div class="swr-bars">${sl.map(() => '<i><b></b></i>').join('')}</div><button type="button" class="swr-x" aria-label="Close">×</button><div class="swr-s"></div><button type="button" class="swr-prev" aria-label="Previous"></button><button type="button" class="swr-next" aria-label="Next"></button>`;
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  const box = ov.querySelector('.swr-s'),
    bars = ov.querySelectorAll('.swr-bars i');
  const show = () => {
    const s = sl[i];
    box.className = 'swr-s ' + s.cls;
    box.innerHTML = s.html;
    box.animate(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
    bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    ov.querySelector('.swr-prev').style.visibility = i ? '' : 'hidden';
  };
  const close = () => {
    ov.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', key);
    if (/^#wrapped\//.test(location.hash)) history.replaceState(null, '', '#home');
  };
  const go = k => {
    i = Math.max(0, Math.min(sl.length - 1, i + k));
    show();
  };
  const key = e => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
  };
  ov.querySelector('.swr-x').onclick = close;
  ov.querySelector('.swr-next').onclick = () => go(1);
  ov.querySelector('.swr-prev').onclick = () => go(-1);
  document.addEventListener('keydown', key);
  show();
  ov.querySelector('.swr-next').focus({ preventScroll: true });
}
async function drawWrapped(p) {
  const d = wrappedData(p);
  if (!d) return null;
  try {
    await Promise.all(
      [
        '900 italic 80px Kanit',
        '700 italic 40px Kanit',
        '600 italic 40px Kanit',
        '800 40px "Barlow Condensed"',
        '700 40px "Barlow Condensed"'
      ].map(f => document.fonts.load(f))
    );
  } catch (e) {}
  const pic = await wkImg(IMAGES[p] && IMAGES[p].img),
    css = getComputedStyle(document.documentElement),
    ACC = (css.getPropertyValue('--acc') || '#D9B64E').trim();
  const CW = 1080,
    CH = 1920,
    c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const x = c.getContext('2d');
  x.fillStyle = '#0E1014';
  x.fillRect(0, 0, CW, CH);
  x.fillStyle = ACC;
  x.fillRect(0, 0, CW, 14);
  x.save();
  x.translate(80, 150);
  x.rotate(-0.06);
  x.fillStyle = '#E3262F';
  wkRound(x, 0, -60, 158, 74, 12);
  x.fill();
  x.fillStyle = '#fff';
  x.font = '900 italic 58px Kanit';
  x.fillText('BAD', 16, -8);
  x.restore();
  x.fillStyle = '#E9ECF1';
  x.font = '900 italic 58px Kanit';
  x.fillText('DARTS CLUB', 255, 142);
  x.fillStyle = ACC;
  x.font = '800 44px "Barlow Condensed"';
  x.fillText(`${String(d.season || L.season || SEASON).toUpperCase()} WRAPPED`, 80, 222);
  const cx = 80,
    cy = 270,
    cw = 920,
    ch = 700;
  x.fillStyle = '#F1EDE4';
  wkRound(x, cx, cy, cw, ch, 44);
  x.fill();
  x.save();
  wkRound(x, cx + 26, cy + 26, cw - 52, ch - 52, 28);
  x.clip();
  x.fillStyle = '#1b1f27';
  x.fillRect(cx, cy, cw, ch);
  if (pic) {
    const s = Math.max((cw - 52) / pic.width, (ch - 52) / pic.height),
      dw = pic.width * s,
      dh = pic.height * s;
    x.drawImage(pic, cx + 26 + (cw - 52 - dw) / 2, cy + 26 + (ch - 52 - dh) * 0.25, dw, dh);
  }
  const g = x.createLinearGradient(0, cy + ch * 0.45, 0, cy + ch);
  g.addColorStop(0, 'rgba(10,12,16,0)');
  g.addColorStop(1, 'rgba(10,12,16,.95)');
  x.fillStyle = g;
  x.fillRect(cx, cy, cw, ch);
  x.restore();
  x.fillStyle = '#fff';
  x.font = '900 italic 150px Kanit';
  x.fillText(p.toUpperCase(), cx + 60, cy + ch - 110);
  if (d.nick) {
    x.font = '600 italic 46px Kanit';
    x.fillStyle = 'rgba(255,255,255,.85)';
    x.fillText(d.nick.toUpperCase(), cx + 64, cy + ch - 52);
  }
  const stats = [
    ['FINISHED', ordw(d.pos) + ' / ' + d.of],
    ['POINTS', String(d.pts)],
    ['WEEKS', d.played + ' / ' + d.NW],
    ['BEST WEEK', '+' + d.best.r.tot + ' (wk ' + d.best.n.n + ')'],
    ['NEMESIS', d.nem ? d.nem.q : 'Nobody'],
    ['WINS', String(d.wins)]
  ];
  stats.forEach((s, k) => {
    const col = k % 2,
      row = Math.floor(k / 2),
      X = 80 + col * 470,
      Y = 1050 + row * 150;
    x.fillStyle = '#151920';
    wkRound(x, X, Y, 450, 130, 22);
    x.fill();
    x.fillStyle = ACC;
    x.font = '800 30px "Barlow Condensed"';
    x.fillText(s[0], X + 30, Y + 46);
    x.fillStyle = '#E9ECF1';
    x.font = '900 italic 54px Kanit';
    x.fillText(s[1], X + 30, Y + 108);
  });
  const vd = d.verdict || '';
  if (vd) {
    x.font = '700 italic 40px Kanit';
    const ls = wkClamp(x, wkWrap(x, `“${vd}”`, CW - 220), 3, CW - 220),
      bh = ls.length * 54 + 70,
      by = 1530;
    x.fillStyle = '#fff';
    wkRound(x, 80, by, CW - 160, bh, 30);
    x.fill();
    x.fillStyle = '#14161c';
    ls.forEach((l, k) => x.fillText(l, 120, by + 72 + k * 54));
  }
  x.fillStyle = ACC;
  x.font = '800 40px "Barlow Condensed"';
  x.fillText('BADDARTS.CLUB', 80, CH - 64);
  return c;
}
async function shareWrapped(p, btn) {
  if (btn) {
    btn.disabled = true;
    btn.dataset.t = btn.textContent;
    btn.textContent = 'Making it…';
  }
  try {
    const c = await drawWrapped(p);
    if (!c) return;
    const blob = await new Promise(r => c.toBlob(r, 'image/png')),
      file = blob && new File([blob], `${p}-wrapped.png`, { type: 'image/png' }),
      url = `https://baddarts.club/#wrapped/${encodeURIComponent(p)}`;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: `My ${(wrappedData(p) || {}).season || L.season || SEASON}, wrapped ${url}` });
      } catch (e) {}
      return;
    }
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${p}-wrapped.png`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1500);
    }
    toast('Image saved. Post it before you change your mind.', 4000);
  } catch (e) {
    toast('Couldn’t make the image this time. Try again.', 4000);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = btn.dataset.t;
    }
  }
}
function wrappedPicker() {
  const names = tableAt(L.nights.length).map(t => t.name);
  const picker = `<section class="swr-pick"><div><h2 class="pg-t wk-t">Season wrapped</h2><div class="kick" style="margin-top:10px">Pick your name. No hiding.</div></div><div class="swr-names">${names.map(n => `<a class="swr-n" href="#wrapped/${encodeURIComponent(n)}">${IMAGES[n] ? `<i style="background-image:url('${IMAGES[n].sm}')"></i>` : `<i class="swr-ini">${esc(n[0])}</i>`}<span>${esc(n)}</span></a>`).join('')}</div></section>`;
  return meName() ? `<details class="other-wrap"><summary>Everyone’s Wrapped</summary>${picker}</details>` : picker;
}
const seasonDone = () => N > 0 && N >= (L.total || 99);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wrap-share]');
  if (b) {
    e.preventDefault();
    shareWrapped(b.dataset.wrapShare, b);
  }
});
window.drawWrapped = drawWrapped;
window.openWrapped = openWrapped;

/* between seasons (the new season has no weeks yet) Wrapped shows the season that just finished (owner, 7 Dec) */
function wrappedData(p) {
  if (L.nights.length) return wrappedData0(p);
  const F = typeof lastSeasonF === 'function' ? lastSeasonF() : null;
  if (!F || !F.nights || !F.nights.length) return null;
  const keep = L.nights;
  L.nights = F.nights;
  window.__wrapPrev = F;
  try {
    const d = wrappedData0(p);
    if (d) d.season = /GGPWDC/.test(F.key || '') ? 'GGPWDC' : F.key;
    return d;
  } finally {
    L.nights = keep;
    window.__wrapPrev = null;
  }
}
