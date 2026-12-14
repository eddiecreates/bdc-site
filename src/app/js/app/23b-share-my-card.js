/* ---------- Share my card (owner, 7 Dec): a 1080x1920 story image of your card plus six stats, in the current season's colour.
   Instagram's own bars cover the top 250px and bottom 340px, so those hold only colour and the small BDC mark. ---------- */
function myCardStats(p) {
  const H = Object.assign({}, HISTORY || {}, L.history || {}),
    F = typeof lastSeasonF === 'function' ? lastSeasonF() : null;
  const live = !!N && !(typeof seasonDone === 'function' && seasonDone());
  const nights = N ? L.nights : F ? F.nights : [],
    label = N ? L.season || SEASON : F ? F.key : '';
  const tab = N ? standings.map(s => ({ name: s.name, pts: s.pts })) : F ? F.table : [];
  const pos = tab.findIndex(t => t.name === p) + 1,
    prev = N && N > 1 && live ? tableAt(N - 1) : [],
    pi = prev.findIndex(t => t.name === p),
    mv = pi > -1 && pos ? pi + 1 - pos : 0;
  const mine = nights.map(n => ({ n: n.n, r: (n.r || []).find(r => r.p === p) })).filter(x => x.r);
  const avgs = mine.map(x => x.r.avg).filter(v => v > 0);
  const all = [...Object.values(H).flatMap(h => (h.season === L.season ? [] : h.nights || [])), ...L.nights].flatMap(n =>
    (n.r || []).filter(r => r.p === p)
  );
  const bestVisit = Math.max(0, ...all.map(r => r.v || 0)),
    bestWeek = Math.max(0, ...mine.map(x => x.r.tot || 0));
  const pts = mine.reduce((t, x) => t + (x.r.tot || 0), 0),
    lastW = mine[mine.length - 1];
  const med = (lifetimeMedals()[p] || []).filter(x => x.got).length,
    ord = meOrd;
  const pw = PWR[p] ? String(PWR[p].r) : '—';
  return {
    label,
    week: N ? `WEEK ${N} OF ${L.total || '?'}` : 'FINAL TABLE',
    nick: (L.nicks || {})[p] || '',
    stats: [
      ['POSITION', pos ? ord(pos) + (mv > 0 ? ` ▲${mv}` : mv < 0 ? ` ▼${-mv}` : '') : '—'],
      ['POWER', pw],
      bestVisit ? ['BEST EVER VISIT', String(bestVisit)] : ['BEST WEEK', bestWeek ? '+' + bestWeek : '—'],
      avgs.length
        ? ['SEASON AVERAGE', (avgs.reduce((a, b) => a + b, 0) / avgs.length).toFixed(1)]
        : ['POINTS PER WEEK', mine.length ? (pts / mine.length).toFixed(2) : '—'],
      ['LAST RESULT', lastW ? `${lastW.r.f <= 3 ? ord(lastW.r.f) : 'Played'} · +${lastW.r.tot}` : '—'],
      ['TROPHIES', `${med} / ${ACH.length}`]
    ]
  };
}
async function drawMyCard(p) {
  const css = getComputedStyle(document.documentElement),
    ACC = (css.getPropertyValue('--acc') || '#D9B64E').trim();
  const INK = '#E9ECF1',
    MUTED = '#9AA0AD',
    BG = '#0E1014',
    PANEL = '#171A20',
    RED = '#E3262F',
    W = 1080,
    Hh = 1920,
    d = myCardStats(p);
  try {
    await Promise.all(
      [
        '900 italic 80px Kanit',
        '700 italic 40px Kanit',
        '700 40px "Barlow Condensed"',
        '800 40px "Barlow Condensed"',
        '600 30px Inter'
      ].map(f => document.fonts.load(f))
    );
  } catch (e) {}
  const pic = await wkImg(IMAGES[p] && (IMAGES[p].img || IMAGES[p].sm));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const x = c.getContext('2d');
  x.fillStyle = BG;
  x.fillRect(0, 0, W, Hh);
  x.fillStyle = ACC;
  x.globalAlpha = 0.12;
  x.beginPath();
  x.moveTo(W * 0.5, 0);
  x.lineTo(W, 0);
  x.lineTo(W, Hh * 0.45);
  x.closePath();
  x.fill();
  x.globalAlpha = 1;
  x.fillStyle = ACC;
  x.fillRect(0, 0, W, 14); // season colour strip (inside Instagram's top zone)
  // safe area: y 250 to 1580
  x.fillStyle = ACC;
  x.font = '800 38px "Barlow Condensed"';
  x.textAlign = 'center';
  x.fillText(`${String(d.label).toUpperCase()} · ${d.week}`, W / 2, 300);
  const cw = 560,
    ch = 784,
    cx = (W - cw) / 2,
    cy = 336; // the card
  x.fillStyle = '#F1EDE4';
  wkRound(x, cx, cy, cw, ch, cw * 0.07);
  x.fill();
  const pd = cw * 0.045,
    iX = cx + pd,
    iY = cy + pd,
    iW = cw - 2 * pd,
    iH = ch - 2 * pd;
  x.save();
  wkRound(x, iX, iY, iW, iH, cw * 0.045);
  x.clip();
  x.fillStyle = '#1b1f27';
  x.fillRect(iX, iY, iW, iH);
  if (pic) {
    const s = Math.max(iW / pic.width, iH / pic.height),
      dw = pic.width * s,
      dh = pic.height * s;
    x.drawImage(pic, iX + (iW - dw) / 2, iY + (iH - dh) / 2, dw, dh);
  }
  const g = x.createLinearGradient(0, iY + iH * 0.5, 0, iY + iH);
  g.addColorStop(0, 'rgba(10,12,16,0)');
  g.addColorStop(1, 'rgba(10,12,16,.92)');
  x.fillStyle = g;
  x.fillRect(iX, iY, iW, iH);
  x.restore();
  x.textAlign = 'left';
  x.fillStyle = '#fff';
  let fs = cw * 0.2;
  x.font = `900 italic ${fs}px Kanit`;
  while (x.measureText(p.toUpperCase()).width > iW - cw * 0.1 && fs > 40) {
    fs -= 4;
    x.font = `900 italic ${fs}px Kanit`;
  } // the name always fits
  x.fillText(p.toUpperCase(), iX + cw * 0.05, iY + iH - cw * 0.14);
  if (d.nick) {
    x.fillStyle = 'rgba(255,255,255,.85)';
    x.font = `700 italic ${cw * 0.06}px Kanit`;
    x.fillText(d.nick.toUpperCase(), iX + cw * 0.055, iY + iH - cw * 0.06);
  }
  const gx = 90,
    gw = (W - 2 * gx - 24) / 2,
    gh = 118;
  let gy = 1168; // six stats, 2 x 3
  d.stats.forEach((st, i) => {
    const X = gx + (i % 2) * (gw + 24),
      Y = gy + Math.floor(i / 2) * (gh + 20);
    x.fillStyle = PANEL;
    wkRound(x, X, Y, gw, gh, 22);
    x.fill();
    x.fillStyle = MUTED;
    x.font = '700 28px "Barlow Condensed"';
    x.fillText(st[0], X + 28, Y + 44);
    x.fillStyle = INK;
    let f2 = 54;
    x.font = `800 ${f2}px "Barlow Condensed"`;
    while (x.measureText(st[1]).width > gw - 56 && f2 > 30) {
      f2 -= 2;
      x.font = `800 ${f2}px "Barlow Condensed"`;
    }
    x.fillText(st[1], X + 28, Y + 98);
  });
  // the small mark, just inside the bottom of the safe area
  const by = 1640;
  x.save();
  x.translate(W / 2 - 150, by);
  x.rotate(-0.06);
  x.fillStyle = RED;
  wkRound(x, 0, -40, 104, 48, 8);
  x.fill();
  x.fillStyle = '#fff';
  x.font = '900 italic 38px Kanit';
  x.fillText('BAD', 10, -4);
  x.restore();
  x.fillStyle = INK;
  x.font = '900 italic 38px Kanit';
  x.fillText('DARTS CLUB', W / 2 - 34, by - 4);
  x.fillStyle = MUTED;
  x.font = '700 30px "Barlow Condensed"';
  x.textAlign = 'center';
  x.fillText('BADDARTS.CLUB', W / 2, by + 50);
  return c;
}
/* Share my card opens a preview: your real card (style, foil, stickers) in the story layout. Share or Save photographs
   exactly that with modern-screenshot (assets/vendor, loaded only when needed). If that fails, the plain drawn version is used. */
