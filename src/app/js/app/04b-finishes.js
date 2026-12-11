/* ---------- finishes: refractor-style materials for card styles (drawn once per finish into a small texture) ---------- */
// pattern, tint, how much rainbow (1 = full), glitter
const FX = {
  holo: { p: 'spiral', t: '#ffc93c', r: 0.06, g: 1 },
  chalk: { p: 'chrome', t: '#a7b0bd', r: 0.08, g: 0 },
  diamond: { p: 'prizm', t: '#ffffff', r: 1, g: 1 },
  glitter: { p: 'shimmer', t: '#c9a6ff', r: 0.35, g: 1 },
  frozen: { p: 'ice', t: '#9fd3ff', r: 0.3, g: 1 },
  mojo: { p: 'mojo', t: '#4ff089', r: 0.3, g: 0 },
  wave: { p: 'wave', t: '#ff4d5e', r: 0.25, g: 0 },
  holofx: { p: 'holo', t: '#ffffff', r: 1, g: 1 },
  disco: { p: 'atomic', t: '#ffab3d', r: 0.3, g: 1 },
  neon: { p: 'refractor', t: '#ffffff', r: 1, g: 1 },
  forge: { p: 'black', t: '#ffffff', r: 0.45, g: 0 },
  molten: { p: 'ice', t: '#ff6a1a', r: 0.06, g: 0, glow: 1 }
};
const FX_TEX = {};
function fxTex(k) {
  if (FX_TEX[k]) return FX_TEX[k];
  const F = FX[k], W = 300, H = 420, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const hsv = (h, s, v) => { const f = n => { const k2 = (n + h * 6) % 6; return v - v * s * Math.max(0, Math.min(k2, 4 - k2, 1)); }; return [f(5), f(3), f(1)]; };
  const tc = [1, 3, 5].map(i => parseInt(F.t.slice(i, i + 2), 16) / 255);
  const vor = (u, v) => { const gx = Math.floor(u), gy = Math.floor(v); let m1 = 9, m2 = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = gx + i, cy = gy + j, px = cx + hash(cx, cy), py = cy + hash(cx + 7, cy + 7), dd = (px - u) ** 2 + (py - v) ** 2; if (dd < m1) { m2 = m1; m1 = dd; id = hash(cx * 3.1, cy * 1.7); } else if (dd < m2) m2 = dd; } return [id, Math.sqrt(m2) - Math.sqrt(m1)]; };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const u = px / W, v = py / H, cx = u - 0.5, cy = v - 0.45, r = Math.hypot(cx, cy * 1.4), a = Math.atan2(cy, cx);
    let hue = 0, val = 0.75, line = 0;
    switch (F.p) {
      case 'refractor': case 'black': hue = a / 6.283 + r * 1.2; val = 0.55 + 0.45 * Math.sin(a * 260); break;
      case 'prizm': { const id = Math.floor((a / 6.283) * 24 + 12) + Math.floor(r * 7) * 31; hue = hash(id, 1); val = 0.62 + 0.38 * hash(id, 2); break; }
      case 'ice': { const [id, e] = vor(u * 9, v * 12.6); hue = id; val = 0.45 + 0.5 * hash(id * 9, 3); line = e < 0.04 ? 1 - e / 0.04 : 0; break; }
      case 'wave': val = 0.5 + 0.5 * Math.sin(v * 130 + Math.sin(u * 9 + v * 3) * 6); hue = Math.sin(u * 6) * 0.25 + v; break;
      case 'mojo': val = 0.5 + 0.5 * Math.sin(r * 420); hue = r * 2.5; break;
      case 'atomic': { const qx = u * 26, qy = v * 36.4, fx = qx - Math.floor(qx) - 0.5, fy = qy - Math.floor(qy) - 0.5, dd = Math.hypot(fx, fy); val = dd < 0.32 ? 0.95 - dd : 0.35; line = dd > 0.3 && dd < 0.38 ? 1 : 0; hue = hash(Math.floor(qx), Math.floor(qy)) * 0.3 + u; break; }
      case 'shimmer': val = 0.45 + 0.55 * Math.pow(hash(px, py), 6); hue = v * 0.6; break;
      case 'spiral': { const s = a + Math.log(r + 0.02) * 6; val = 0.55 + 0.45 * Math.sin(s * 14); hue = s * 0.08; break; }
      case 'holo': hue = u * 1.7 + v + 0.06 * Math.sin(v * 40); val = 0.62 + 0.38 * Math.sin(u * 320) * Math.sin(v * 320); break;
      case 'chrome': val = 0.08 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(v * 9 + Math.sin(u * 4) * 1.4), 3); hue = v; break;
    }
    const rb = hsv(((hue % 1) + 1) % 1, 0.6, 1);
    let col = [0, 1, 2].map(i => { const tint = tc[i] * (0.25 + val * 0.9); const rain = rb[i] * (0.35 + val * 0.65); return tint * (1 - F.r) + rain * F.r; });
    if (F.p === 'black') col = col.map(q => q * 0.22 + 0.03);
    if (F.glow) col = col.map((q, i) => q * 0.55 + line * [1, 0.55, 0.15][i]);
    else col = col.map((q, i) => q + line * tc[i] * 0.6);
    const o = (py * W + px) * 4; d[o] = Math.min(255, col[0] * 255); d[o + 1] = Math.min(255, col[1] * 255); d[o + 2] = Math.min(255, col[2] * 255); d[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return (FX_TEX[k] = c.toDataURL('image/jpeg', 0.86));
}
function fxHTML(k, name) {
  const F = FX[k], R = czRng(czHash(name + k));
  const glit = F.g ? `<svg viewBox="0 0 100 140" preserveAspectRatio="none" class="fx-g">${Array.from({ length: 14 }, () => { const x = R() * 100, y = R() * 140, z = 1.2 + R() * 2.6; return `<path class="gtw" style="--k:${(R() * 6.283).toFixed(2)};--kx:${(4 + R() * 5).toFixed(1)};--ky:${(3 + R() * 5).toFixed(1)};animation-delay:-${(R() * 3).toFixed(1)}s;animation-duration:${(1.6 + R() * 1.8).toFixed(1)}s" d="M${x.toFixed(1)} ${(y - z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y + z).toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${(x - z).toFixed(1)} ${y.toFixed(1)}Q${x.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${(y - z).toFixed(1)}Z"/>`; }).join('')}</svg>` : '';
  return `<i class="fx${F.r > 0.5 ? ' rb' : ''}" style="background-image:url(${fxTex(k)});--rb:${F.r}"></i><i class="fx-sh${F.r > 0.5 ? ' rb' : ''}" style="--ft:${F.t}"></i>${glit}`;
}
