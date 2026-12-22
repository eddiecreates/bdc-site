/* ---------- card customisation: backgrounds, finishes, glows (unlocked from results, chosen by the player) ---------- */
const CZ_DEF = {
  bg: [
    ['holo', 'Superfractor', 'Win a season title'],
    ['board', '180!', 'Win the Maximum trophy'],
    ['flames', 'Flames', 'Win the Hat-trick trophy'],
    ['chalk', 'Chrome', 'Win the Jack of all trades trophy'],
    ['diamond', 'Prizm', 'Win the Ton-up finish trophy'],
    ['glitter', 'Shimmer', 'Win the Clean sweep trophy'],
    ['arena', 'Arena', 'Win the Main event trophy'],
    ['disco', 'Atomic', 'Win the Showman trophy'],
    ['phoenix', 'Phoenix', 'Win the Comeback kid trophy'],
    ['frozen', 'Cracked ice', 'Win the Ice cold trophy'],
    ['hypno', 'Hypnotic bull', 'Win the Bullseye trophy'],
    ['storm', 'Lightning storm', 'Win the Ton-forty trophy'],
    ['neon', 'Refractor', 'Win the Side hustle trophy'],
    ['wanted', 'Wanted', 'Win the Last man standing trophy'],
    ['forge', 'Black', 'Win the Iron man II trophy'],
    ['molten', 'Molten', 'Win the Iron man III trophy'],
    ['wood', 'Pub carpet', 'Take the wooden spoon: finish last in a season'],
    ['slate', 'Chalk', 'Win the Debut trophy: play your first week'],
    ['wash', 'Season colour', 'Win the Regular trophy: play 3 weeks in a season'],
    ['mat', 'Beer mat', 'Win the Ten points trophy: score 10 points'],
    ['tint', 'Bronze tint', 'Win the First podium trophy: finish top 3 once'],
    ['eggs', 'Fry-up', 'Win the Full English trophy: three 26s in one week'],
    ['mojo', 'Mojo', 'Win the Bull nerves trophy: win a bull-off'],
    ['wave', 'Wave', 'Win the Back to back trophy: win 2 weeks in a row'],
    ['holofx', 'Holo', 'Win the Triple crown trophy: win the week, the top visit and the flair point in one week']
  ],
  fin: [],
  gl: []
};
const CZ_SEASONAL = { wash: 1, sglow: 1 };
function czSeasons() {
  return ((L.cz || {}).seasons || []).slice();
}
function czAcc(no) {
  const s = czSeasons().find(x => x.no === +no);
  return (s && s.acc) || ['#2FBF85', '#4F7BFF', '#E0607E', '#9B7BEA', '#3FC1C9', '#F08A4B'][(+no - 1) % 6];
}
/* every item id that exists right now, e.g. bg:board, bg:wash2, gl:sglow3 */
function czItems(slot) {
  const out = [];
  CZ_DEF[slot].forEach(([k, label, how]) => {
    if (CZ_SEASONAL[k])
      czSeasons().forEach(s =>
        out.push({
          id: slot + ':' + k + s.no,
          k,
          label: (s.name.length <= 10 ? s.name : 'Season ' + s.no) + (k === 'wash' ? ' colour' : ' glow'),
          how: how.replace('a season', s.name),
          col: czAcc(s.no)
        })
      );
    else out.push({ id: slot + ':' + k, k, label, how });
  });
  return out;
}
/* card styles are unlocked by trophies: the same ones shown in the Trophy room, plus season titles and the wooden spoon */
const CZ_TROPHY = {
  board: 'max',
  flames: 'hat',
  chalk: 'jack',
  diamond: 'bigco',
  glitter: 'sweep',
  arena: 'main',
  disco: 'flair',
  phoenix: 'comeback',
  frozen: 'ice',
  hypno: 'bullseye',
  storm: 'ton40',
  neon: 'side',
  wanted: 'lastman',
  forge: 'iron10',
  molten: 'iron15',
  slate: 'debut',
  mat: 'ten',
  tint: 'pod1',
  eggs: 'fulleng',
  mojo: 'bulln',
  wave: 'double',
  holofx: 'triple'
};
let CZ_UN = null;
function czUnlocked(name) {
  if (globalThis.__CZ_ALL) return czItems('bg').map(x => x.id);
  if (!CZ_UN) {
    CZ_UN = {};
    const M = lifetimeMedals(),
      H = Object.assign({}, HISTORY || {}, L.history || {}),
      add = (p, k) => {
        (CZ_UN[p] = CZ_UN[p] || []).includes('bg:' + k) || CZ_UN[p].push('bg:' + k);
      };
    Object.keys(M).forEach(p =>
      M[p].forEach(m => {
        if (!m.got) return;
        Object.keys(CZ_TROPHY).forEach(k => {
          if (CZ_TROPHY[k] === m.id) add(p, k);
        });
      })
    );
    Object.keys(L.titles || {}).forEach(p => {
      if ((L.titles[p] || []).length) add(p, 'holo');
    });
    // a season that has just finished stays the current one until the next month starts, so it isn't in L.titles yet:
    // its champion gets Superfractor as soon as the title is won (Eddie, end of Season 1, 18 Dec 2026)
    if (L.title && L.title.status === 'won' && L.title.champion) add(L.title.champion, 'holo');
    Object.keys(H).forEach(k => {
      const h = H[k],
        t = h.table || [];
      if (h.status !== 'in progress' && t.length > 1) add(t[t.length - 1].name, 'wood');
    });
    const wsh = (s, ns) => {
      if (!s) return;
      const c = {};
      (ns || []).forEach(n =>
        (n.r || []).forEach(r => {
          c[r.p] = (c[r.p] || 0) + 1;
        })
      );
      Object.keys(c).forEach(p => {
        if (c[p] >= 3) add(p, 'wash' + s);
      });
    };
    Object.keys(H).forEach(k => wsh(H[k].seasonNo, H[k].nights));
    wsh(L.seasonNo, (L.nights || []).slice(0, N));
  }
  return CZ_UN[name] || [];
}
function czRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function czHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function czLook(name, opt = {}) {
  /* one choice per player: the card style */
  const un = czUnlocked(name),
    ok = v => (v && un.includes(v) ? v : '');
  let bg = opt.cz ? opt.cz.bg : (((L.cz || {}).looks || {})[name] || {}).bg;
  if (!opt.cz && globalThis.__CZ_DEMO && !(globalThis.__CZ_SAVED || {})[name]) {
    const R = czRng(czHash(name + (globalThis.__CZ_ALL ? 'a' : 's'))),
      o = un.filter(i => i.startsWith('bg:'));
    bg = o.length && R() < 0.85 ? o[Math.floor(R() * o.length)] : '';
  }
  const bdg = opt.cz ? opt.cz.bdg : (((L.cz || {}).looks || {})[name] || {}).bdg;
  return { bg: ok(bg), fin: '', gl: '', bdg: bdgParse(bdg) };
}
/* Badge positions (owner, 13 Dec 2026): each player can drag their champion badge (ch) and place rosette (ro) anywhere
   on their own card that doesn't cover the name, nickname, stats, stickers or the other badge (the Card style pop-up
   checks that while dragging), and pick a size (1 small, 2 medium, 3 large). Stored in the Players tab's Badges column
   as e.g. "ch=x30y40s3,ro=s1": x/y = the badge's centre in % of the card, left out = where it was designed to sit
   (ch top right, ro by the name). Blank = as designed. */
const BDG = { ch: { z: [0.75, 1, 1.2] }, ro: { z: [0.8, 1, 1.4] } };
function bdgParse(v) {
  const o = { ch: { x: null, y: null, n: 2 }, ro: { x: null, y: null, n: 2 } };
  String(v || '')
    .split(',')
    .forEach(t => {
      const m = /^(ch|ro)=(?:x(\d{1,3})y(\d{1,3}))?s([123])$/.exec(t.trim());
      if (!m) return;
      o[m[1]] = { x: m[2] == null ? null : Math.min(100, +m[2]), y: m[3] == null ? null : Math.min(100, +m[3]), n: +m[4] };
    });
  if (o.ro.x == null && o.ro.n === 3) o.ro.n = 2; // large beside the name would cover the text
  return o;
}
const bdgStyle = (b, z) => `--bz:${z[b.n - 1]}${b.x == null ? '' : `;--bx:${b.x};--by:${b.y}`}`;
const czKey = id => (id || '').split(':')[1] || '',
  czBase = id => czKey(id).replace(/\d+$/, ''),
  czNo = id => +(czKey(id).match(/\d+$/) || [0])[0];
