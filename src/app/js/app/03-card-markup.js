/* ---------- card markup ---------- */
const FOIL = {
  1: ['#8a6a1f', '#f7e08a', '#b8892c', '#fff6c8'],
  2: ['#6d737c', '#e9edf2', '#9aa1ab', '#ffffff'],
  3: ['#6b3d1e', '#e0a06a', '#94582d', '#ffd9b5'],
  0: ['#cfc8b8', '#ece7db', '#d8d2c4', '#f4f0e6']
};
const INK = { 1: '#D9B64E', 2: '#C3C8CF', 3: '#B87A4B', 0: '#E6DFCF' };
const grad = (c, lx) =>
  `linear-gradient(${115 + (lx - 50)}deg, ${c[0]}, ${c[1]} ${lx - 20}%, ${c[2]} ${lx}%, ${c[3]} ${lx + 10}%, ${c[0]})`;
const FLAME = n =>
  `<svg class="flame" width="36" height="42" viewBox="0 0 24 28" role="img" aria-label="Hot streak ${n}"><path class="fo" d="M12 1C13 6 20 9 20 18a8 8 0 0 1-16 0c0-4 2.5-6.5 4.5-8.5.3 2.8 1.6 4.4 3.3 5C10.6 10 10.5 5 12 1z" fill="#F2541B"/><path class="fi" d="M12 9.5c.6 2.4 4.8 4.4 4.8 9a4.8 4.8 0 0 1-9.6 0c0-2.4 1.3-3.8 2.5-4.9.2 1.4.9 2.3 1.8 2.6C11.3 14.2 11.3 11.8 12 9.5z" fill="#FFC145"/><text x="12" y="22" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="7.5" fill="#2A0E00">${esc(n)}</text></svg>`;
const SPOON = `<svg width="30" height="78" viewBox="0 0 30 78" role="img" aria-label="Wooden spoon" style="display:block"><defs><linearGradient id="wsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C08A55"/><stop offset=".55" stop-color="#8C5A30"/><stop offset="1" stop-color="#5E3A1C"/></linearGradient></defs><path d="M15 1c7.5 0 13 6.8 13 15.5 0 7.6-4.4 13-9.6 14.6-1.3.4-1.7 1.4-1.6 2.7l1.6 39.2c.1 2.6-1.5 4.5-3.4 4.5s-3.5-1.9-3.4-4.5l1.6-39.2c.1-1.3-.3-2.3-1.6-2.7C6.4 29.5 2 24.1 2 16.5 2 7.8 7.5 1 15 1z" fill="url(#wsg) #8C5A30"/><ellipse cx="11.5" cy="12" rx="4.5" ry="6.5" fill="#E2B888" opacity=".45"/></svg>`;
const BULL = `<svg width="13" height="13" viewBox="0 0 20 20" aria-hidden="true" style="margin-right:5px"><circle cx="10" cy="10" r="9.5" fill="#111"/><circle cx="10" cy="10" r="6.3" fill="#1E9E55"/><circle cx="10" cy="10" r="3.2" fill="#E3342F"/><circle cx="10" cy="10" r="9.5" fill="none" stroke="#F4F1E8"/></svg>`;
const ROSETTE = (() => {
  let d = '';
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2,
      r = i % 2 ? 16.2 : 19.4;
    d += (i ? 'L' : 'M') + (20 + Math.cos(a) * r).toFixed(2) + ' ' + (20 + Math.sin(a) * r).toFixed(2);
  }
  return d + 'Z';
})();
const LF = {
  1: ['#8a6a1f', '#fff6c8', '#f7e08a', '#b8892c', '#fff6c8', '#8a6a1f'],
  2: ['#6d737c', '#ffffff', '#e9edf2', '#9aa1ab', '#ffffff', '#6d737c'],
  3: ['#6b3d1e', '#ffd9b5', '#e0a06a', '#94582d', '#ffd9b5', '#6b3d1e'],
  0: ['#7a808a', '#ffffff', '#d7dce3', '#9aa1ab', '#ffffff', '#7a808a']
};
const DARK = { 1: '#2B1F05', 2: '#22262E', 3: '#2E1A0C' };
const CORN = ['pc-br', 'pc-bl', 'pc-tr', 'pc-tl'];
const PRI = { champ: -1, clutch: 0.5, flame: 0, shard: 1, bull: 2, ton: 3, n180: 4, flair: 5, spoon: 6, paper: 7, holo: 8 };
const SLOTS = [
  ['left', 4],
  ['right', 6],
  ['left', 36],
  ['right', 44],
  ['left', 76],
  ['right', 84],
  ['left', 114],
  ['right', 122],
  ['left', 152],
  ['right', 160]
];
const fx = st =>
  st.kind === 'holo' ? 'holo' : st.kind === 'shard' ? 'shard' : st.label === 'FLAIR' ? 'glitter' : st.label === '180' ? 'n180' : '';
