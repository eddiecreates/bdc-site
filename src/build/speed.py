"""Speed + phone layer (runs last on the site page, after remote.py):
- skeleton screen instead of the loading ring
- instant repeat visits: draw from the last saved data at once, refresh from the sheet in the background
- players.json fetched alongside the sheet, not after it
- light WebP card photos (big for cards, small for avatars), async image decoding
- phone tabs pinned to the bottom of the screen
usage: speed.py workb/index.html"""
import re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()

def rep(a, b, count=1):
    global s
    n = s.count(a)
    assert n == count, (n, a[:120])
    s = s.replace(a, b)

# ---------- 1. skeleton screen ----------
i = s.index('<div class="boot-ld"'); j = s.index('</div>', s.index('</svg>', i)) + 6
row = '<div class="sk-row"><i class="sk-b sk-n"></i><i class="sk-b sk-av"></i><i class="sk-b sk-nm"></i><i class="sk-b sk-pt"></i></div>'
SK = ('<div class="sk" aria-busy="true" aria-label="Loading the latest results">'
      '<div class="sk-hero"><div class="sk-l"><i class="sk-b sk-k"></i><i class="sk-b sk-big"></i><i class="sk-b sk-h"></i><i class="sk-b sk-h2"></i>'
      '<div class="sk-tks"><i class="sk-b sk-tk"></i><i class="sk-b sk-tk"></i><i class="sk-b sk-tk"></i></div></div>'
      '<i class="sk-b sk-card"></i></div>'
      '<div class="sk-pan"><i class="sk-b sk-pt2"></i>' + row * 6 + '</div></div>')
s = s[:i] + SK + s[j:]
rep('</style>', """/* skeleton screen (shown until the first data arrives) */
.boot .brand{visibility:visible!important}
.sk{padding:28px 0 40px;display:flex;flex-direction:column;gap:28px}
.sk-b{display:block;border-radius:10px;background:#1a1f29;background:linear-gradient(100deg,#171b24 30%,#232a37 50%,#171b24 70%) 0 0/300% 100%;animation:skw 1.3s linear infinite}
@keyframes skw{from{background-position:100% 0}to{background-position:0 0}}
@media(prefers-reduced-motion:reduce){.sk-b{animation:none}}
.sk-hero{display:flex;gap:32px;align-items:center}
.sk-l{flex:1;display:flex;flex-direction:column;gap:14px;min-width:0}
.sk-k{width:140px;height:14px}.sk-big{width:min(420px,80%);height:96px;border-radius:14px}.sk-h{width:90%;height:22px}.sk-h2{width:60%;height:22px}
.sk-tks{display:flex;gap:14px;margin-top:10px}.sk-tk{flex:1;height:84px;border-radius:14px}
.sk-card{flex:none;width:230px;height:322px;border-radius:16px}
.sk-pan{border:1px solid var(--pan-b,#232833);border-radius:var(--r1,18px);padding:22px;display:flex;flex-direction:column;gap:14px}
.sk-pt2{width:160px;height:26px;margin-bottom:6px}
.sk-row{display:flex;align-items:center;gap:12px}.sk-n{width:22px;height:16px}.sk-av{width:34px;height:48px;border-radius:6px}.sk-nm{flex:1;height:16px;max-width:260px}.sk-pt{width:46px;height:16px;margin-left:auto}
@media(max-width:560px){
.sk{padding-top:14px;gap:22px}
.sk-hero{display:grid;grid-template-columns:44% 1fr;gap:16px 14px}
.sk-l{display:contents}.sk-k{grid-column:1/-1;width:120px}.sk-big{grid-column:1/-1;height:64px;width:85%}.sk-h,.sk-h2{display:none}
.sk-card{grid-column:1;grid-row:3;width:100%;max-width:170px;height:auto;aspect-ratio:1/1.4}
.sk-tks{grid-column:2;grid-row:3;flex-direction:column;margin:0;align-self:center;gap:12px}.sk-tk{flex:none;height:64px}
.sk-pan{padding:16px 12px}
}
</style>""")