let CZ_N = 0;
function czBgInner(k, name, sn) {
  if (FX[k]) return fxHTML(k, name);
  const n = ++CZ_N,
    R = czRng(czHash(name + k));
  if (k === 'board') {
    const rays = Array.from({ length: 24 }, (_, i) => {
      const a1 = i * 15,
        a2 = a1 + 7.5,
        P = a => [(50 + Math.sin((a * Math.PI) / 180) * 160).toFixed(1), (52 - Math.cos((a * Math.PI) / 180) * 160).toFixed(1)];
      return `<path d="M50 52L${P(a1).join(' ')}L${P(a2).join(' ')}Z"/>`;
    }).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="czm${n}" cx=".5" cy=".37" r=".75"><stop offset="0" stop-color="#fff36b"/><stop offset=".45" stop-color="#ffb21a"/><stop offset="1" stop-color="#ff4b1f"/></radialGradient><linearGradient id="czt${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9c4"/><stop offset=".5" stop-color="#ffd23a"/><stop offset=".51" stop-color="#ff8a1a"/><stop offset="1" stop-color="#ff3b1f"/></linearGradient><pattern id="czh${n}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2" cy="2" r=".75" fill="#c2185b" opacity=".35"/></pattern></defs><rect width="100" height="140" fill="url(#czm${n})"/><g class="mx-r" fill="#fff" opacity=".28">${rays}</g><rect width="100" height="140" fill="url(#czh${n})"/>
<g class="mx-t" transform="rotate(-14 50 70)" font-family="Kanit,'Arial Black',sans-serif" font-weight="900" font-style="italic" text-anchor="middle">${[
      [22, 8],
      [86, 8],
      [-6, 44],
      [56, 44],
      [118, 44],
      [22, 80],
      [86, 80],
      [-6, 116],
      [56, 116],
      [118, 116],
      [22, 152],
      [86, 152]
    ]
      .map(
        ([x, y], i) =>
          `<g class="mx-w" style="animation-delay:-${(i * 0.23).toFixed(2)}s"><text x="${x + 2}" y="${y + 2.5}" font-size="30" fill="#1a0b2e">180</text><text x="${x}" y="${y}" font-size="30" fill="url(#czt${n})" stroke="#1a0b2e" stroke-width="1.8" paint-order="stroke" stroke-linejoin="round">180</text></g>`
      )
      .join('')}</g>
<g fill="#fff" stroke="#1a0b2e" stroke-width=".8" stroke-linejoin="round"><path class="mx-s" d="M14 16l2 5 5 .6-3.8 3.2 1.2 5-4.4-2.8-4.4 2.8 1.2-5L7 21.6l5-.6z"/><path class="mx-s b" d="M86 70l1.6 4 4 .5-3 2.6 1 4-3.6-2.2-3.6 2.2 1-4-3-2.6 4-.5z"/><path class="mx-s c" d="M84 12l1.2 3 3 .4-2.3 2 .7 3-2.6-1.7-2.6 1.7.7-3-2.3-2 3-.4z"/></g></svg>`;
  }
  if (k === 'flames') {
    const lay = (c, base, top, w, cls) => {
      let d = '';
      for (let x = -w; x < 100 + w; x += w * 0.62) {
        const h = (base - top) * (0.55 + R() * 0.45),
          tx = x + (R() - 0.5) * w * 0.9,
          ty = base - h,
          xl = x - w * 0.5,
          xr = x + w * 0.5,
          k2 = R() < 0.5 ? -1 : 1;
        d += `M${xl.toFixed(1)} 141L${xl.toFixed(1)} ${base}C${(xl - w * 0.15).toFixed(1)} ${(base - h * 0.35).toFixed(1)} ${(tx - w * 0.55 * k2).toFixed(1)} ${(ty + h * 0.45).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}C${(tx + w * 0.35 * k2).toFixed(1)} ${(ty + h * 0.3).toFixed(1)} ${(xr + w * 0.2).toFixed(1)} ${(base - h * 0.4).toFixed(1)} ${xr.toFixed(1)} ${base}L${xr.toFixed(1)} 141Z`;
      }
      return `<path class="fl ${cls}" d="${d}" fill="${c}"/>`;
    };
    const embers = Array.from(
      { length: 26 },
      () =>
        `<circle class="emb" style="animation-delay:-${(R() * 4).toFixed(1)}s;animation-duration:${(2.5 + R() * 2.5).toFixed(1)}s" cx="${(R() * 100).toFixed(1)}" cy="${(40 + R() * 80).toFixed(1)}" r="${(0.4 + R() * 0.9).toFixed(2)}" fill="${R() < 0.5 ? '#ffe36b' : '#ff8a1f'}"/>`
    ).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs><linearGradient id="czfl${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a1f"/><stop offset=".5" stop-color="#b81c0b"/><stop offset="1" stop-color="#1a0303"/></linearGradient></defs><rect width="100" height="140" fill="url(#czfl${n})"/>${lay('#8a0c05', 60, 0, 22, 'fl0')}${lay('#d8280d', 76, 10, 19, 'fl1')}${lay('#ff6412', 92, 26, 16, 'fl2')}${lay('#ffaa1f', 108, 44, 14, 'fl3')}${lay('#fff07a', 124, 66, 11, 'fl4')}${embers}</svg>`;
  }
  if (k === 'chalk') {
    const tri = [
        [
          [0, 0],
          [100, 0],
          [0, 140]
        ],
        [
          [100, 0],
          [100, 140],
          [0, 140]
        ]
      ],
      out = [];
    const split = (t, d) => {
      if (d > 6 || (d > 3 && R() < 0.28)) {
        out.push(t);
        return;
      }
      const [a, b, c] = t,
        L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
        e = [
          [a, b, c],
          [b, c, a],
          [c, a, b]
        ].sort((x, y) => L(y[0], y[1]) - L(x[0], x[1]))[0],
        f = 0.3 + R() * 0.4,
        m = [e[0][0] + (e[1][0] - e[0][0]) * f, e[0][1] + (e[1][1] - e[0][1]) * f];
      split([e[0], m, e[2]], d + 1);
      split([m, e[1], e[2]], d + 1);
    };
    tri.forEach(t => split(t, 0));
    const G = [
      [0, 0, 1, 1],
      [1, 0, 0, 1],
      [0, 1, 1, 0],
      [0.5, 0, 0.5, 1],
      [0, 0.5, 1, 0.5],
      [1, 1, 0, 0]
    ]
      .map(
        (v, i) =>
          `<linearGradient id="czc${n}_${i}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}"><stop offset="0" stop-color="#20242b"/><stop offset=".28" stop-color="#e9eef5"/><stop offset=".42" stop-color="#7c8593"/><stop offset=".6" stop-color="#ffffff"/><stop offset=".78" stop-color="#3a414c"/><stop offset="1" stop-color="#b9c3d1"/></linearGradient>`
      )
      .join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs>${G}</defs>${out.map(t => `<polygon points="${t.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="url(#czc${n}_${Math.floor(R() * 6)})" stroke="#f4f8ff" stroke-width=".35" stroke-opacity=".8"/>`).join('')}${out
      .filter(() => R() < 0.38)
      .map(
        t =>
          `<polygon class="cf" style="animation-delay:-${(R() * 4).toFixed(2)}s;animation-duration:${(2.6 + R() * 2.4).toFixed(1)}s" points="${t.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="#fff"/>`
      )
      .join('')}${out
      .filter(() => R() < 0.25)
      .map(
        t =>
          `<polygon points="${t.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${['#8fd8ff', '#ff9ae0', '#b7ffcf'][Math.floor(R() * 3)]}" opacity=".18"/>`
      )
      .join('')}</svg><i class="czsh"></i>`;
  }
  if (k === 'arena') {
    const crowd = Array.from(
        { length: 70 },
        () =>
          `<circle cx="${(R() * 100).toFixed(1)}" cy="${(96 + R() * 44).toFixed(1)}" r="${(1 + R() * 3).toFixed(1)}" fill="${['#ffd88a', '#9fc4ff', '#ff9fb8', '#ffffff', '#b6ffcf'][Math.floor(R() * 5)]}" opacity="${(0.15 + R() * 0.4).toFixed(2)}"/>`
      ).join(''),
      flash = Array.from(
        { length: 8 },
        () =>
          `<circle class="ar-f" style="animation-delay:-${(R() * 5).toFixed(1)}s" cx="${(R() * 100).toFixed(1)}" cy="${(100 + R() * 36).toFixed(1)}" r="2.4" fill="#fff"/>`
      ).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs><linearGradient id="arb${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1330"/><stop offset=".6" stop-color="#1a1f4a"/><stop offset="1" stop-color="#05060d"/></linearGradient><linearGradient id="arl${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#bcd4ff" stop-opacity="0"/></linearGradient><filter id="arz${n}"><feGaussianBlur stdDeviation="1.4"/></filter></defs><rect width="100" height="140" fill="url(#arb${n})"/><g filter="url(#arz${n})"><path class="ar-b" d="M2 0L14 0L64 140L-30 140Z" fill="url(#arl${n})"/><path class="ar-b b2" d="M86 0L98 0L130 140L36 140Z" fill="url(#arl${n})"/>${crowd}</g><ellipse cx="50" cy="128" rx="70" ry="22" fill="#9fb6ff" opacity=".12"/>${flash}<rect y="0" width="100" height="10" fill="#000" opacity=".35"/><g fill="#fff">${[8, 20, 80, 92].map(x => `<circle cx="${x}" cy="4" r="2.2"/>`).join('')}</g></svg>`;
  }
  if (k === 'disco') {
    const spots = Array.from(
      { length: 14 },
      (_, i) =>
        `<circle class="ds-s" style="animation-delay:-${(R() * 8).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s" cx="${(R() * 100).toFixed(1)}" cy="${(30 + R() * 110).toFixed(1)}" r="${(4 + R() * 7).toFixed(1)}" fill="${['#ff3df2', '#3df5ff', '#fff23d', '#7d5cff', '#3dff8b', '#ff8a3d'][i % 6]}" opacity=".55"/>`
    ).join('');
    let tiles = '';
    for (let y = -10; y <= 10; y += 2.5)
      for (let x = -10; x <= 10; x += 2.5)
        if (x * x + y * y < 100)
          tiles += `<rect x="${(50 + x).toFixed(1)}" y="${(14 + y).toFixed(1)}" width="2.2" height="2.2" fill="hsl(${200 + R() * 60} 15% ${55 + R() * 40}%)"/>`;
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="dsg${n}" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#3a1460"/><stop offset="1" stop-color="#07030f"/></radialGradient><filter id="dsz${n}"><feGaussianBlur stdDeviation="2.2"/></filter></defs><rect width="100" height="140" fill="url(#dsg${n})"/><g class="ds-r" opacity=".18" fill="#fff">${Array.from({ length: 12 }, (_, i) => `<path d="M50 14L${(50 + Math.sin((i / 12) * 6.283) * 160).toFixed(1)} ${(14 + Math.cos((i / 12) * 6.283) * 160).toFixed(1)}L${(50 + Math.sin(((i + 0.25) / 12) * 6.283) * 160).toFixed(1)} ${(14 + Math.cos(((i + 0.25) / 12) * 6.283) * 160).toFixed(1)}Z"/>`).join('')}</g><g filter="url(#dsz${n})">${spots}</g><line x1="50" y1="0" x2="50" y2="4" stroke="#aaa" stroke-width=".6"/><g class="ds-b">${tiles}</g><circle cx="50" cy="14" r="10.3" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".5"/></svg><i class="czsh"></i>`;
  }
  if (k === 'phoenix') {
    const wing = s => {
      let d = '';
      for (let i = 0; i < 7; i++) {
        const a = -0.25 - i * 0.2,
          len = 62 - i * 5,
          x2 = 50 + s * Math.cos(a) * len,
          y2 = 78 + Math.sin(a) * len;
        d += `M50 78Q${(50 + s * len * 0.45).toFixed(1)} ${(78 + Math.sin(a) * len * 0.2 - 10).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}Q${(50 + s * len * 0.55).toFixed(1)} ${(78 + Math.sin(a) * len * 0.55 + 6).toFixed(1)} 50 82Z`;
      }
      return d;
    };
    const sparks = Array.from(
      { length: 26 },
      () =>
        `<circle class="emb" style="animation-delay:-${(R() * 4).toFixed(1)}s;animation-duration:${(2.6 + R() * 2.4).toFixed(1)}s" cx="${(R() * 100).toFixed(1)}" cy="${(60 + R() * 70).toFixed(1)}" r="${(0.4 + R() * 0.9).toFixed(2)}" fill="${R() < 0.5 ? '#bff4ff' : '#ffffff'}"/>`
    ).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="phb${n}" cx=".5" cy=".6" r=".8"><stop offset="0" stop-color="#123a6b"/><stop offset="1" stop-color="#03070f"/></radialGradient><linearGradient id="phw${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#6fd8ff"/><stop offset="1" stop-color="#2b5cff" stop-opacity=".2"/></linearGradient></defs><rect width="100" height="140" fill="url(#phb${n})"/><g class="ph-w" style="filter:drop-shadow(0 0 3px #6fd8ff)"><path d="${wing(1)}" fill="url(#phw${n})" opacity=".85"/><path d="${wing(-1)}" fill="url(#phw${n})" opacity=".85"/></g><ellipse cx="50" cy="96" rx="34" ry="14" fill="#6fd8ff" opacity=".18"/>${sparks}</svg>`;
  }
  if (k === 'frozen') {
    const flakes = Array.from(
      { length: 40 },
      () =>
        `<circle class="fz-s" style="animation-delay:-${(R() * 8).toFixed(1)}s;animation-duration:${(5 + R() * 5).toFixed(1)}s" cx="${(R() * 100).toFixed(1)}" cy="${(R() * 140).toFixed(1)}" r="${(0.3 + R() * 0.8).toFixed(2)}" fill="#fff" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`
    ).join('');
    let ic = 'M-2 0';
    for (let x = -2; x < 104; x += 3 + R() * 4) ic += `L${(x + 1.5).toFixed(1)} ${(4 + R() * 16).toFixed(1)}L${(x + 3).toFixed(1)} 1`;
    ic += 'L104 0Z';
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs><linearGradient id="fzb${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfefff"/><stop offset=".5" stop-color="#5aa9d6"/><stop offset="1" stop-color="#173a5c"/></linearGradient><filter id="fzf${n}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="${n % 40}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.6"/></filter><radialGradient id="fzm${n}" cx=".5" cy=".55" r=".7"><stop offset=".45" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="fzk${n}"><rect width="100" height="140" fill="url(#fzm${n})"/></mask></defs><rect width="100" height="140" fill="url(#fzb${n})"/><rect width="100" height="140" filter="url(#fzf${n})" mask="url(#fzk${n})" opacity=".9"/><path d="${ic}" fill="#eaf8ff" opacity=".9" style="filter:drop-shadow(0 1px 1px rgba(0,40,80,.4))"/>${flakes}</svg><i class="czsh"></i>`;
  }
  if (k === 'hypno') {
    const rings = Array.from(
      { length: 22 },
      (_, i) =>
        `<circle cx="50" cy="56" r="${(i * 7 + 3.5).toFixed(1)}" fill="none" stroke="${['#c8102e', '#141414', '#0a8a3c', '#eadcb8'][i % 4]}" stroke-width="7.2"/>`
    ).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#141414"/><g class="hy-z">${rings}</g><g class="hy-s" opacity=".25">${Array.from({ length: 20 }, (_, i) => `<path d="M50 56L${(50 + Math.sin((i / 20) * 6.283) * 170).toFixed(1)} ${(56 + Math.cos((i / 20) * 6.283) * 170).toFixed(1)}L${(50 + Math.sin(((i + 0.5) / 20) * 6.283) * 170).toFixed(1)} ${(56 + Math.cos(((i + 0.5) / 20) * 6.283) * 170).toFixed(1)}Z" fill="#000"/>`).join('')}</g><circle cx="50" cy="56" r="4" fill="#c8102e"/><i></i></svg><i class="czv"></i>`;
  }
  if (k === 'storm') {
    const bolt = (x, s) => {
      let d = `M${x} 0`,
        cx = x,
        y = 0;
      while (y < 120) {
        y += 6 + R() * 10;
        cx += (R() - 0.5) * 14 * s;
        d += `L${cx.toFixed(1)} ${y.toFixed(1)}`;
      }
      return d;
    };
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs><filter id="stc${n}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035 .06" numOctaves="4" seed="${n % 30}"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .58  0 0 0 0 .68  0 0 0 1.4 -.35"/></filter><linearGradient id="stb${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2030"/><stop offset="1" stop-color="#06070c"/></linearGradient></defs><rect width="100" height="140" fill="url(#stb${n})"/><rect class="st-fl" width="100" height="140" fill="#cfe0ff"/><rect width="100" height="140" filter="url(#stc${n})"/><g fill="none" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #bcd6ff) drop-shadow(0 0 5px #7aa8ff)"><path class="st-b" d="${bolt(22, 1)}" stroke="#fff" stroke-width="1.1"/><path class="st-b b2" d="${bolt(80, 1)}" stroke="#fff" stroke-width=".9"/></g></svg>`;
  }
  if (k === 'neon') {
    let br = '';
    for (let y = 0; y < 140; y += 6)
      for (let x = ((y / 6) % 2) * -6; x < 100; x += 12)
        br += `<rect x="${x + 0.4}" y="${y + 0.4}" width="11.2" height="5.2" fill="hsl(${10 + R() * 10} ${25 + R() * 15}% ${14 + R() * 8}%)"/>`;
    const tube = (d, c, cls = '') =>
      `<path class="ne ${cls}" d="${d}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 1.5px ${c}) drop-shadow(0 0 5px ${c})"/>`;
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#1a0f0d"/>${br}<rect width="100" height="140" fill="#000" opacity=".45"/>${tube('M12 26a10 10 0 1 0 0.1 0Z M12 31a5 5 0 1 0 0.1 0Z', '#ff3dbe')}${tube('M6 36l12-12', '#ff3dbe', 'fk')}${tube('M70 18l14 0M70 18l0 14M84 18l-14 14', '#3df5ff')}${tube('M8 70q6-8 12 0t12 0', '#fff23d', 'fk2')}${tube('M74 64l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', '#3dff8b')}${tube('M10 112h22M10 118h16', '#ff8a3d')}${tube('M68 108q10-10 20 0q-10 10-20 0z', '#ff3dbe')}</svg>`;
  }
  if (k === 'wanted') {
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><filter id="wnt${n}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="${n % 30}"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 0"/></filter><radialGradient id="wnv${n}" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#e9d3a4"/><stop offset="1" stop-color="#9c7440"/></radialGradient></defs><rect width="100" height="140" fill="#5a3a1c"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${i * 20}" width="19.6" height="140" fill="#${['6b4423', '5e3a1d', '734a26', '603d1e', '6a4322'][i]}"/>`).join('')}<path d="M6 4L94 3L95 30L96 70L94 120L95 137L5 136L4 90L6 50Z" fill="url(#wnv${n})"/><path d="M6 4L94 3L95 30L96 70L94 120L95 137L5 136L4 90L6 50Z" filter="url(#wnt${n})"/><circle cx="50" cy="6" r="1.6" fill="#555"/><g font-family="Rye,'Rockwell Extra Bold','Georgia',serif" font-weight="900" text-anchor="middle" fill="#3a2410"><text x="50" y="19" font-size="15" letter-spacing=".5">WANTED</text><text x="50" y="26" font-size="4.2" letter-spacing="1.2">FOR CRIMES AGAINST THE OCHE</text><text x="50" y="128" font-size="7" letter-spacing=".8">$180 REWARD</text><text transform="translate(13 76) rotate(-90)" font-size="10" letter-spacing="1">WANTED</text><text transform="translate(88 76) rotate(90)" font-size="6" letter-spacing="1">DEAD OR ALIVE</text></g><path d="M12 29h76M12 121h76" stroke="#3a2410" stroke-width=".5"/></svg>`;
  }
  if (k === 'mat') {
    /* cork beer mat: ring stains top left and centre right, an ashtray and a set of darts poking in at the top right */
    const ring = (cx, cy, r) =>
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#5e3a1c" stroke-opacity=".42" stroke-width="2.6"/><circle cx="${cx + 1.6}" cy="${cy + 0.8}" r="${r - 1.2}" fill="none" stroke="#5e3a1c" stroke-opacity=".2" stroke-width="1.1"/><path d="M${cx - r * 0.7} ${cy + r * 0.72}a${r} ${r} 0 0 0 ${r * 1.1} ${r * 0.3}" fill="none" stroke="#5e3a1c" stroke-opacity=".25" stroke-width="3.4"/>`;
    /* a dart: flight at the origin (off the corner), point heading into the card */
    const dart = (x, y, a) =>
      `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.25)"><path d="M0 0l-5 -2v-6l5 4 5 -4v6z" fill="#c8102e" stroke="#7a0a1c" stroke-width=".4"/><rect x="-.6" y="-1" width="1.2" height="7" fill="#3b3f46"/><rect x="-1.4" y="6" width="2.8" height="10" rx="1.2" fill="#9aa1ab"/><path d="M-1.4 8h2.8M-1.4 10h2.8M-1.4 12h2.8M-1.4 14h2.8" stroke="#5c626b" stroke-width=".5"/><path d="M-.5 16h1l-.5 7z" fill="#e6e9ee"/></g>`;
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><filter id="czmt${n}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${n}"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 0"/></filter><radialGradient id="czma${n}" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#5a5f66"/><stop offset=".7" stop-color="#2c3036"/><stop offset="1" stop-color="#1a1d21"/></radialGradient></defs>
<rect width="100" height="140" fill="#b5875a"/><rect width="100" height="140" filter="url(#czmt${n})"/>
${ring(20, 22, 15)}${ring(90, 60, 14)}
<g><circle cx="94" cy="8" r="17" fill="url(#czma${n})"/><circle cx="94" cy="8" r="11.5" fill="#1d2025" stroke="#6a6f76" stroke-width="1"/><circle cx="91" cy="11" r="3" fill="#8d8d8d" opacity=".7"/><circle cx="96" cy="13" r="2" fill="#a4a4a4" opacity=".6"/><rect x="72" y="14" width="13" height="2.4" rx="1.1" transform="rotate(-24 80 15)" fill="#f2efe8"/><rect x="72" y="14" width="3.5" height="2.4" rx="1" transform="rotate(-24 80 15)" fill="#d98c3a"/><circle cx="72.5" cy="18.4" r="1.2" fill="#ff7a1a" opacity=".85"/></g>
${dart(101, 22, 52)}${dart(103, 30, 58)}${dart(99, 14, 46)}</svg>`;
  }
  if (k === 'eggs') {
    /* Full English: rows of fried eggs on a greasy-spoon blue, each white a little wonky, yolks catching the light */
    const egg = (cx, cy, s, rot) => {
      const pts = Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.283,
          r = s * (0.82 + R() * 0.34);
        return [cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r];
      });
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
        m0 = mid(pts[8], pts[0]);
      const d =
        `M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}` +
        pts
          .map((p, i) => {
            const m = mid(p, pts[(i + 1) % 9]);
            return `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
          })
          .join('') +
        'Z';
      const yx = cx + (R() - 0.5) * s * 0.5,
        yy = cy + (R() - 0.5) * s * 0.4,
        yr = s * 0.36;
      return `<g transform="rotate(${rot} ${cx} ${cy})"><path d="${d}" fill="#000" fill-opacity=".18" transform="translate(.8 1.4)"/><path d="${d}" fill="#fffdf6"/><path d="${d}" fill="none" stroke="#f1e2c4" stroke-width=".9"/><circle cx="${yx.toFixed(1)}" cy="${(yy + 0.7).toFixed(1)}" r="${yr.toFixed(1)}" fill="#d98a00" fill-opacity=".45"/><circle cx="${yx.toFixed(1)}" cy="${yy.toFixed(1)}" r="${yr.toFixed(1)}" fill="#ffb81c"/><circle cx="${(yx - yr * 0.3).toFixed(1)}" cy="${(yy - yr * 0.32).toFixed(1)}" r="${(yr * 0.3).toFixed(1)}" fill="#fff" fill-opacity=".75"/></g>`;
    };
    let g = '';
    for (let row = 0; row < 8; row++)
      for (let col = -1; col < 4; col++) g += egg(col * 30 + (row % 2) * 15 + 8, row * 19 + 4, 8.6, Math.round((R() - 0.5) * 50));
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#2b5ea8"/><rect width="100" height="140" fill="url(#egv${n})"/><defs><radialGradient id="egv${n}" cx="50%" cy="40%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#0b1f3d" stop-opacity=".45"/></radialGradient></defs>${g}</svg>`;
  }
  if (k === 'slate') {
    /* chalkboard: a big scrawled 26, faint, like last week's scores never got wiped off */
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><filter id="czsl${n}"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="${n}" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.6"/></filter></defs>
<g filter="url(#czsl${n})" fill="none" stroke="#f4f4ee" stroke-linecap="round" stroke-linejoin="round" opacity=".26"><g transform="translate(-6 -18) rotate(-8 30 40)"><path d="M10 34c3-8 15-11 19-3 3 6-5 12-10 18l-10 12h22" stroke-width="3"/><path d="M58 26c-8-3-16 2-18 13-2 10 1 22 9 23 8 1 12-6 10-13-2-8-10-8-16-3" stroke-width="3"/><path d="M6 70h50" stroke-width="1.4" opacity=".7"/></g><path d="M18 96h70" stroke-width="1.2" opacity=".6"/><path d="M14 112h18M40 112h12M60 112h22" stroke-width="1" opacity=".45"/></g></svg>`;
  }
  if (k === 'wash') {
    /* the season's name, repeated along the diagonal stripes, alternating light and dark rows */
    const s = czSeasons().find(x => x.no === +sn),
      nm = esc(String(s ? s.name : 'Season ' + sn).toUpperCase());
    let rows = '';
    for (let i = -6; i < 14; i++) {
      const txt = Array(6).fill(nm).join('  ·  ');
      rows += `<text x="-60" y="${i * 13}" fill="${i % 2 ? '#000' : '#fff'}" fill-opacity="${i % 2 ? '.1' : '.13'}">${txt}</text>`;
    }
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><g transform="rotate(-35 50 70)" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="8" letter-spacing=".6">${rows}</g></svg>`;
  }
  if (k === 'wood') {
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><pattern id="czp${n}" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#5a0f1e"/><path d="M10 0L20 10L10 20L0 10Z" fill="#7a1a2c"/><path d="M10 3L17 10L10 17L3 10Z" fill="none" stroke="#e08a2a" stroke-width=".8"/><circle cx="10" cy="10" r="2.6" fill="#1f5f6b"/><circle cx="10" cy="10" r="1.1" fill="#e08a2a"/><path d="M0 0q3 3 0 6M20 0q-3 3 0 6M0 20q3-3 0-6M20 20q-3-3 0-6" fill="none" stroke="#2a8a8f" stroke-width=".9"/><circle cx="0" cy="10" r="1.2" fill="#c94a2a"/><circle cx="20" cy="10" r="1.2" fill="#c94a2a"/><circle cx="10" cy="0" r="1.2" fill="#c94a2a"/><circle cx="10" cy="20" r="1.2" fill="#c94a2a"/></pattern><filter id="czpf${n}"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0"/></filter></defs><rect width="100" height="140" fill="url(#czp${n})"/><rect width="100" height="140" filter="url(#czpf${n})"/></svg><i class="czv"></i>`;
  }
  if (k === 'diamond') {
    let g = '';
    for (let y = -1; y < 9; y++)
      for (let x = -1; x < 6; x++) {
        const cx = x * 20 + (y % 2 ? 10 : 0),
          cy = y * 17;
        const tri = [
          [cx, cy - 10, cx + 10, cy, cx, cy],
          [cx + 10, cy, cx, cy + 10, cx, cy],
          [cx, cy + 10, cx - 10, cy, cx, cy],
          [cx - 10, cy, cx, cy - 10, cx, cy]
        ];
        tri.forEach(p => {
          const l = 70 + Math.floor(R() * 30);
          g += `<polygon points="${p.join(' ')}" fill="hsl(${200 + R() * 30} ${30 + R() * 40}% ${l}%)"/>`;
          if (R() < 0.22)
            g += `<polygon class="cf" style="animation-delay:-${(R() * 4).toFixed(2)}s;animation-duration:${(2 + R() * 2.5).toFixed(1)}s" points="${p.join(' ')}" fill="${R() < 0.7 ? '#fff' : ['#ffd1f0', '#c9f0ff', '#e6ffd1'][Math.floor(R() * 3)]}"/>`;
        });
      }
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><rect width="100" height="140" fill="#cfe6f7"/>${g}${Array.from({ length: 9 }, (_, i) => `<path class="dsp" style="animation-delay:-${(R() * 3).toFixed(1)}s" d="M${(R() * 96 + 2).toFixed(1)} ${(R() * 136 + 2).toFixed(1)}m0-3l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="#fff"/>`).join('')}</svg><i class="czsh"></i>`;
  }
  if (k === 'glitter') {
    const C = ['#ffffff', '#ffd1f0', '#c9b8ff', '#9ff3ff', '#ffe9a8', '#ff9ad5', '#b8fff0'];
    let g = '';
    for (let i = 0; i < 12; i++)
      g += `<circle cx="${(R() * 100).toFixed(1)}" cy="${(R() * 140).toFixed(1)}" r="${(4 + R() * 9).toFixed(1)}" fill="${C[Math.floor(R() * C.length)]}" opacity="${(0.12 + R() * 0.16).toFixed(2)}"/>`;
    for (let i = 0; i < 420; i++)
      g += `<circle${i % 3 ? '' : ` class="gtw" style="animation-delay:-${(R() * 2.6).toFixed(1)}s"`} cx="${(R() * 100).toFixed(1)}" cy="${(R() * 140).toFixed(1)}" r="${(0.25 + R() * 0.9).toFixed(2)}" fill="${C[Math.floor(R() * C.length)]}" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`;
    for (let i = 0; i < 22; i++) {
      const x = R() * 100,
        y = R() * 140,
        z = 1.6 + R() * 3.2;
      g += `<path class="gtw" style="animation-delay:-${(R() * 2.6).toFixed(1)}s;animation-duration:${(1.8 + R() * 1.6).toFixed(1)}s" d="M${x.toFixed(1)} ${(y - z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x - z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y - z).toFixed(1)}Z" fill="#fff"/>`;
    }
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="czg${n}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(0 .5 .5)"><stop offset="0" stop-color="#f08ad6"/><stop offset=".5" stop-color="#9a7bf5"/><stop offset="1" stop-color="#5fd6ee"/><animateTransform attributeName="gradientTransform" type="rotate" values="0 .5 .5;360 .5 .5" dur="14s" repeatCount="indefinite"/></linearGradient></defs><rect width="100" height="140" fill="url(#czg${n})"/>${g}</svg><i class="czsh"></i>`;
  }
  if (k === 'forge') {
    let pl = '';
    const rows = [0, 34, 70, 104, 140],
      cols = [0, 50, 100];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 2; c++) {
        const x = cols[c],
          y = rows[r],
          w = 50,
          h = rows[r + 1] - y,
          l = 22 + R() * 10;
        pl += `<rect x="${x + 0.6}" y="${y + 0.6}" width="${w - 1.2}" height="${h - 1.2}" fill="hsl(215 8% ${l.toFixed(0)}%)"/><rect x="${x + 0.6}" y="${y + 0.6}" width="${w - 1.2}" height="${h - 1.2}" filter="url(#fgb${n})" opacity=".55"/><rect x="${x + 0.6}" y="${y + 0.6}" width="${w - 1.2}" height="1" fill="#fff" opacity=".18"/><rect x="${x + 0.6}" y="${y + h - 1.6}" width="${w - 1.2}" height="1" fill="#000" opacity=".45"/>`;
        [
          [x + 4, y + 4],
          [x + w - 4, y + 4],
          [x + 4, y + h - 4],
          [x + w - 4, y + h - 4]
        ].forEach(([cx, cy]) => {
          pl += `<circle cx="${cx}" cy="${cy}" r="1.7" fill="#1c1f24"/><circle cx="${cx}" cy="${cy}" r="1.3" fill="url(#fgr${n})"/>`;
        });
      }
    let wd = '';
    for (let i = 0; i < 7; i++) {
      const y = 10 + R() * 120;
      wd += `<path d="M${(R() * 20).toFixed(1)} ${y.toFixed(1)}q${(20 + R() * 30).toFixed(1)} ${((R() - 0.5) * 6).toFixed(1)} ${(50 + R() * 40).toFixed(1)} ${((R() - 0.5) * 4).toFixed(1)}" stroke="#fff" stroke-opacity="${(0.04 + R() * 0.06).toFixed(2)}" stroke-width="${(0.3 + R() * 0.5).toFixed(2)}" fill="none"/>`;
    }
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="none"><defs><filter id="fgb${n}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".015 .9" numOctaves="2" seed="${n % 40}"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .84  0 0 0 0 .9  0 0 0 .9 -.15"/></filter><radialGradient id="fgr${n}" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#7d848e"/><stop offset="1" stop-color="#30353c"/></radialGradient><radialGradient id="fgh${n}" cx=".5" cy="1.05" r=".75"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".85"/><stop offset=".45" stop-color="#c2410c" stop-opacity=".35"/><stop offset="1" stop-color="#c2410c" stop-opacity="0"/></radialGradient></defs><rect width="100" height="140" fill="#14171b"/>${pl}${wd}<rect class="fg-h" width="100" height="140" fill="url(#fgh${n})"/></svg><i class="czsh"></i>`;
  }
  if (k === 'molten') {
    /* molten iron (owner, 9 Dec): cooled crust broken into rounded, wonky plates; the glowing metal shows through the curved seams between them,
       hottest at the bottom, embers drifting up. Plates: a jittered grid, each cell given wobbly edges, pulled in from its neighbours and rounded off. */
    const C = 4,
      RW = 6,
      cw = 112 / C,
      rh = 152 / RW,
      P = [];
    for (let y = 0; y <= RW; y++) {
      P.push([]);
      for (let x = 0; x <= C; x++)
        P[y].push([-6 + x * cw + (x && x < C ? (R() - 0.5) * cw * 0.7 : 0), -6 + y * rh + (y && y < RW ? (R() - 0.5) * rh * 0.65 : 0)]);
    }
    const f1 = v => v.toFixed(1),
      plate = pts => {
        const cx = pts.reduce((a, q) => a + q[0], 0) / pts.length,
          cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
        const sh = pts.map(([x, y]) => {
          const dx = x - cx,
            dy = y - cy,
            d = Math.hypot(dx, dy) || 1,
            k = Math.max(0, d - 0.7 - R() * 0.9) / d;
          return [cx + dx * k, cy + dy * k];
        });
        const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
          s0 = m(sh[sh.length - 1], sh[0]);
        return (
          `M${f1(s0[0])} ${f1(s0[1])}` +
          sh
            .map((q, i) => {
              const e = m(q, sh[(i + 1) % sh.length]);
              return `Q${f1(q[0])} ${f1(q[1])} ${f1(e[0])} ${f1(e[1])}`;
            })
            .join('') +
          'Z'
        );
      };
    const wob = (a, b) => {
      const mx = (a[0] + b[0]) / 2,
        my = (a[1] + b[1]) / 2,
        dx = b[1] - a[1],
        dy = a[0] - b[0],
        l = Math.hypot(dx, dy) || 1,
        o = (R() - 0.5) * 8;
      return [mx + (dx / l) * o, my + (dy / l) * o];
    };
    let d = '';
    for (let y = 0; y < RW; y++)
      for (let x = 0; x < C; x++) {
        const a = P[y][x],
          b = P[y][x + 1],
          c = P[y + 1][x + 1],
          e = P[y + 1][x];
        d += plate([a, wob(a, b), b, wob(b, c), c, wob(c, e), e, wob(e, a)]);
      }
    const em = Array.from(
      { length: 30 },
      () =>
        `<circle class="mo-e" style="animation-delay:-${(R() * 6).toFixed(1)}s;animation-duration:${(3.5 + R() * 4).toFixed(1)}s;--dx:${((R() - 0.5) * 18).toFixed(1)}px" cx="${(R() * 100).toFixed(1)}" cy="${(95 + R() * 50).toFixed(1)}" r="${(0.35 + R() * 0.8).toFixed(2)}" fill="${R() < 0.6 ? '#ffd166' : '#ff7a1a'}"/>`
    ).join('');
    return `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice"><defs>
<filter id="mot${n}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="3" seed="${n % 40}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .06  0 0 0 1.3 -.45"/></filter>
<filter id="mob${n}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>
<linearGradient id="mol${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".6" stop-color="#ffb43a"/><stop offset="1" stop-color="#fff0a0"/></linearGradient>
<radialGradient id="mor${n}" cx=".5" cy="1.05" r=".85"><stop offset="0" stop-color="#ff5a12" stop-opacity=".7"/><stop offset=".45" stop-color="#8a1c06" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<mask id="mom${n}"><path d="${d}" fill="#fff"/></mask></defs>
<rect width="100" height="140" fill="url(#mol${n})"/><g class="mo-g"><path d="${d}" fill="none" stroke="#ff4d00" stroke-width="2" filter="url(#mob${n})"/></g>
<g mask="url(#mom${n})"><rect width="100" height="140" fill="#1b130f"/><rect width="100" height="140" filter="url(#mot${n})"/><rect class="mo-h" width="100" height="140" fill="url(#mor${n})"/></g>
${em}</svg>`;
  }
  return '';
}
function czBg(LK, c) {
  if (!LK.bg || !c.maskCls) return '';
  const b = czBase(LK.bg);
  return `<div class="czb czb-${b} ${esc(c.maskCls)}" style="${b === 'wash' ? '--sc:' + czAcc(czNo(LK.bg)) : ''}">${czBgInner(b, c.name, czNo(LK.bg))}</div>`;
}
function czGlow(LK, c) {
  if (false) {
    const R = czRng(czHash(c.name + 'holo'));
    return `<div class="czb czb-hx ${esc(c.maskCls)}"><i class="hx-l"></i><i class="hx-b"></i><svg viewBox="0 0 100 140" preserveAspectRatio="none">${Array.from(
      { length: 16 },
      () => {
        const x = R() * 100,
          y = R() * 140,
          z = 1.4 + R() * 3;
        return `<path class="gtw" style="animation-delay:-${(R() * 3).toFixed(1)}s;animation-duration:${(1.6 + R() * 1.8).toFixed(1)}s" d="M${x.toFixed(1)} ${(y - z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x - z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y - z).toFixed(1)}Z" fill="#fff"/>`;
      }
    ).join('')}</svg></div>`;
  }
  if (!LK.gl || !c.lineCls) return '';
  const b = czBase(LK.gl),
    col =
      { sglow: czAcc(czNo(LK.gl)), streak: '#3BE37A', tb: '#8FDFFF', neon: '#ff3d7f', void: '#6b2cff', white: '#ffffff', gold: '#F5C542' }[
        b
      ] || '#fff';
  return `<div class="czg czg-${b}" style="--g:${col}"><i class="${esc(c.lineCls)}"></i></div>`;
}
/* title stars: one gold star per season won, along the bottom edge of the card */
function czStars(c, opt = {}) {
  const n = Math.min(
    10,
    opt.stars != null ? opt.stars : c.czCap && c.czCap.stars != null ? c.czCap.stars : ((L.titles || {})[c.name] || []).length
  );
  if (!n) return '';
  return `<div class="czst" aria-label="${n} title${n > 1 ? 's' : ''}">${'<i></i>'.repeat(n)}</div>`;
}