function stickerHTML(st, i, k, name) {
  const [side, top] = SLOTS[i % SLOTS.length],
    pc = CORN[(hsh(name + st.label) + i) % 4];
  const rot =
    (st.kind === 'spoon' ? (side === 'left' ? -28 : 28) : 0) +
    (side === 'left' ? -1 : 1) * (4 + (hsh(name + st.label) % 7)) * (i % 4 < 2 ? 1 : -0.6);
  const pos = `position:absolute;top:${top * k}px;${side}:${(i < 2 ? 4 : 2) * k}px;transform-origin:top ${side};transform:scale(${k}) rotate(${rot}deg);z-index:${20 - i}`;
  if (st.kind === 'flame') return `<span class="stk" style="${pos}">${FLAME(st.label)}</span>`;
  if (st.kind === 'spoon') return `<span class="stk" style="${pos}">${SPOON}</span>`;
  return `<span class="stk ${pc} k-${st.kind}" style="${pos}"><span class="face ${fx(st)}">${st.kind === 'bull' ? BULL : st.kind === 'clutch' ? BOLT : ''}${st.kind === 'ton' || st.kind === 'holo' ? esc(st.label).replace(' ', '<br>') : esc(st.label)}</span><span class="fold"></span></span>`;
}
function chipHTML(x, name) {
  const pc = CORN[hsh(name + x.label) % 4],
    r = (hsh(x.label + name) % 9) - 4;
  const st = { kind: x.kind, label: x.label };
  const cnt = x.n > 1 && x.kind !== 'flame' && x.kind !== 'title' ? `<b class="cnt">×${x.n}</b>` : '';
  let inner;
  if (x.kind === 'flame')
    inner = FLAME(String(x.n)).replace('width="36" height="42"', 'width="36" height="42" style="width:2.3em;height:2.7em;display:block"');
  else if (x.kind === 'spoon')
    inner = `<span style="display:block;transform:rotate(-62deg);margin:-.9em .4em -.9em .9em">${SPOON.replace('width="30" height="78"', 'width="30" height="78" style="width:1.15em;height:3em;display:block"')}</span>`;
  else
    inner = `<span class="face ${x.kind === 'title' ? '' : fx(st)}">${x.kind === 'bull' ? BULL : x.kind === 'clutch' ? BOLT : ''}${x.kind === 'ton' || x.kind === 'holo' ? esc(x.label).replace(' ', '<br>') : esc(x.label)}</span><span class="fold"></span>`;
  return `<span class="stk mini ${pc} k-${x.kind}" style="margin:.1em .05em;transform:rotate(${r}deg)">${inner}${cnt}</span>`;
}
function plaqueHTML(r, i) {
  const who = Object.keys(CUT)
    .filter(p => new RegExp(`\\b${p}\\b`).test(r[2]))
    .sort((x, y) => r[2].indexOf(x) - r[2].indexOf(y))
    .slice(0, 2);
  const feat = /^(Best points per week|Most weeks won)$/.test(r[0]);
  const pics = !feat
    ? ''
    : who
        .map(
          (p, j) =>
            `<img class="pq-cut${who.length > 1 ? ' two' : ''}" src="${IMG_BASE}players/${CUT[p]}-cut-hd.webp" onerror="this.onerror=null;this.src=this.src.replace('-cut-hd','-cut')" alt="" style="${who.length > 1 ? `right:${j ? 26 : -2}%;z-index:${2 - j}` : ''}">`
        )
        .join('');
  const board =
    !feat || who.length
      ? ''
      : `<svg class="pq-board" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#1b1d22" stroke="var(--acc)" stroke-width="3"/><circle cx="50" cy="50" r="30" fill="none" stroke="var(--acc)" stroke-opacity=".5" stroke-width="2"/><circle cx="50" cy="50" r="14" fill="none" stroke="var(--acc)" stroke-opacity=".5" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="var(--acc)"/></svg>`;
  return `<div class="pq rise${feat ? ' pq-f' : ' pq-sm'}" style="animation-delay:${300 + i * 70}ms"><div class="pq-clip">${pics}${board}</div><div class="pq-in"><div class="pq-l">${esc(r[0])}</div><b class="pq-n num" data-count="${r[1]}">${r[1]}</b><div class="pq-s">${esc(r[2])}</div></div><i class="pq-screw" style="left:10px"></i><i class="pq-screw" style="right:10px"></i></div>`;
}

