"""Point every player image and season badge at the GitHub image folder.
usage: remote.py index.html   |   remote.py --tv tv.html"""
import sys, re
BASE = 'https://eddiecreates.github.io/bdc-assets/'
tv = sys.argv[1] == '--tv'; p = sys.argv[-1]; s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c >= n, (a, c); s = s.replace(a, b)
if not tv:
    # base + live list of players who have pictures (players.json in the GitHub folder)
    rep("const ASSET_KEYS = [", "const IMG_BASE = '" + BASE + "';\nlet ASSET_KEYS = [")
    # static CSS masks for the original players
    s = re.sub(r'url\(assets/([a-z0-9_-]+-(?:outline|foil-mask)\.png)\)', r'url(' + BASE + r'players/\1)', s)
    rep("img: `assets/${k}-card.jpg`", "img: `${IMG_BASE}players/${k}-card.jpg`")
    rep('src="assets/${CUT[', 'src="${IMG_BASE}players/${CUT[', 3)
    # sharper full-size cut-outs where they exist (falls back to the small one)
    s = re.sub(r'(src="\$\{IMG_BASE\}players/\$\{CUT\[[^\]]+\]\})-cut\.webp"', lambda m: m.group(1) + '-cut-hd.webp" onerror="this.onerror=null;this.src=this.src.replace(\'-cut-hd\',\'-cut\')"', s)
    rep("--m:url(assets/${esc(c.maskCls.slice(3))}-foil-mask.png)", "--m:url(${IMG_BASE}players/${esc(c.maskCls.slice(3))}-foil-mask.png)")
    s = s.replace("'assets/season-logo.webp'", "IMG_BASE + 'seasons/ggpwdc-logo.webp'")
    s = s.replace('"assets/season-logo.webp"', '"' + BASE + 'seasons/ggpwdc-logo.webp"')
    rep("logo: r['Logo file'] ? 'assets/' + r['Logo file'] : false,", "logo: r['Logo file'] ? (/^https?:/.test(r['Logo file']) ? r['Logo file'] : '" + BASE + "seasons/' + r['Logo file'].trim()) : false,")
    # boot: fetch players.json alongside the sheet; add mask CSS for any player not baked in
    rep("  if (!d || !d.nights) { waiting(d); return; }\n",
        """  if (!d || !d.nights) { waiting(d); return; }
  try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000); const r = await fetch(IMG_BASE + 'players.json', { cache: 'no-cache', signal: ctl.signal }); clearTimeout(t);
    if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.players) && j.players.length) { ASSET_KEYS = j.players.map(String); try { localStorage.setItem('bdc_keys', JSON.stringify(ASSET_KEYS)); } catch (e) {} } } }
  catch (e) { try { const c = JSON.parse(localStorage.getItem('bdc_keys') || 'null'); if (Array.isArray(c) && c.length) ASSET_KEYS = c; } catch (x) {} }
  { const st = document.createElement('style'); st.textContent = ASSET_KEYS.filter(k => /^[a-z0-9_-]+$/i.test(k)).map(k => `.pl-${k}{-webkit-mask-image:url(${IMG_BASE}players/${k}-outline.png);mask-image:url(${IMG_BASE}players/${k}-outline.png)}.pm-${k}{-webkit-mask-image:url(${IMG_BASE}players/${k}-foil-mask.png);mask-image:url(${IMG_BASE}players/${k}-foil-mask.png)}`).join(''); document.head.appendChild(st); }
""")
else:
    s = s.replace("const cut = p => K[p] ? `assets/${K[p]}-cut.webp` : NONE;", "const cut = p => K[p] ? `" + BASE + "players/${K[p]}-cut-hd.webp` : NONE;\n  document.addEventListener('error', e => { const t = e.target; if (!t || t.tagName !== 'IMG' || t.src === NONE) return; t.src = /-cut-hd\\.webp$/.test(t.src) ? t.src.replace('-cut-hd.webp', '-cut.webp') : NONE; }, true);")
    s = s.replace('"assets/season-logo.webp"', '"' + BASE + 'seasons/ggpwdc-logo.webp"').replace("'assets/season-logo.webp'", "'" + BASE + "seasons/ggpwdc-logo.webp'")
    s = s.replace("logo: r['Logo file'] ? 'assets/' + r['Logo file'] : false,", "logo: r['Logo file'] ? (/^https?:/.test(r['Logo file']) ? r['Logo file'] : '" + BASE + "seasons/' + r['Logo file'].trim()) : false,")
    assert BASE + 'players/' in s
open(p, 'w', encoding='utf-8').write(s)
left = [m for m in re.findall(r'assets/[^\'"` )]+', s) if not re.search(r'(favicon|icon-|apple-touch|og\.jpg)', m)]
print(p, 'remote images ok', 'LEFT:', left[:5])