function msLoad() {
  return window.modernScreenshot
    ? Promise.resolve(window.modernScreenshot)
    : new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'assets/vendor/modern-screenshot.js';
        s.onload = () => ok(window.modernScreenshot);
        s.onerror = no;
        document.head.appendChild(s);
      });
}
/* the photo tool can't read Google's font files on its own: fetch their CSS once and hand it over, so the image uses the site's fonts */
let FONT_CSS = null;
async function fontCss() {
  if (FONT_CSS !== null) return FONT_CSS;
  const link = document.getElementById('club-fonts');
  if (link.tagName === 'STYLE') return link.textContent;
  const css = await (await fetch(link.href)).text();
  FONT_CSS = css.replace(/url\(([^)]+)\)/g, (_, path) => 'url(' + new URL(path, link.href).href + ')');
  return FONT_CSS;
}
function shareStoryHTML(p) {
  const d = myCardStats(p),
    real = !!(ST && ST[p]);
  return `<div class="shs" id="shs"><i class="shs-strip"></i><div class="shs-k">${esc(String(d.label).toUpperCase())} · ${d.week}</div>
<div class="shs-card">${real ? cardHTML(cardOf(p), 580, { nowear: 1 }) : `<div class="gh-card" style="width:580px;height:812px;font-size:27.6px">${posterHTML(p).replace('class="ghc"', 'class="ghc ghc-soon"').replace('Player missing', esc(d.label))}</div>`}</div>
<div class="shs-g">${d.stats.map(st => `<div><small>${esc(st[0])}</small><b>${esc(st[1])}</b></div>`).join('')}</div>
<div class="shs-m"><span class="shs-bad">BAD</span><span>DARTS CLUB</span><small>BADDARTS.CLUB</small></div></div>`;
}
async function shareMyCard(p) {
  document.getElementById('shp')?.remove();
  const o = document.createElement('div');
  o.id = 'shp';
  o.className = 'shp';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-label', 'Share my card');
  const canShare = !!(navigator.canShare && navigator.share);
  o.innerHTML = `<div class="shp-fit">${shareStoryHTML(p)}</div><div class="shp-bar"><button type="button" class="btn shp-x">Close</button>${canShare ? '<button type="button" class="btn me-go shp-go" data-act="share">Share</button>' : ''}<button type="button" class="btn ${canShare ? '' : 'me-go '}shp-go" data-act="save">Save image</button></div><p class="shp-msg" aria-live="polite"></p>`;
  document.body.appendChild(o);
  document.body.classList.add('shp-on');
  const fit = () => {
    const f = o.querySelector('.shp-fit'),
      k = Math.min((innerWidth - 32) / 1080, (innerHeight - 130) / 1920);
    f.style.setProperty('--k', k.toFixed(4));
    f.style.width = Math.round(1080 * k) + 'px';
    f.style.height = Math.round(1920 * k) + 'px';
  };
  fit();
  addEventListener('resize', fit);
  const close = () => {
    o.remove();
    document.body.classList.remove('shp-on');
    removeEventListener('resize', fit);
    document.removeEventListener('keydown', key);
  };
  const key = e => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', key);
  o.querySelector('.shp-x').onclick = close;
  o.addEventListener('click', e => {
    if (e.target === o) close();
  });
  const msg = o.querySelector('.shp-msg'),
    name = `bad-darts-${p.toLowerCase()}.png`;
  o.querySelectorAll('.shp-go').forEach(
    b =>
      (b.onclick = async () => {
        o.querySelectorAll('.shp-go').forEach(x => (x.disabled = true));
        msg.textContent = 'Making your image…';
        let blob = null;
        try {
          const ms = await msLoad(),
            node = o.querySelector('#shs');
          node.classList.add('shs-snap');
          await document.fonts.ready;
          const fc = await fontCss();
          blob = await ms.domToBlob(node, {
            width: 1080,
            height: 1920,
            scale: 1,
            backgroundColor: '#0E1014',
            style: { transform: 'none' },
            timeout: 20000,
            font: fc ? { cssText: fc, preferredFormat: 'woff2' } : undefined
          });
          node.classList.remove('shs-snap');
        } catch (e) {
          blob = null;
        }
        if (!blob) {
          try {
            const c = await drawMyCard(p);
            blob = await new Promise(r => c.toBlob(r, 'image/png'));
          } catch (e) {}
        }
        o.querySelectorAll('.shp-go').forEach(x => (x.disabled = false));
        if (!blob) {
          msg.textContent = 'Couldn’t make the image this time. Try again.';
          return;
        }
        const file = new File([blob], name, { type: 'image/png' });
        if (b.dataset.act === 'share' && navigator.canShare && navigator.canShare({ files: [file] })) {
          msg.textContent = '';
          try {
            await navigator.share({ files: [file], text: `My Bad Darts Club card https://baddarts.club/${playerHref(p)}` });
          } catch (e) {}
          return;
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
          URL.revokeObjectURL(a.href);
          a.remove();
        }, 1500);
        msg.textContent = 'Saved. Post it to your story.';
      })
  );
  o.querySelector('.shp-go').focus();
}
