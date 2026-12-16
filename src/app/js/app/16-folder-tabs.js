/* ---------- folder tabs: one section, a tab per panel ---------- */
function folder(id, tabs) {
  const on = FOLD[id] && tabs.some(t => t[0] === FOLD[id]) ? FOLD[id] : tabs[0][0];
  return `<section class="fld" data-fld="${id}"><div class="fld-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" class="fld-t${k === on ? ' on' : ''}" aria-selected="${k === on}" data-fld-t="${k}">${l}</button>`).join('')}</div><div class="fld-body">${tabs.map(([k, , h]) => `<div class="fld-p" data-fld-p="${k}"${k === on ? '' : ' hidden'}>${h}</div>`).join('')}</div></section>`;
}
const FOLD = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-fld-t]');
  if (!t) return;
  const f = t.closest('[data-fld]'),
    k = t.dataset.fldT,
    body = f.querySelector('.fld-body'),
    y = t.getBoundingClientRect().top;
  // switching panels never moves the page (owner, 16 Dec 2026): the box keeps at least the height it had (it may grow
  // downwards), and the tab you tapped stays where it was on screen
  if (body) body.style.minHeight = Math.max(body.offsetHeight, parseFloat(body.style.minHeight) || 0) + 'px';
  FOLD[f.dataset.fld] = k;
  f.querySelectorAll('[data-fld-t]').forEach(b => {
    const o = b.dataset.fldT === k;
    b.classList.toggle('on', o);
    b.setAttribute('aria-selected', o);
  });
  f.querySelectorAll('[data-fld-p]').forEach(p => {
    p.hidden = p.dataset.fldP !== k;
  });
  if (k === 'graph' && document.getElementById('race')) {
    try {
      drawRace();
    } catch (x) {}
  }
  const fix = () => {
    const d = t.getBoundingClientRect().top - y;
    if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' });
  };
  fix();
  requestAnimationFrame(fix);
});

/* drag the corner to resize the Season graph (1x to 3x) */
(() => {
  let st = null,
    raf = 0;
  const setZ = z => {
    S.raceZ = Math.round(Math.max(1, Math.min(3, z)) * 100) / 100;
    const h = document.querySelector('.rz-h');
    if (h) h.setAttribute('aria-valuenow', S.raceZ);
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        drawRace();
      });
  };
  document.addEventListener('pointerdown', e => {
    const h = e.target.closest('.rz-h');
    if (!h) return;
    e.preventDefault();
    const box = document.getElementById('race');
    const sv = box.querySelector('svg[role=img]'),
      vb = sv ? sv.viewBox.baseVal : null;
    st = { y: e.clientY, z: S.raceZ || 1, px: sv && vb && vb.width ? (200 * sv.getBoundingClientRect().width) / vb.width : 200 };
    h.setPointerCapture(e.pointerId);
    document.body.classList.add('rz-drag');
  });
  document.addEventListener('pointermove', e => {
    if (!st) return;
    setZ(st.z + (e.clientY - st.y) / st.px);
  });
  const end = () => {
    if (!st) return;
    st = null;
    document.body.classList.remove('rz-drag');
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
  document.addEventListener('dblclick', e => {
    if (e.target.closest('.rz-h')) setZ(1);
  });
  document.addEventListener('keydown', e => {
    if (!e.target.closest || !e.target.closest('.rz-h')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setZ((S.raceZ || 1) + 0.25);
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setZ((S.raceZ || 1) - 0.25);
    }
  });
})();

/* season records: always 10 plaques (owner, 5 Dec) */
function seasonRecs() {
  const recs = seasonRecs0().slice(0, 10),
    have = new Set(recs.map(r => r[0]));
  const all = [];
  L.nights.forEach(n => n.r.forEach(r => all.push(Object.assign({ n: n.n }, r))));
  const cnt = f => {
    const c = {};
    all.forEach(r => {
      if (f(r)) c[r.p] = (c[r.p] || 0) + 1;
    });
    const mx = Math.max(0, ...Object.values(c));
    return { mx, who: Object.keys(c).filter(p => c[p] === mx) };
  };
  const hn = all.slice().sort((a, b) => b.tot - a.tot || a.n - b.n)[0],
    tops = hn ? all.filter(r => r.tot === hn.tot) : [];
  const sec = cnt(r => r.f === 2),
    thr = cnt(r => r.f === 3),
    ones = cnt(r => r.f > 3);
  const turn = L.nights.map(n => ({ n: n.n, c: n.r.length })).sort((a, b) => b.c - a.c || a.n - b.n)[0];
  const pool = [
    hn && [
      'Best single week',
      ptsW(hn.tot),
      tops.length === 1 ? `${hn.p} · Week ${hn.n}` : `${[...new Set(tops.map(r => r.p))].joinAnd()} · ${tops.length} times`
    ],
    sec.mx && ['Always the bridesmaid', sec.mx, `${sec.who.joinAnd()} · 2nd place finishes`],
    thr.mx && ['Bronze collector', thr.mx, `${thr.who.joinAnd()} · 3rd place finishes`],
    turn && ['Biggest turnout', turn.c, `Week ${turn.n} · players at the oche`],
    ones.mx && ['Just happy to be here', ones.mx, `${ones.who.joinAnd()} · weeks off the podium`]
  ].filter(Boolean);
  for (const r of pool) {
    if (recs.length >= 10) break;
    if (!have.has(r[0])) {
      recs.push(r);
      have.add(r[0]);
    }
  }
  const F = ['Best points per week', 'Most weeks won'];
  return recs
    .filter(r => F.includes(r[0]))
    .sort((a, b) => F.indexOf(a[0]) - F.indexOf(b[0]))
    .concat(recs.filter(r => !F.includes(r[0])));
}
