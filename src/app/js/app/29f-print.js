/* ---------- Print cards (owner, 13 Dec 2026) ----------
   Anyone can print one card (player page) or the whole Deck as a PDF: real trading-card size (63 × 88 mm), on A3
   landscape, 6 × 3 = 18 a sheet. Each card is photographed with modern-screenshot exactly as it looks on the site
   (style, finish, stickers), with square corners, then given bleed by stretching its edges: 3 mm round the outside of
   the sheet, 2 mm each side of the 4 mm gaps between cards. Crop marks sit in the sheet margins at every cut line.
   Backs: a back sheet follows each front sheet with its columns swapped left to right, so printed double-sided with
   "Flip on short edge" every back lands behind its own front. A test sheet (numbers 1–18 both sides) checks the printer.
   The PDF is written here by hand (JPEG pictures + lines + Helvetica), no library. */
const PRT = { mm: 72 / 25.4, W: 420, H: 297, cols: 6, rows: 3, cw: 63, ch: 88, gap: 4, bleed: 3, px: 12 }; // px per mm ≈ 305 dpi
PRT.x0 = (PRT.W - (PRT.cols * PRT.cw + (PRT.cols - 1) * PRT.gap)) / 2;
PRT.y0 = (PRT.H - (PRT.rows * PRT.ch + (PRT.rows - 1) * PRT.gap)) / 2;

/* where a card's trim sits on the sheet, in mm from the top left; backs swap the columns */
function prtCell(i, back) {
  const r = Math.floor(i / PRT.cols),
    c = i % PRT.cols,
    cc = back ? PRT.cols - 1 - c : c;
  return { x: PRT.x0 + cc * (PRT.cw + PRT.gap), y: PRT.y0 + r * (PRT.ch + PRT.gap), r, c: cc };
}

/* photograph one face of a player's card; returns a canvas of the trimmed card (no bleed yet) */
async function prtShoot(p, back, ms, fc) {
  const host = document.createElement('div');
  host.className = 'prt-snap' + (back ? ' prt-bk' : '');
  host.innerHTML = cardHTML(cardOf(p), 372);
  document.body.appendChild(host);
  try {
    const card = host.querySelector('.pcard') || host.firstElementChild,
      node = card.querySelector('.pc-card') || card; // the full card (the button around it is a few pixels shorter)
    if (back) card.setAttribute('data-flip', '1');
    // the photo tool keeps inline corner rounding even when CSS overrides it: square the faces inline too
    card.querySelectorAll('.pc-face').forEach(f => (f.style.borderRadius = '0'));
    const imgs = [...host.querySelectorAll('img')];
    imgs.forEach(im => (im.loading = 'eager'));
    await new Promise(r => setTimeout(r, 80));
    await Promise.all(imgs.map(im => (im.complete ? 0 : new Promise(r => ((im.onload = r), (im.onerror = r), setTimeout(r, 4000))))));
    return await ms.domToCanvas(node, {
      scale: 2,
      backgroundColor: null,
      timeout: 20000,
      font: fc ? { cssText: fc, preferredFormat: 'woff2' } : undefined
    });
  } finally {
    host.remove();
  }
}

/* trimmed card → card with bleed on every side, by stretching its outermost pixels outwards. Any see-through corner is
   first filled with the frame's own colour (sampled from the middle of its left edge), so square cuts have no gaps. */