function cardHTML(c, w = 230, opt = {}) {
  const q = c.shiny || opt.nowear || c.rank <= 3 ? -1 : 0,
    LK = c.czCap ? { bg: c.czCap.style || '', fin: '', gl: '', bdg: bdgParse('') } : czLook(c.name, opt);
  const k = w / 230,
    t = c.rank <= 3 ? c.rank : 0,
    gid = 'rg' + t + '_' + (cardHTML.n = (cardHTML.n || 0) + 1),
    lag = -((hsh(c.name) % 70) / 10),
    r = Math.round(16 * k),
    compact = !!opt.compact;
  const stickers = c.stickers
    .slice()
    .sort(
      (a, b) =>
        (PRI[a.label === '180' ? 'n180' : a.label === 'FLAIR' ? 'flair' : a.kind] ?? 9) -
        (PRI[b.label === '180' ? 'n180' : b.label === 'FLAIR' ? 'flair' : b.kind] ?? 9)
    )
    .map((s, i) => stickerHTML(s, i, k, c.name))
    .join('');
  const img = c.img
    ? `<div class="pc-depth" style="animation-delay:${lag}s"><img class="pc-img" src="${esc(c.img)}" alt="" decoding="async"${c.sm && c.sm !== c.img ? ` style="background:url('${esc(c.sm)}') center/cover"` : ''}>${q >= 0 && c.maskCls ? `<div class="pc-spot" style="--m:url(${IMG_BASE}players/${esc(c.maskCls.slice(3))}-foil-mask.png)"></div>` : ''}${q >= 0 && c.maskCls ? `<div class="uv" style="--m:url(${IMG_BASE}players/${esc(c.maskCls.slice(3))}-foil-mask.png)"></div>` : ''}${c.maskCls ? `<div class="emb"><i style="--ph:url('${esc(c.img)}');--pm:url(${IMG_BASE}players/${esc(c.maskCls.slice(3))}-player-mask.png)"></i></div>` : ''}${czBg(LK, c)}${false ? `<div class="pc-foil ${esc(c.maskCls)}${c.dk ? ' hbg dk' : ' hbg'}"><img class="pc-img" src="${esc(c.img)}" alt="" decoding="async"${c.sm && c.sm !== c.img ? ` style="background:url('${esc(c.sm)}') center/cover"` : ''}><div class="foil-a" style="animation-delay:${lag}s"></div><div class="foil-b" style="animation-delay:${lag}s"></div></div>` : ''}${c.lineCls ? `<div class="pc-line ${esc(c.lineCls)}" style="--lf:linear-gradient(115deg,${LF[t].join(',')});animation-delay:${lag}s"></div>` : ''}${czGlow(LK, c)}</div>`
    : '';
  const sil = c.img
    ? ''
    : `<svg viewBox="0 0 100 100" aria-hidden="true" style="width:78%;display:block"><circle cx="50" cy="36" r="19" fill="${INK[t]}33"/><path d="M12 100c0-24 17-38 38-38s38 14 38 38z" fill="${INK[t]}33"/></svg>`;
  const stats = (compact ? c.stats.slice(0, 5) : c.stats)
    .map(s => `<div class="pc-row${s[0] === 'Darts' ? ' pc-darts' : ''}"><span>${esc(s[0])}</span><span>${esc(s[1])}</span></div>`)
    .join('');
  const extra = compact
    ? ''
    : `<div style="margin-top:.5em;display:flex;align-items:center;gap:.5em"><span class="pc-lb">FORM</span><svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true" style="flex:1;height:1.6em"><polyline points="${c.spark}" fill="none" stroke="${INK[t]}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div><div class="pc-col"><span class="pc-lb">STICKERS</span>${!c.collection.length ? '<span style="font-size:.62em;color:#5E6470">None yet</span>' : c.collection.length <= 1 ? c.collection.map(x => chipHTML(x, c.name)).join('') : `<span class="pile" role="button" aria-label="Open sticker collection" style="width:${4.8 + (c.collection.length - 1) * Math.min(1.5, 6.2 / c.collection.length)}em">${c.collection.map((x, i) => `<span class="pile-i" style="left:${i * Math.min(1.5, 6.2 / c.collection.length)}em;z-index:${i};top:${((hsh(x.label + c.name) % 3) - 1) * 0.1}em;rotate:${(hsh(c.name + x.label + i) % 13) - 6}deg">${chipHTML(x, c.name)}</span>`).join('')}</span>`}</div>${c.collection.length > 1 ? `<div class="album"><div class="album-h">Sticker collection · ${c.collection.length}</div><div class="album-g">${c.collection.map((x, i) => `<span class="alb-i" style="--d:${i * 70}ms;--r:${(hsh(x.label + c.name) % 17) - 8}deg">${chipHTML(x, c.name)}</span>`).join('')}</div><div class="album-x">${TOUCH ? 'Tap' : 'Click'} to close</div></div>` : ''}`;
  const anim = opt.delay != null ? `animation:cardIn .7s cubic-bezier(.2,.8,.3,1.2) ${opt.delay}ms both;` : '';
  const TINT = {
    1: ['rgba(217,182,78,.14)', 'rgba(60,46,12,.92)'],
    2: ['rgba(200,208,220,.12)', 'rgba(36,40,48,.92)'],
    3: ['rgba(184,122,75,.14)', 'rgba(52,32,18,.92)']
  };
  const GC = { 1: 'rgba(247,206,90,.7)', 2: 'rgba(225,232,244,.6)', 3: 'rgba(230,150,90,.62)' };
  const SPK = [
    [3, 14],
    [96, 30],
    [2, 63],
    [97, 78],
    [45, 1.5],
    [70, 98.2],
    [18, 98.5],
    [88, 2]
  ];
  const sparkles = t
    ? SPK.map(
        (s, i) =>
          `<span class="spk" style="left:calc(${s[0]}% - .575em);top:calc(${s[1]}% - .575em);animation-delay:${((hsh(c.name) % 10) / 10 + i * 0.37).toFixed(2)}s;animation-duration:${(2.4 + (i % 3) * 0.5).toFixed(1)}s"></span>`
      ).join('')
    : '';
  const gloss = t ? '<div class="pc-gloss"></div>' : '';
  const medal = t ? `<div class="pc-medal${LK.bdg.ro.x == null ? '' : ' bdg-f bdg-xy'}" style="${bdgStyle(LK.bdg.ro, BDG.ro.z)}"><svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${FOIL[t][1]}"/><stop offset=".45" stop-color="${FOIL[t][3]}"/><stop offset=".7" stop-color="${FOIL[t][2]}"/><stop offset="1" stop-color="${FOIL[t][1]}"/></linearGradient></defs><path d="${ROSETTE}" fill="url(#${gid})" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="20" cy="20" r="11.5" fill="url(#${gid})" stroke="rgba(255,255,255,.6)" stroke-width="1.2"/><circle cx="20" cy="20" r="9.6" fill="none" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><text x="18.5" y="20" text-anchor="middle" dominant-baseline="central" font-family="Kanit, sans-serif" font-weight="900" font-style="italic" font-size="35" fill="${DARK[t]}" stroke="url(#${gid})" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">${c.rank}</text></svg></div>` : '';
  return `<button ${compact || opt.pop ? `data-pop="${esc(c.name)}"` : ''} class="pcard ${q >= 0 ? 'base q' + q : ''} ${c.shiny ? 'is-shiny' : ''} ${c.champ || L.champion === c.name ? 'is-champ' : ''} ${t ? 'tg' : ''} ${c.img ? 'has-img' : ''} ${compact ? 'compact' : ''}" data-t="${t}" aria-label="Flip ${esc(c.name)}'s card" style="width:${w}px;height:${Math.round(w * 1.4)}px;font-size:${16 * k}px;${anim}${t ? '--tint:' + TINT[t][0] + ';--tint2:' + TINT[t][1] + ';--gc:' + GC[t] + ';--nf:linear-gradient(110deg,' + FOIL[t][1] + ',' + FOIL[t][3] + ' 25%,' + FOIL[t][2] + ' 45%,' + FOIL[t][1] + ' 62%,' + FOIL[t][3] + ' 80%,' + FOIL[t][1] + ');' : ''}">
<div class="pc-idle" style="animation-delay:${lag}s"><div class="pc-card">
<div class="pc-face pc-front" style="${q > 1 ? 'clip-path:' + wearClip(c.name, q) + ';' : ''}border-radius:${r}px;background:${t ? grad(FOIL[t], 50) : '#E4DDCB'};box-shadow:0 ${20 * k}px ${40 * k}px rgba(0,0,0,.45)">${q === 0 ? '<div class="gl"></div>' : ''}${q > 0 ? wearHTML(c.name, q) : ''}<div class="pc-stk">${stickers}</div>${
    c.shiny
      ? `<span class="shiny-tag">SHINY · 1 IN 1000</span><span class="sh-glare"></span><span class="sh-glare b"></span>${Array.from(
          { length: 12 },
          (_, i) => {
            const h = Math.imul(hsh(c.name) + i * 7919, 2654435761) >>> 0,
              h2 = Math.imul(h ^ 0x5bd1e995, 1597334677) >>> 0;
            return `<span class="sh-spk" style="left:${((i * 61.8 + (h % 37)) % 92) + 2}%;top:${(h2 % 92) + 2}%;--z:${(0.6 + (h % 7) / 10).toFixed(2)}em;animation-delay:-${(((h >> 3) % 40) / 10).toFixed(1)}s;animation-duration:${(3 + ((h >> 5) % 20) / 10).toFixed(1)}s"></span>`;
          }
        ).join(
          ''
        )}${CUT[c.name] ? `<span class="sh-win"><img class="sh-cut" src="${IMG_BASE}players/${CUT[c.name]}-cut-hd.webp" onerror="this.onerror=null;this.src=this.src.replace('-cut-hd','-cut')" alt=""></span>` : ''}`
      : ''
  }${
    c.champ || L.champion === c.name
      ? `<div class="pc-ros${LK.bdg.ch.x == null ? '' : ' bdg-xy'}" style="${bdgStyle(LK.bdg.ch, BDG.ch.z)}"><svg viewBox="0 0 120 150" aria-hidden="true"><defs><linearGradient id="rg-${esc(c.name)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".35" stop-color="#f7e08a"/><stop offset=".55" stop-color="#fff4c9"/><stop offset=".8" stop-color="#b8892c"/><stop offset="1" stop-color="#f3d67a"/></linearGradient></defs><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="${esc(c.acc || 'var(--acc)')}" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M76 70 L94 146 L80 136 L70 148 L58 76Z" fill="${esc(c.acc || 'var(--acc)')}" stroke="rgba(0,0,0,.35)" stroke-width="1"/><path d="M44 70 L26 146 L40 136 L50 148 L62 76Z" fill="rgba(255,255,255,.18)"/><polygon points="${Array.from(
          { length: 48 },
          (_, i) => {
            const a = (i / 48) * Math.PI * 2,
              r = i % 2 ? 46 : 54;
            return (60 + Math.sin(a) * r).toFixed(1) + ',' + (60 - Math.cos(a) * r).toFixed(1);
          }
        ).join(
          ' '
        )}" fill="url(#rg-${esc(c.name)})" stroke="#7a5a18" stroke-width="1"/><circle cx="60" cy="60" r="42" fill="#fff8e1" stroke="#b8892c" stroke-width="2"/>${L.logo === false && !c.logo ? `<text x="60" y="70" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="34" fill="#3a2600">${esc((c.season || SEASON).slice(0, 1))}</text>` : `<image href="${esc(c.logo || (typeof L.logo === 'string' ? L.logo : IMG_BASE + 'seasons/ggpwdc-logo.webp'))}" x="16" y="14" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`}<rect x="18" y="90" width="84" height="17" rx="2" fill="#1a1406"/><text x="60" y="102.5" text-anchor="middle" font-family="Kanit,sans-serif" font-weight="900" font-style="italic" font-size="12" letter-spacing="1.5" fill="#f7e08a">CHAMPION</text></svg></div>`
      : ''
  }${LK.bdg.ro.x != null ? medal : ''}${t ? '' : '<div class="pc-paper"></div>'}<div class="pc-in">${img}<div class="pc-photo">${sil}</div>