let WEAR_N = 0;
function wearRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function wearPlan(name, q) {
  const R = wearRng(hsh(name + '|wear') * 7 + q * 131),
    rr = (a, b) => a + R() * (b - a),
    pick = a => a[Math.floor(R() * a.length)];
  const corners = ['tl', 'tr', 'br'],
    used = [];
  const fold = q === 2 ? pick(['tr', 'tl', 'br']) : null;
  if (fold) used.push(fold);
  const tear = q === 3 ? pick(corners) : null;
  if (tear) used.push(tear);
  const tape = q === 3 ? pick(['tl', 'tr', 'bl', 'br'].filter(c => c !== tear)) : null;
  const free = ['tl', 'tr', 'bl', 'br'].filter(c => !used.includes(c));
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [free[i], free[j]] = [free[j], free[i]];
  }
  const n = Math.min(free.length, q === 1 ? 1 + (R() < 0.4 ? 1 : 0) : q === 2 ? 1 + (R() < 0.6 ? 1 : 0) : 2 + (R() < 0.5 ? 1 : 0));
  const creases = free.slice(0, n).map(s => {
    const L = rr(8, q === 3 ? 24 : 18),
      M = L * rr(0.7, 1.3),
      x = s[1] === 'l' ? 0 : 100,
      y = s[0] === 't' ? 0 : 140,
      sx = x ? -1 : 1,
      sy = y ? -1 : 1;
    return [x, y + sy * M, x + sx * L, y];
  });
  if (q >= 2 && R() < 0.55) {
    const x = R() < 0.5 ? rr(2.5, 4.5) : rr(95.5, 97.5);
    creases.push([x, 0, x + rr(-1, 1), 140]);
  }
  return { R, rr, fold, tear, tape, creases, fs: rr(12, 18), ts: [rr(34, 50), rr(26, 40)], ta: rr(24, 40) };
}
const wearMap = (c, x, y) => [c[1] === 'l' ? x : 100 - x, c[0] === 't' ? y : 140 - y];
function wearTearPts(pl) {
  const [W, H] = pl.ts,
    pts = [],
    N = 36,
    ph = pl.rr(0, 6);
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      x0 = 0,
      y0 = H,
      x1 = W,
      y1 = 0,
      cx = W * 0.26,
      cy = H * 0.26;
    let x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
      y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    if (i && i < N) {
      const n = Math.sin(t * 9.5 + ph) * 1.2 + Math.sin(t * 23 + ph * 2) * 0.45 + Math.sin(t * 51 + ph) * 0.18,
        dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx),
        dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy),
        L = Math.hypot(dx, dy) || 1;
      x += (-dy / L) * n;
      y += (dx / L) * n;
    }
    pts.push([Math.max(0, x), Math.max(0, y)]);
  }
  return pts.map(([x, y]) => wearMap(pl.tear, x, y));
}
function wearClip(name, q, back) {
  const pl = wearPlan(name, q),
    P = a => a.map(([x, y]) => `${(back ? 100 - x : +x).toFixed(2)}% ${(y / 1.4).toFixed(2)}%`).join(','),
    c = pl.fold || pl.tear;
  if (!c) return '';
  const cut = pl.fold ? [wearMap(c, 0, pl.fs), wearMap(c, pl.fs, 0)] : wearTearPts(pl);
  const order = {
    tl: [
      [100, 0],
      [100, 140],
      [0, 140]
    ],
    tr: [
      [100, 140],
      [0, 140],
      [0, 0]
    ],
    br: [
      [0, 140],
      [0, 0],
      [100, 0]
    ]
  }[c];
  const first = cut[0],
    last = cut[cut.length - 1];
  const ring = {
    tl: () => (first[0] === 0 ? cut : cut.slice().reverse()),
    tr: () => (first[1] === 0 ? cut : cut.slice().reverse()),
    br: () => (first[0] === 100 ? cut : cut.slice().reverse())
  }[c]();
  return `polygon(${P(ring)},${P(order)})`;
}
function wearHTML(name, q, back) {
  const pl = wearPlan(name, q),
    id = 'w' + ++WEAR_N,
    mx = v => (back ? 100 - v : v);
  const jag = (a, b, c2, d, amp, steps, sd) => {
    const dx = c2 - a,
      dy = d - b,
      L = Math.hypot(dx, dy) || 1,
      nx = -dy / L,
      ny = dx / L;
    let o = `M${mx(a).toFixed(2)} ${b.toFixed(2)}`;
    for (let i = 1; i < steps; i++) {
      const t = i / steps,
        w = Math.sin(i * 2.7 + sd) * amp + Math.sin(i * 7.1 + sd) * amp * 0.4;
      o += ` L${mx(a + dx * t + nx * w).toFixed(2)} ${(b + dy * t + ny * w).toFixed(2)}`;
    }
    return o + ` L${mx(c2).toFixed(2)} ${d.toFixed(2)}`;
  };
  let lines = '',
    cracks = '';
  pl.creases.forEach(([a, b, c2, d], i) => {
    const f = q === 2 ? 0.75 : 1,
      sd = (hsh(name) % 13) + i * 3.3,
      L = Math.hypot(c2 - a, d - b),
      p = jag(a, b, c2, d, 0.9, Math.max(6, Math.round(L / 2.4)), sd);
    lines += `<path d="${p}" stroke="rgba(255,255,255,${(0.6 * f).toFixed(2)})" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none"/><path d="${p}" transform="translate(.5 .5)" stroke="rgba(0,0,0,${(0.42 * f).toFixed(2)})" stroke-width="1.3" vector-effect="non-scaling-stroke" fill="none"/>`;
    if (q >= 2) {
      const k = jag(a, b, c2, d, 0.35, Math.max(8, Math.round(L / 1.6)), sd + 1);
      cracks += `<path d="${k}" stroke="rgba(250,246,236,${(0.95 * f).toFixed(2)})" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none" stroke-dasharray="6 1.5 3 1"/>`;
      if (L > 14) {
        const mxp = (a + c2) / 2,
          myp = (b + d) / 2;
        cracks += `<path d="${jag(mxp, myp, mxp + (c2 - a) * 0.2 + 3 * Math.sign(50 - a || 1), myp - (d - b) * 0.12 + 2, 0.3, 6, sd + 3)}" stroke="rgba(250,246,236,${(0.8 * f).toFixed(2)})" stroke-width="1.1" vector-effect="non-scaling-stroke" fill="none"/>`;
      }
    }
  });
  let g = `<defs><filter id="${id}b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".22"/></filter><filter id="${id}k" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".12"/></filter></defs><g filter="url(#${id}b)">${lines}</g><g filter="url(#${id}k)">${cracks}</g>`;
  if (pl.fold && !back) {
    const s = pl.fs,
      r = Math.min(7, s * 0.45),
      m = (x, y) =>
        wearMap(pl.fold, x, y)
          .map(v => v.toFixed(2))
          .join(' ');
    const flap = `M${m(s, 0)} L${m(0, s)} L${m(s - r, s)} Q${m(s, s)} ${m(s, s - r)} Z`;
    g += `<path d="${flap}" fill="rgba(0,0,0,.28)" transform="translate(${pl.fold[1] === 'l' ? 0.8 : -0.8} .9)"/><path d="${flap}" fill="#DCD4C0"/><path d="M${m(s, 0)} L${m(0, s)}" stroke="rgba(255,255,255,.7)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  }
  if (pl.tear) {
    const pts = wearTearPts(pl),
      d = 'M' + pts.map(p => [mx(p[0]), p[1]].map(v => v.toFixed(2)).join(' ')).join(' L');
    g =
      `<defs><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="5" numOctaves="2" seed="${hsh(name) % 97}"/><feDisplacementMap in="SourceGraphic" scale="0.9"/></filter></defs>` +
      g +
      `<path d="${d}" stroke="#F6F1E4" stroke-width="4.2" fill="none" filter="url(#${id}f)" stroke-linejoin="round"/>`;
  }
  let tape = '';
  if (pl.tape && !back) {
    const t = pl.tape,
      a = pl.ta * (t === 'tl' || t === 'br' ? -1 : 1);
    tape = `<div class="tape" style="${t[1] === 'l' ? 'left' : 'right'}:-9%;${t[0] === 't' ? 'top:7%' : 'bottom:7%'};transform:rotate(${a.toFixed(1)}deg)"></div>`;
  }
  return `<div class="wear"><svg class="cr" viewBox="0 0 100 140" preserveAspectRatio="none">${g}</svg>${tape}</div>`;
}
const TOUCH = matchMedia('(hover: none)').matches;
Object.defineProperty(Array.prototype, 'joinAnd', {
  value() {
    return this.length < 3 ? this.join(' & ') : this.slice(0, -1).join(', ') + ' & ' + this[this.length - 1];
  }
});
const ordn = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : n % 10 === 1 ? 'st' : n % 10 === 2 ? 'nd' : n % 10 === 3 ? 'rd' : 'th');
