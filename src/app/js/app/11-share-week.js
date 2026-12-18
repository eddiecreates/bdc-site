/* ---------- weekly share image (owner request 5 Dec 2026) ----------
   drawWeek(n, fmt): fmt 'story' = 1080x1350 for the group chat, 'og' = 1200x630 link preview.
   Drawn by hand on a canvas so it works on every phone. */
function firstLine(t) {
  return String(t || '').split(/(?<=[.!?])\s/)[0];
}
function wkImg(src) {
  return new Promise(res => {
    if (!src) return res(null);
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}
function wkWrap(x, text, maxW) {
  const words = String(text).split(/\s+/),
    lines = [];
  let line = '';
  words.forEach(w => {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  });
  if (line) lines.push(line);
  return lines;
}
function wkClamp(x, lines, max, maxW) {
  if (lines.length <= max) return lines;
  const out = lines.slice(0, max);
  let l = out[max - 1];
  while (l && x.measureText(l + '…').width > maxW) l = l.replace(/\s*\S+$/, '');
  out[max - 1] = l + '…';
  return out;
}
function wkRound(x, X, Y, W, H, r) {
  x.beginPath();
  x.moveTo(X + r, Y);
  x.arcTo(X + W, Y, X + W, Y + H, r);
  x.arcTo(X + W, Y + H, X, Y + H, r);
  x.arcTo(X, Y + H, X, Y, r);
  x.arcTo(X, Y, X + W, Y, r);
  x.closePath();
}
async function drawWeek(n, fmt) {
  fmt = fmt || 'story';
  const wi = L.nights.findIndex(w => w.n === n),
    w = L.nights[wi];
  if (!w) return null;
  const tab = tableAt(wi + 1),
    pod = w.r
      .slice()
      .sort((a, b) => a.f - b.f || b.tot - a.tot)
      .filter(r => r.f <= 3)
      .slice(0, 3);
  const win = pod[0] ? pod[0].p : '',
    css = getComputedStyle(document.documentElement);
  const ACC = (css.getPropertyValue('--acc') || '#D9B64E').trim(),
    INK = '#E9ECF1',
    MUTED = '#9AA0AD',
    BG = '#0E1014',
    PANEL = '#151920',
    RED = '#E3262F';
  try {
    await Promise.all(
      [
        '900 italic 80px Kanit',
        '800 italic 40px Kanit',
        '700 40px "Barlow Condensed"',
        '800 40px "Barlow Condensed"',
        '500 30px Inter',
        '600 italic 40px Kanit',
        '700 italic 40px Kanit'
      ].map(f => document.fonts.load(f))
    );
  } catch (e) {}
  const pic = await wkImg(IMAGES[win] && IMAGES[win].img);
  const story = fmt !== 'og',
    CW = story ? 1080 : 1200,
    CH = story ? 1350 : 630;
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = CH;
  const x = c.getContext('2d');
  x.fillStyle = BG;
  x.fillRect(0, 0, CW, CH);
  x.fillStyle = ACC;
  x.globalAlpha = 0.1;
  x.beginPath();
  x.moveTo(CW * 0.55, 0);
  x.lineTo(CW, 0);
  x.lineTo(CW, CH * 0.55);
  x.closePath();
  x.fill();
  x.globalAlpha = 1;
  const brand = (bx, by, s) => {
    x.save();
    x.translate(bx, by);
    x.rotate(-0.06);
    x.fillStyle = RED;
    wkRound(x, 0, -s * 0.82, s * 2.15, s, s * 0.16);
    x.fill();
    x.fillStyle = '#fff';
    x.font = `900 italic ${s * 0.78}px Kanit`;
    x.fillText('BAD', s * 0.2, -s * 0.1);
    x.restore();
    x.fillStyle = INK;
    x.font = `900 italic ${s * 0.78}px Kanit`;
    x.fillText('DARTS CLUB', bx + s * 2.35, by - s * 0.1);
  };
  const card = (X, Y, W, H) => {
    x.fillStyle = '#F1EDE4';
    wkRound(x, X, Y, W, H, W * 0.07);
    x.fill();
    const p = W * 0.045,
      iX = X + p,
      iY = Y + p,
      iW = W - 2 * p,
      iH = H - 2 * p;
    x.save();
    wkRound(x, iX, iY, iW, iH, W * 0.045);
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
    x.fillStyle = '#fff';
    x.font = `900 italic ${W * 0.2}px Kanit`;
    x.fillText(win.toUpperCase(), iX + W * 0.05, iY + iH - W * 0.14);
    const nk = (L.nicks || {})[win];
    if (nk) {
      x.fillStyle = 'rgba(255,255,255,.85)';
      x.font = `600 italic ${W * 0.06}px Kanit`;
      x.fillText(nk.toUpperCase(), iX + W * 0.055, iY + iH - W * 0.06);
    }
  };
  const ord = ['', '1', '2', '3'],
    head0 = String(w.head || `Week ${w.n}`)
      .replace(new RegExp('\\s*\\b(?:in\\s+)?week\\s+' + w.n + '\\b', 'i'), '')
      .trim(),
    head = /\b(wins|win|share|shares|takes|take)$/i.test(head0) ? head0 + ' it' : head0;
  if (story) {
    brand(70, 118, 66);
    x.fillStyle = MUTED;
    x.font = '700 34px "Barlow Condensed"';
    x.textAlign = 'right';
    x.fillText(`${String(L.season || SEASON).toUpperCase()} · WEEK ${w.n} OF ${L.total || '?'}`, CW - 70, 108);
    x.textAlign = 'left';
    card(70, 180, 500, 700);
    let y = 236;
    x.fillStyle = ACC;
    x.font = '800 30px "Barlow Condensed"';
    x.fillText('THE PODIUM', 620, y);
    y += 26;
    pod.forEach((r, i) => {
      y += 82;
      x.fillStyle = ACC;
      x.font = '900 italic 58px Kanit';
      x.fillText(ord[r.f] || '', 620, y);
      x.fillStyle = INK;
      x.font = '900 italic 58px Kanit';
      x.fillText(r.p.toUpperCase(), 668, y);
      x.fillStyle = MUTED;
      x.font = '800 36px "Barlow Condensed"';
      x.textAlign = 'right';
      x.fillText('+' + r.tot, CW - 70, y);
      x.textAlign = 'left';
    });
    y += 92;
    x.fillStyle = ACC;
    x.font = '800 30px "Barlow Condensed"';
    x.fillText('THE TABLE', 620, y);
    y += 10;
    tab.slice(0, 5).forEach((t, i) => {
      y += 58;
      x.fillStyle = i ? MUTED : INK;
      x.font = '700 40px "Barlow Condensed"';
      x.fillText(`${i + 1}  ${t.name}`, 620, y);
      x.textAlign = 'right';
      x.fillText(String(t.pts), CW - 70, y);
      x.textAlign = 'left';
    });
    x.fillStyle = INK;
    x.font = '900 italic 92px Kanit';
    const hl = wkClamp(x, wkWrap(x, head.toUpperCase(), CW - 140), 2, CW - 140);
    let hy = 990;
    hl.forEach(l => {
      x.fillText(l, 70, hy);
      hy += 92;
    });
    if (w.moment) {
      const by = hy - 34;
      x.font = '700 italic 34px Kanit';
      const room = Math.floor((CH - 110 - by - 44) / 44),
        ml = wkClamp(x, wkWrap(x, `“${w.moment}”`, CW - 220), Math.max(1, Math.min(3, room)), CW - 220),
        bh = ml.length * 44 + 52;
      x.fillStyle = '#fff';
      wkRound(x, 70, by, CW - 140, bh, 26);
      x.fill();
      x.fillStyle = '#14161c';
      ml.forEach((l, i) => x.fillText(l, 110, by + 62 + i * 44));
    }
    x.fillStyle = ACC;
    x.font = '800 32px "Barlow Condensed"';
    x.fillText('BADDARTS.CLUB', 70, CH - 44);
  } else {
    card(50, 40, 393, 550);
    brand(490, 104, 46);
    x.fillStyle = MUTED;
    x.font = '700 28px "Barlow Condensed"';
    x.fillText(`${String(L.season || SEASON).toUpperCase()} · WEEK ${w.n} OF ${L.total || '?'}`, 490, 150);
    x.fillStyle = INK;
    // the headline shrinks (74 to 56px) to fit in two lines before it is cut short; with two lines the podium rows
    // close up so the third stays clear of the address at the bottom (week 32's preview ran into it)
    let hs = 74;
    for (; hs > 56; hs -= 2) {
      x.font = `900 italic ${hs}px Kanit`;
      if (wkWrap(x, head.toUpperCase(), CW - 540).length <= 2) break;
    }
    x.font = `900 italic ${hs}px Kanit`;
    const hl = wkClamp(x, wkWrap(x, head.toUpperCase(), CW - 540), 2, CW - 540),
      two = hl.length > 1;
    let hy = 236;
    hl.forEach(l => {
      x.fillText(l, 490, hy);
      hy += hs;
    });
    let y = hy + (two ? 0 : 12);
    pod.forEach(r => {
      y += two ? 48 : 56;
      x.fillStyle = ACC;
      x.font = `900 italic ${two ? 38 : 42}px Kanit`;
      x.fillText(ord[r.f] || '', 490, y);
      x.fillStyle = INK;
      x.fillText(r.p.toUpperCase(), 528, y);
      x.fillStyle = MUTED;
      x.font = '800 30px "Barlow Condensed"';
      x.textAlign = 'right';
      x.fillText('+' + r.tot, CW - 60, y);
      x.textAlign = 'left';
    });
    x.fillStyle = ACC;
    x.font = '800 28px "Barlow Condensed"';
    x.fillText('BADDARTS.CLUB', 490, CH - 46);
  }
  return c;
}
async function shareWeek(n, btn) {
  if (btn) {
    btn.disabled = true;
    btn.dataset.t = btn.textContent;
    btn.textContent = 'Making it…';
  }
  try {
    const c = await drawWeek(n, 'story');
    if (!c) return;
    const blob = await new Promise(r => c.toBlob(r, 'image/png')),
      url = `https://baddarts.club/?w=${n}${wkHash(n)}`;
    const file = blob && new File([blob], `bad-darts-week-${n}.png`, { type: 'image/png' });
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: `Week ${n} at Bad Darts Club ${url}` });
      } catch (e) {}
      return;
    }
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `bad-darts-week-${n}.png`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1500);
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Image saved and link copied. Drop both in the group chat.', 4500);
    } catch (e) {
      toast('Image saved. Drop it in the group chat.', 4000);
    }
  } catch (e) {
    toast('Couldn’t make the image this time. Try again.', 4000);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = btn.dataset.t;
    }
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-share-week]');
  if (b) {
    e.preventDefault();
    shareWeek(+b.dataset.shareWeek, b);
  }
});
function seasonPanels() {
  if (!N) return '';
  const graph = `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline"><div class="kick" id="rck">Total points</div><div class="legend" id="legend"></div></div><div class="race-w"><div id="race"></div><div class="rz-h" role="slider" tabindex="0" aria-label="Graph size: drag the corner to resize" aria-valuemin="1" aria-valuemax="3" aria-valuenow="1" title="Drag to resize, double-click to reset"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M15 6L6 15M15 11l-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></div></div><div class="num" id="readout" style="min-height:22px;margin-top:6px;font-size:13px;color:var(--soft)"></div>`;
  return `${folder('season', [
    ['stats', 'Season stats', handHTML() + statsTable()],
    ['graph', 'Season graph', graph]
  ])}`;
}
/* Results keeps the season records; the graph, stats and power panels live on Home (5 Dec) */
function seasonExtras() {
  if (!N || S.night !== N - 1) return ''; // only under the latest week: on old weeks it was the same block every time (owner, 13 Dec)
  const recs = seasonRecs();
  return `<section style="display:flex;flex-direction:column;gap:20px"><div><h2 class="pg-t wk-t">Season records</h2><div class="kick" style="margin-top:10px">${esc(SEASON)} so far</div></div><div class="plaques">${recs.map((r, i) => plaqueHTML(r, i)).join('')}</div></section>`;
}
window.drawWeek = drawWeek;
window.shareWeek = shareWeek;