<div class="pc-name"><div class="pc-n1" style="font-size:${Math.min(2.8, 14 / Math.max(1, c.name.length)).toFixed(2)}em">${esc(c.name)}</div><div class="pc-n2">${esc(c.nick)}</div><div class="pc-n3">${c.sub ? esc(c.sub) : `${ordn(c.rank)} · ${ptsW(c.pts)}`}</div>${!c.sub && c.pwr ? `<div class="pc-pr" title="Club rating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>${c.pwr.r}</div>` : ''}${LK.bdg.ro.x == null ? medal : ''}</div>${t ? '<div class="pc-frame"></div>' : ''}</div>
${gloss}${sparkles}${czStars(c, opt)}${t ? `<div class="pc-sheen" style="--sh:${c.img ? 0.2 : 0.45};animation-delay:${lag}s"></div><div class="pc-shine"></div>` : ''}</div>
<div class="pc-face pc-back" style="${q > 1 ? 'clip-path:' + wearClip(c.name, q, 1) + ';' : ''}border-radius:${r}px;background:${t ? grad(FOIL[t], 50) : '#E4DDCB'}">${q > 0 ? wearHTML(c.name, q, 1) : ''}${gloss}${t ? '' : '<div class="pc-paper"></div>'}<div class="pc-in">${c.img ? `<img class="pc-bimg" src="${esc(c.img)}" alt="" decoding="async" loading="lazy">` : ''}<div class="pc-bk"><div class="pc-bh">${esc(c.name)} <span>${esc(c.season || SEASON)}</span>${c.backNote ? `<em class="pc-note">${esc(c.backNote)}</em>` : ''}</div>${stats}${extra}</div></div>${t ? '<div class="pc-shine"></div>' : ''}</div>
</div></div></button>`;
}
/* card interaction (delegated) */
function applyCard(el, lx, ly, on) {
  const t = +el.dataset.t,
    flip = el.dataset.flip === '1',
    card = el.querySelector('.pc-card');
  if (el._turning) return;
  const ry = on ? ((lx - 50) / 50) * 13 : 0,
    rx = on ? (-(ly - 50) / 50) * 13 : 0;
  card.style.transform = `perspective(1000px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  if (t) el.querySelectorAll('.pc-face').forEach(f => (f.style.background = grad(FOIL[t], lx)));
  const s = el.classList.contains('has-img') ? (on ? 0.55 : 0.16) : t ? (on ? 0.8 : 0.3) : on ? 0.25 : 0.1;
  el.querySelectorAll('.pc-shine').forEach(
    x => (x.style.background = `radial-gradient(circle at ${lx}% ${ly}%, rgba(255,255,255,${s}), transparent 55%)`)
  );
  el.querySelectorAll('.pc-depth').forEach(
    x => (x.style.transform = on ? `scale(1.1) translate(${(-(lx - 50) * 0.019).toFixed(2)}%, ${(-(ly - 50) * 0.0125).toFixed(2)}%)` : '')
  );
  el.querySelectorAll('.foil-a').forEach(x => (x.style.backgroundPosition = on ? `${lx}% ${ly}%` : ''));
  el.querySelectorAll('.pc-spot').forEach(x => {
    x.style.backgroundPosition = `${lx}% ${ly}%, ${100 - lx}% ${100 - ly}%`;
    x.style.opacity = on ? 1 : 0.45;
  });
  el.querySelectorAll('.foil-b').forEach(x => (x.style.backgroundPosition = on ? `${100 - lx}% ${ly}%` : ''));
  // finishes, glitter and varnish follow the tilt; the light sits top left, so tilting towards it lights the foil up
  el.classList.toggle('fx-live', !!on);
  el.style.setProperty('--lx', lx.toFixed(1));
  el.style.setProperty('--ly', ly.toFixed(1));
  el.style.setProperty('--lit', on ? Math.max(0, 1 - Math.hypot(lx - 28, ly - 22) / 85).toFixed(3) : '.5');
  // --tx/--ty: where the light is, -1..1 from the centre; --tilt: how far from flat. They steer the rainbow, glitter, emboss shadows and rim light
  const tx = (lx - 50) / 50, ty = (ly - 50) / 50;
  el.style.setProperty('--tx', tx.toFixed(3));
  el.style.setProperty('--ty', ty.toFixed(3));
  el.style.setProperty('--tilt', on ? Math.min(1, Math.hypot(tx, ty)).toFixed(3) : '0');
}
const FAIRY = { 1: ['#fff6c8', '#f7e08a', '#ffffff'], 2: ['#ffffff', '#e9edf2', '#cfe3ff'], 3: ['#ffd9b5', '#e0a06a', '#ffffff'] };
function burst(el) {
  const t = +el.dataset.t;
  if (!t) return;
  const now = Date.now();
  if (el._fb && now - el._fb < 1800) return;
  el._fb = now;
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('span'),
      ang = Math.random() * Math.PI * 2,
      dist = 40 + Math.random() * 80;
    s.className = 'fairy';
    s.style.cssText = `--x:${10 + Math.random() * 80}%;--y:${10 + Math.random() * 80}%;--s:${9 + Math.random() * 12}px;--c:${FAIRY[t][i % 3]};--dx:${(Math.cos(ang) * dist).toFixed(0)}px;--dy:${(Math.sin(ang) * dist - 30).toFixed(0)}px;--d:${(1.6 + Math.random() * 1.2).toFixed(2)}s;animation-delay:${(Math.random() * 0.5).toFixed(2)}s`;
    el.appendChild(s);
    setTimeout(() => s.remove(), 3500);
  }
}
document.addEventListener('pointermove', e => {
  const sb = e.target.closest && e.target.closest('.slab3d');
  document.querySelectorAll('.slab3d.on').forEach(s => {
    if (s !== sb) {
      s.classList.remove('on');
      s.style.transform = '';
      s.style.setProperty('--gx', '30%');
      const pc = s.querySelector('.slab-f .pcard');
      if (pc) {
        pc.classList.remove('on');
        applyCard(pc, 50, 50, false);
        pc.querySelector('.pc-card').style.transform = '';
      }
    }
  });
  if (sb) {
    const r = sb.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    sb.classList.add('on');
    sb.style.transform = `perspective(900px) rotateY(${((x - 0.5) * 26).toFixed(1)}deg) rotateX(${(-(y - 0.5) * 20).toFixed(1)}deg)`;
    sb.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
    const pc = sb.querySelector('.slab-f .pcard');
    if (pc) {
      pc.classList.add('on');
      applyCard(pc, x * 100, y * 100, true);
      pc.querySelector('.pc-card').style.transform = '';
    }
    return;
  }
  // the card in Home's scene is tilted by the scene itself (05c), not by the pointer
  const el = e.target.closest && !e.target.closest('.cov-slot') && e.target.closest('.pcard');
  if (el && !el.classList.contains('on')) burst(el);
  document.querySelectorAll('.pcard.on').forEach(o => {
    if (o !== el) {
      o.classList.remove('on');
      applyCard(o, 50, 50, false);
    }
  });
  if (!el) return;
  const b = el.getBoundingClientRect();
  el.classList.add('on');
  applyCard(el, ((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100, true);
});
document.addEventListener('click', e => {
  const sb = e.target.closest('.slab3d');
  if (sb) {
    flipSlab(sb);
    return;
  }
  const el = e.target.closest('.pcard');
  if (!el) return;
  if (el.dataset.pop) {
    openCard(el.dataset.pop);
    return;
  }
  if (el.dataset.flip === '1' && e.target.closest('.pile')) {
    el.classList.add('album-on');
    return;
  }
  if (el.classList.contains('album-on')) {
    el.classList.remove('album-on');
    return;
  }
  flipCard(el);
});
function flipSlab(sb) {
  if (sb._turning) return;
  sb._turning = true;
  const inn = sb.querySelector('.slab-in');
  inn.style.transition = 'transform .2s ease-in';
  inn.style.transform = 'perspective(900px) rotateY(90deg)';
  setTimeout(() => {
    sb.classList.toggle('flipped');
    inn.style.transition = 'none';
    inn.style.transform = 'perspective(900px) rotateY(-90deg)';
    void inn.offsetWidth;
    inn.style.transition = 'transform .24s ease-out';
    inn.style.transform = 'perspective(900px) rotateY(0deg)';
    setTimeout(() => {
      sb._turning = false;
    }, 260);
  }, 200);
}
function flipCard(el) {
  if (el._turning) return;
  el._turning = true;
  const card = el.querySelector('.pc-card');
  el.classList.add('flipping', 'turning');
  card.style.transform = 'perspective(1000px) rotateY(90deg)';
  setTimeout(() => {
    el.dataset.flip = el.dataset.flip === '1' ? '0' : '1';
    el.classList.remove('turning');
    card.style.transition = 'none';
    card.style.transform = 'perspective(1000px) rotateY(-90deg)';
    void card.offsetWidth;
    card.style.transition = '';
    el.classList.add('turning2');
    card.style.transform = 'perspective(1000px) rotateY(0deg)';
    setTimeout(() => {
      el.classList.remove('turning2', 'flipping');
      el._turning = false;
    }, 240);
  }, 200);
}
/* The card pop-up. Opening one straight after closing another used to lose it: the old close timer emptied the pop-up
   340 ms later, new card and all. And with the page still moving under the blurred backdrop (the Home scene, the ticker,
   the cards' idle shimmer), the phone re-blurred it every frame. Now a close only clears the card it closed, and the
   page underneath stands still while a card is open (body.card-pop, the scene paused). */
let cardOut = null;
function cardPop(on) {
  document.body.classList.toggle('card-pop', on);
  const h = typeof COV_SCENE !== 'undefined' && COV_SCENE && COV_SCENE.hero;
  h && h.play(!on);
}
// anything else that empties the pop-up (a page change, another pop-up) lets the page move again
BDC_HOOK.on(() => {
  if (document.body.classList.contains('card-pop') && !document.querySelector('#mb:not(.out)')) cardPop(false);
});
function openCard(p) {
  const m = document.getElementById('modal');
  clearTimeout(cardOut);
  m.innerHTML = `<div class="modal" id="mb"><div class="mwrap"><div class="mcard">${cardHTML(cardOf(p), Math.min(300, innerWidth - 60))}${fullBtn(p)}<button class="btn" id="mclose" style="background:#14161C">Close</button></div></div></div>`;
  cardPop(true);
  document.getElementById('mb').onclick = ev => {
    if (ev.target.id === 'mb' || ev.target.id === 'mclose') closeCard();
  };
}

// Escape closes the card pop-up, like every other pop-up
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('mb')) closeCard();
});
function closeCard() {
  const mb = document.getElementById('mb');
  if (!mb || mb.classList.contains('out')) return;
  mb.classList.add('out');
  cardPop(false);
  cardOut = setTimeout(() => mb.remove(), 340);
}
/* tapping the "Tap to flip" words flips the card they sit under (owner, 10 Dec) */
document.addEventListener('click', e => {
  const q = e.target.closest && e.target.closest('.flip-cue');
  if (!q) return;
  const col = q.closest('.pull-col, .plp-col, .pull-w, .plp-w');
  if (!col) return;
  const sb = col.querySelector('.slab3d');
  if (sb) {
    flipSlab(sb);
    return;
  }
  const pc = col.querySelector('.pcard');
  if (pc) flipCard(pc);
});