# ---------- 2. boot: cache first, refresh behind, everything in parallel ----------
a = s.index('async function boot() {'); b = s.index('\n  app(d);\n}', a) + len('\n  app(d);\n}')
old = s[a:b]
m = re.search(r"\{ const st = document\.createElement\('style'\); st\.textContent = (ASSET_KEYS\.filter.*?); document\.head\.appendChild\(st\); \}", old)
assert m, 'mask css line'
MASKS = m.group(1)
BOOT = r"""async function boot() {
  const T0 = Date.now(), CK = 'darts_cache', KK = 'bdc_keys';
  const getLS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const setLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* players.json (which players have photos) loads alongside the sheet */
  const keysP = (async () => { try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000); const r = await fetch(IMG_BASE + 'players.json', { cache: 'no-cache', signal: ctl.signal }); clearTimeout(t);
    if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.players) && j.players.length) return j.players.map(String); } } catch (e) {} return null; })();
  const keysNow = (k => Array.isArray(k) && k.length ? k : null)(getLS(KK));
  /* the sheet gets 15 seconds; after that we use the last saved results (with a note) or offer Try again */
  const sheet = () => Promise.race([loadSheet(SHEET), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
  const save = d => { setLS(CK, d); setLS(CK + '_t', Date.now()); };
  const start = (d, keys) => { if (keys) ASSET_KEYS = keys;
    { const st = document.createElement('style'); st.textContent = """ + MASKS + r"""; document.head.appendChild(st); }
    if (d.history) Object.assign(HISTORY, d.history); app(d); };
  if (!LIVE) { const d = demoData(), k = await keysP; if (!d || !d.nights) { waiting(d); return; } start(d, k || keysNow); return; }
  const cached = getLS(CK);
  if (cached && cached.nights && keysNow) {
    /* repeat visit: draw straight away from the last saved data, then check the sheet behind the scenes */
    start(cached, keysNow);
    try {
      const [d, k] = await Promise.all([sheet(), keysP]);
      const keys = k || keysNow, same = JSON.stringify(d) === JSON.stringify(cached) && JSON.stringify(keys) === JSON.stringify(keysNow);
      save(d); setLS(KK, keys);
      if (!same) bdcFresh(T0);
    } catch (e) { bdcStale(getLS(CK + '_t')); }
    return;
  }
  /* first visit: the skeleton shows while the sheet and players.json load together */
  let d = null, k = null;
  try { [d, k] = await Promise.all([sheet(), keysP]); save(d); if (k) setLS(KK, k); }
  catch (e) { console.warn('Sheet load failed', e); d = cached && cached.nights ? cached : null; k = await keysP;
    if (d) setTimeout(() => bdcStale(getLS(CK + '_t')), 800);
    else { const a = document.getElementById('app'); if (a) { a.innerHTML = '<section class="ld-err"><h1 class="pg-t">Results won\'t load</h1><p>The results sheet isn\'t answering right now. It\'s usually back in a minute.</p><button type="button" class="btn" onclick="location.reload()">Try again</button></section>'; return; } } }
  if (!d || !d.nights) { waiting(d); return; }
  start(d, k || keysNow);
}
/* the sheet didn't answer: say how old the results on screen are, and offer another go */
function bdcStale(t) {
  if (document.getElementById('bdcold')) return;
  const m = t ? Math.round((Date.now() - t) / 60000) : null;
  const ago = m == null ? 'earlier' : m < 2 ? 'just now' : m < 60 ? m + ' minutes ago' : m < 1440 ? Math.round(m / 60) + ' hour' + (Math.round(m / 60) === 1 ? '' : 's') + ' ago' : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const el = document.createElement('div'); el.className = 'toast in'; el.id = 'bdcold'; el.setAttribute('role', 'status');
  el.innerHTML = '<div><b>Last updated ' + ago + '</b>Couldn\'t reach the results sheet. Tap to try again</div><button aria-label="Try again">↻</button>';
  el.onclick = () => location.reload(); document.body.appendChild(el);
}
/* newer data arrived after a cached draw: swap it in quietly if the visitor has only just arrived, otherwise offer it */
function bdcFresh(T0) {
  const busy = document.querySelector('.modal,.pull,.wx,.fp,.phm,.pin-ov,.me-menu,[aria-modal="true"]');
  let tried = ''; try { tried = sessionStorage.getItem('bdc_fresh') || ''; } catch (e) {}
  if (!busy && Date.now() - T0 < 8000 && !tried) { try { sessionStorage.setItem('bdc_fresh', '1'); } catch (e) {} location.reload(); return; }
  if (document.getElementById('bdcnew')) return;
  const t = document.createElement('div'); t.className = 'toast in'; t.id = 'bdcnew';
  t.innerHTML = '<div><b>New results are in</b>Tap to update</div><button aria-label="Update">↻</button>';
  t.onclick = () => location.reload(); document.body.appendChild(t);
}"""
s = s[:a] + BOOT + s[b:]