function prtBleed(src) {
  const k = PRT.px,
    b = PRT.bleed * k,
    w = PRT.cw * k,
    h = PRT.ch * k,
    t = document.createElement('canvas');
  t.width = w;
  t.height = h;
  const tx = t.getContext('2d', { willReadFrequently: true });
  tx.drawImage(src, 0, 0, w, h);
  const px = tx.getImageData(Math.round(w * 0.015), Math.round(h / 2), 1, 1).data;
  tx.globalCompositeOperation = 'destination-over';
  tx.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`;
  tx.fillRect(0, 0, w, h);
  const c = document.createElement('canvas');
  c.width = w + 2 * b;
  c.height = h + 2 * b;
  const x = c.getContext('2d'),
    e = 2; // edge pixels to stretch
  x.drawImage(t, b, b);
  x.drawImage(t, 0, 0, e, h, 0, b, b, h); // left
  x.drawImage(t, w - e, 0, e, h, b + w, b, b, h); // right
  x.drawImage(t, 0, 0, w, e, b, 0, w, b); // top
  x.drawImage(t, 0, h - e, w, e, b, b + h, w, b); // bottom
  x.drawImage(t, 0, 0, e, e, 0, 0, b, b);
  x.drawImage(t, w - e, 0, e, e, b + w, 0, b, b);
  x.drawImage(t, 0, h - e, e, e, 0, b + h, b, b);
  x.drawImage(t, w - e, h - e, e, e, b + w, b + h, b, b);
  return c;
}
const prtJpeg = c => new Promise(r => c.toBlob(b => b.arrayBuffer().then(a => r({ d: new Uint8Array(a), w: c.width, h: c.height })), 'image/jpeg', 0.92));

/* a tiny PDF writer: pages of JPEG images (each clipped to its cell), thin lines and Helvetica text */
function prtPDF(pages) {
  const enc = new TextEncoder(),
    parts = [],
    offs = [];
  let len = 0,
    n = 0;
  const put = s => {
    const u = typeof s === 'string' ? enc.encode(s) : s;
    parts.push(u);
    len += u.length;
  };
  const obj = (body, stream) => {
    offs[++n] = len;
    put(`${n} 0 obj\n`);
    if (stream) {
      put(`${body.replace('%LEN%', stream.length)}\nstream\n`);
      put(stream);
      put('\nendstream');
    } else put(body);
    put('\nendobj\n');
    return n;
  };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const font = obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pageIds = [],
    pagesId = n + 1 + pages.reduce((a, pg) => a + pg.imgs.length + 2, 0);
  const PW = (PRT.W * PRT.mm).toFixed(2),
    PH = (PRT.H * PRT.mm).toFixed(2);
  pages.forEach(pg => {
    const names = pg.imgs.map(im => {
      const id = obj(
        `<< /Type /XObject /Subtype /Image /Width ${im.j.w} /Height ${im.j.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length %LEN% >>`,
        im.j.d
      );
      return { id, im };
    });
    const m = PRT.mm,
      Y = v => (PRT.H - v) * m; // mm from top → points from bottom
    let s = '';
    names.forEach(({ id, im }) => {
      const cl = im.clip,
        dr = im.draw;
      s += `q ${(cl.x * m).toFixed(2)} ${Y(cl.y + cl.h).toFixed(2)} ${(cl.w * m).toFixed(2)} ${(cl.h * m).toFixed(2)} re W n `;
      s += `${(dr.w * m).toFixed(3)} 0 0 ${(dr.h * m).toFixed(3)} ${(dr.x * m).toFixed(3)} ${Y(dr.y + dr.h).toFixed(3)} cm /I${id} Do Q\n`;
    });
    (pg.lines || []).forEach(l => {
      s += `q ${l.g == null ? 0 : l.g} G ${l.w || 0.3} w ${(l.x1 * m).toFixed(2)} ${Y(l.y1).toFixed(2)} m ${(l.x2 * m).toFixed(2)} ${Y(l.y2).toFixed(2)} l S Q\n`;
    });
    (pg.text || []).forEach(t => {
      const safe = t.s.replace(/[\\()]/g, c => '\\' + c).replace(/[^\x20-\x7e]/g, '-');
      const x = t.center ? t.x * m - safe.length * t.size * 0.29 : t.x * m;
      s += `BT /F1 ${t.size} Tf ${t.g == null ? 0 : t.g} g ${x.toFixed(2)} ${Y(t.y).toFixed(2)} Td (${safe}) Tj ET\n`;
    });
    const cont = obj('<< /Length %LEN% >>', enc.encode(s));
    const xo = names.map(({ id }) => `/I${id} ${id} 0 R`).join(' ');
    pageIds.push(
      obj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${font} 0 R >> /XObject << ${xo} >> >> /Contents ${cont} 0 R >>`
      )
    );
  });
  obj(`<< /Type /Pages /Kids [${pageIds.map(i => i + ' 0 R').join(' ')}] /Count ${pageIds.length} >>`);
  const cat = obj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  const xref = len;
  put(`xref\n0 ${n + 1}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
  put(`trailer\n<< /Size ${n + 1} /Root ${cat} 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* crop marks: short lines in the sheet margins at every cut line, kept clear of the bleed */
function prtMarks() {
  const L = [],
    top = PRT.y0 - PRT.bleed,
    bot = PRT.y0 + PRT.rows * PRT.ch + (PRT.rows - 1) * PRT.gap + PRT.bleed,
    lft = PRT.x0 - PRT.bleed,
    rgt = PRT.x0 + PRT.cols * PRT.cw + (PRT.cols - 1) * PRT.gap + PRT.bleed;
  for (let c = 0; c < PRT.cols; c++)
    [0, PRT.cw].forEach(d => {
      const x = PRT.x0 + c * (PRT.cw + PRT.gap) + d;
      L.push({ x1: x, y1: top - 1, x2: x, y2: Math.max(1, top - 6) }, { x1: x, y1: bot + 1, x2: x, y2: Math.min(PRT.H - 1, bot + 6) });
    });
  for (let r = 0; r < PRT.rows; r++)
    [0, PRT.ch].forEach(d => {
      const y = PRT.y0 + r * (PRT.ch + PRT.gap) + d;
      L.push({ x1: lft - 1, y1: y, x2: Math.max(1, lft - 6), y2: y }, { x1: rgt + 1, y1: y, x2: Math.min(PRT.W - 1, rgt + 6), y2: y });
    });
  return L;
}
/* the sheet's label, in the top margin between the crop marks (kept clear of the printer's unprintable edge) */
const prtLabel = what => {
  const step = PRT.cw + PRT.gap,
    y = PRT.y0 - PRT.bleed - 3;
  return [`BAD DARTS CLUB - ${what}`, 'A3 landscape, 100% (Actual size)', 'Double-sided: flip on short edge'].map((s, i) => ({
    s,
    size: 6,
    x: PRT.x0 + i * step + 3,
    y,
    g: 0.35
  }));
};

/* the cards as sheets: front sheet, then its back sheet (columns swapped), for every 18 cards */
async function prtCards(ps, backs, say) {
  const ms = await msLoad();
  await document.fonts.ready;
  const fc = await fontCss(),
    per = PRT.cols * PRT.rows,
    out = [],
    total = ps.length * (backs ? 2 : 1);
  let done = 0;
  for (let s = 0; s < ps.length; s += per) {
    const chunk = ps.slice(s, s + per),
      sheet = s / per + 1,
      sheets = Math.ceil(ps.length / per);
    for (const back of backs ? [false, true] : [false]) {
      const imgs = [];
      for (let i = 0; i < chunk.length; i++) {
        say(`Photographing ${back ? 'the back of' : ''} ${chunk[i]}'s card (${++done} of ${total})…`);
        const j = await prtJpeg(prtBleed(await prtShoot(chunk[i], back, ms, fc))),
          cell = prtCell(i, back),
          B = PRT.bleed,
          g = PRT.gap / 2;
        // clip: the full 3 mm bleed on the outside of the sheet, half the gap (2 mm) between cards
        const cl = {
          x: cell.x - (cell.c === 0 ? B : g),
          y: cell.y - (cell.r === 0 ? B : g),
          w: 0,
          h: 0
        };
        cl.w = cell.x + PRT.cw + (cell.c === PRT.cols - 1 ? B : g) - cl.x;
        cl.h = cell.y + PRT.ch + (cell.r === PRT.rows - 1 ? B : g) - cl.y;
        imgs.push({ j, clip: cl, draw: { x: cell.x - B, y: cell.y - B, w: PRT.cw + 2 * B, h: PRT.ch + 2 * B } });
      }
      out.push({
        imgs,
        lines: prtMarks(),
        text: prtLabel(`${back ? 'BACKS' : 'FRONTS'} ${sheet}/${sheets}`)
      });
    }
  }
  return prtPDF(out);
}

/* the test sheet: numbered outlines front and back, to check the printer lines them up */
function prtTest() {
  const page = back => {
    const lines = prtMarks(),
      text = [];
    for (let i = 0; i < PRT.cols * PRT.rows; i++) {
      const c = prtCell(i, back),
        g = 0.6;
      lines.push(
        { x1: c.x, y1: c.y, x2: c.x + PRT.cw, y2: c.y, g, w: 0.6 },
        { x1: c.x + PRT.cw, y1: c.y, x2: c.x + PRT.cw, y2: c.y + PRT.ch, g, w: 0.6 },
        { x1: c.x + PRT.cw, y1: c.y + PRT.ch, x2: c.x, y2: c.y + PRT.ch, g, w: 0.6 },
        { x1: c.x, y1: c.y + PRT.ch, x2: c.x, y2: c.y, g, w: 0.6 }
      );
      text.push({ s: String(i + 1), size: 64, x: c.x + PRT.cw / 2, y: c.y + PRT.ch / 2 + 8, center: true });
      text.push({ s: back ? 'BACK' : 'FRONT', size: 10, x: c.x + PRT.cw / 2, y: c.y + PRT.ch / 2 + 20, center: true, g: 0.4 });
    }
    text.push(...prtLabel(`TEST ${back ? 'BACK' : 'FRONT'}`));
    return { imgs: [], lines, text };
  };
  return prtPDF([page(false), page(true)]);
}

/* the print pop-up */
function prtOpen(one) {
  document.getElementById('prt')?.remove();
  const deckPs = standings.map(s => s.name).filter(p => ST[p]),
    o = document.createElement('div');
  o.id = 'prt';
  o.className = 'prt';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-label', 'Print cards');
  const opt = (v, t, on) => `<label><input type="radio" name="prt-w" value="${v}"${on ? ' checked' : ''}><span>${t}</span></label>`;
  o.innerHTML = `<div class="prt-b"><button type="button" class="prt-x" aria-label="Close">×</button><h2>Print cards</h2>
<p class="prt-sub">A PDF at real trading-card size (63 × 88 mm), 18 to an A3 sheet, with crop marks and bleed.</p>
<div class="prt-o">${opt('deck', `The whole Deck (${deckPs.length} cards)`, !one)}<label class="prt-one"><input type="radio" name="prt-w" value="one"${one ? ' checked' : ''}><span>One card</span><select id="prt-p" aria-label="Which player's card">${deckPs
    .map(p => `<option${p === one ? ' selected' : ''}>${esc(p)}</option>`)
    .join('')}</select></label></div>
<label class="prt-chk"><input type="checkbox" id="prt-bk" checked><span>Include the backs</span></label>
<ol class="prt-how"><li>Print the <b>test sheet</b> first, on plain paper.</li><li>Choose <b>A3</b>, <b>landscape</b>, <b>Actual size / 100%</b> (not "Fit to page").</li><li>Double-sided: <b>Flip on short edge</b>. Each number should sit behind the same number.</li><li>Then print the cards the same way, and cut along the crop marks.</li></ol>
<div class="prt-a"><button type="button" class="btn" data-prt="test">Test sheet</button><button type="button" class="btn me-go" data-prt="go">Make PDF</button></div>
<p class="prt-msg" aria-live="polite"></p></div>`;
  document.body.appendChild(o);
  // picking a player switches to One card
  o.querySelector('#prt-p').addEventListener('change', () => (o.querySelector('input[value="one"]').checked = true));
  const msg = o.querySelector('.prt-msg'),
    close = () => {
      o.remove();
      document.removeEventListener('keydown', key);
    },
    key = e => e.key === 'Escape' && close();
  document.addEventListener('keydown', key);
  o.addEventListener('click', e => {
    if (e.target === o || e.target.closest('.prt-x')) close();
  });
  const save = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  o.querySelectorAll('[data-prt]').forEach(
    b =>
      (b.onclick = async () => {
        if (b.dataset.prt === 'test') {
          save(prtTest(), 'bad-darts-test-sheet.pdf');
          msg.textContent = 'Test sheet saved. Print it double-sided and hold it up to the light.';
          return;
        }
        const w = (o.querySelector('input[name="prt-w"]:checked') || {}).value,
          pick = o.querySelector('#prt-p').value,
          ps = w === 'one' ? [pick] : deckPs;
        o.querySelectorAll('[data-prt]').forEach(x => (x.disabled = true));
        try {
          const pdf = await prtCards(ps, o.querySelector('#prt-bk').checked, t => (msg.textContent = t));
          save(pdf, w === 'one' ? `bad-darts-${pick.toLowerCase()}-card.pdf` : 'bad-darts-deck.pdf');
          msg.textContent = 'PDF saved. Print it at 100% on A3, flip on short edge.';
        } catch (e) {
          console.warn('Print failed', e);
          msg.textContent = 'Couldn’t make the PDF this time. Try again.';
        }
        o.querySelectorAll('[data-prt]').forEach(x => (x.disabled = false));
      })
  );
  o.querySelector('.prt-x').focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-print]');
  if (b) prtOpen(b.dataset.print || null);
});
const PRT_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
window.__prtShoot = (p, back) => msLoad().then(ms => fontCss().then(fc => prtShoot(p, back, ms, fc))); // test page: photograph one card face
