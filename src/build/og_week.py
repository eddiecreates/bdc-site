#!/usr/bin/env python3
"""Make the weekly link-preview image (bdc-assets/og/latest.jpg) with the same drawing code as the site's
Share the week button.

usage: og_week.py BDC_ASSETS WEEK.json
WEEK.json: {"season": "GGPWDC", "total": 32, "n": 30, "head": "Jai wins week 30", "moment": "...",
            "nicks": {"Jai": "The Bathtub"}, "key": "jai",
            "r": [{"p": "Jai", "f": 1, "tot": 5}, ...], "table": [{"name": "Eddie", "pts": 84}, ...]}
Then push bdc-assets. Shared links carry ?w=N, so WhatsApp fetches the new preview."""
import base64, json, os, sys
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__))
assets, wk = sys.argv[1], json.load(open(sys.argv[2]))
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
fonts = [('Kanit', '900', 'italic', 'kanit-latin-900-italic'), ('Kanit', '800', 'italic', 'kanit-latin-800-italic'),
         ('Kanit', '700', 'italic', 'kanit-latin-700-italic'), ('Kanit', '600', 'italic', 'kanit-latin-600-italic'),
         ('Barlow Condensed', '700', 'normal', 'barlow-condensed-latin-700-normal'),
         ('Barlow Condensed', '800', 'normal', 'barlow-condensed-latin-800-normal'), ('Inter', '500', 'normal', 'inter-latin-500-normal')]
css = ''.join(f"@font-face{{font-family:'{f}';font-weight:{w};font-style:{s};src:url(data:font/woff2;base64,{b64(os.path.join(D, 'fonts', n + '.woff2'))})}}" for f, w, s, n in fonts)
card = os.path.join(assets, 'players', wk['key'] + '-card.webp')
img = 'data:image/webp;base64,' + b64(card) if os.path.exists(card) else ''
win = sorted(wk['r'], key=lambda r: r['f'])[0]['p']
js = open(os.path.join(D, '..', 'app', 'js', 'app', '11-share-week.js'), encoding='utf-8').read().split('async function shareWeek')[0]  # the site's own drawing code
# Resolve raw season colours through the same palette as the homepage.
theme = open(os.path.join(D, '..', 'app', 'js', 'app', '05b-clubhouse.js'), encoding='utf-8').read().split('function clubVerdict')[0]
art = ['data:image/svg+xml;base64,' + b64(os.path.join(D, '..', 'app','assets','club', name + '.svg')) for name in ['Bodge-Yellow','BDC-Long-Yellow']]
acc = wk.get('acc') or '#D9B64E'
html = f"""<!doctype html><style>{css}:root{{--acc:var(--season-tone)}}</style><script>
{theme}
clubTheme({json.dumps({'acc':acc,'seasonNo':wk.get('seasonNo',1)})});
globalThis.BDC_SHARE_ART={json.dumps(art)};
const L = {json.dumps({'nights': [{'n': wk['n'], 'head': wk['head'], 'moment': wk.get('moment', ''), 'r': wk['r']}], 'season': wk['season'], 'total': wk['total'], 'nicks': wk.get('nicks', {})})};
const SEASON = L.season, IMAGES = {{ {json.dumps(win)}: {{ img: {json.dumps(img)} }} }}, TABLE = {json.dumps(wk['table'])};
const tableAt = () => TABLE;
{js}
</script>"""
out = os.path.join(assets, 'og'); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None); pg = b.new_page(); pg.set_content(html)
    url = pg.evaluate(f"(async () => (await drawWeek({wk['n']}, 'og')).toDataURL('image/jpeg', .88))()")
    b.close()
open(os.path.join(out, 'latest.jpg'), 'wb').write(base64.b64decode(url.split(',', 1)[1]))
print('og image written', os.path.join(out, 'latest.jpg'))