# ---------- 3. light card photos ----------
rep("img: `${IMG_BASE}players/${k}-card.jpg`,", "img: `${IMG_BASE}players/${k}-card.webp`, sm: `${IMG_BASE}players/${k}-card-sm.webp`,")
rep("{ img: `${IMG_BASE}players/${ck}-card.jpg`,", "{ img: `${IMG_BASE}players/${ck}-card.webp`, sm: `${IMG_BASE}players/${ck}-card-sm.webp`,")
# small avatars (lists, mini cards, compare...) use the small copy; full cards keep the big one
n0 = len(re.findall(r'IMAGES\[([\w.]+)\]\.img\}"', s))
s = re.sub(r'IMAGES\[([\w.]+)\]\.img\}"', r'IMAGES[\1].sm}" loading="lazy" decoding="async"', s)
s = s.replace('loading="lazy" decoding="async" alt="" loading="lazy">', 'loading="lazy" decoding="async" alt="">')
assert n0 >= 8, n0
# card photos decode off the main thread
rep('<img class="pc-img" src="${esc(c.img)}" alt="">', '<img class="pc-img" src="${esc(c.img)}" alt="" decoding="async">', 2)
rep('<img class="pc-bimg" src="${esc(c.img)}" alt="">', '<img class="pc-bimg" src="${esc(c.img)}" alt="" decoding="async" loading="lazy">')
# start fetching fonts/images hosts early
rep('<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://eddiecreates.github.io" crossorigin><link rel="preconnect" href="https://docs.google.com">')

# ---------- 4. phone tabs at the bottom ----------
rep('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
rep('</style>', 'header{padding-top:env(safe-area-inset-top)}\n/* iPhone renders gradient-clipped text blurry inside the frosted header: plain sharp white on phones */\n@media(max-width:760px){.bdc-dc{background:none!important;color:#fff!important;-webkit-text-fill-color:#fff!important;animation:none!important}}\n</style>')
i = s.index('<div class="tabbar" id="tabbar"'); j = s.index('</div>', i) + 6
bar = s[i:j]; s = s[:i] + s[j:]
rep('</header>', '</header>' + bar)
rep('</style>', """/* phone: tabs pinned to the bottom of the screen */
@media(max-width:760px){
body .tabbar,body.mini .tabbar{position:fixed;left:0;right:0;bottom:0;z-index:50;order:0;width:auto;margin:0;flex:none;display:flex;gap:2px;
  padding:6px 6px max(18px, calc(env(safe-area-inset-bottom) + 10px));background:rgba(9,12,19,.9);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);border-top:1px solid var(--pan-b,#232833)}
body .tabbar a,body.mini .tabbar a{min-height:48px!important;padding:6px 0 5px!important;gap:4px!important;font-size:10px!important;letter-spacing:.02em!important}
body .tabbar a svg,body.mini .tabbar a svg{width:22px!important;height:22px!important}
body{padding-bottom:calc(86px + env(safe-area-inset-bottom))}
.demo-bar{bottom:calc(94px + env(safe-area-inset-bottom))!important}
#bdcnew{top:auto;bottom:calc(98px + env(safe-area-inset-bottom))}
}
</style>""")

open(p, 'w', encoding='utf-8').write(s)
print('speed layer applied')
