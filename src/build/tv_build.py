"""Build TV mode (tv.html) from build/tv_template.html, fed by the site's own data code.
Usage: python3 tv_build.py <site index.html> <out dir>"""
import sys, os, shutil
site, out = sys.argv[1:3]
INSITE = '--site' in sys.argv
S = open(site, encoding='utf-8').read()
a = S.index('const SNAPSHOT = '); b = S.index('function waiting(d)')
data = S[a:b]
assert 'async function loadSheet' in data and 'const SHEET' in data and 'const LIVE' in data
t = open(os.path.join(os.path.dirname(__file__), 'tv_template.html'), encoding='utf-8').read()
assert t.count('/*DATA*/') == 1
t = t.replace('/*DATA*/', data)
os.makedirs(out + '/assets', exist_ok=True)
open(out + '/tv.html', 'w', encoding='utf-8').write(t)
if not INSITE: open(out + '/index.html', 'w', encoding='utf-8').write(t.replace('href="index.html" id="exit"', 'href="#" onclick="return false" id="exit"'))  # preview copy
src = os.path.join(os.path.dirname(site), 'assets')
for f in ([] if INSITE else os.listdir(src)):
    if f.endswith('-cut.webp') or f == 'favicon.png':
        shutil.copy(os.path.join(src, f), out + '/assets/' + f)
print('tv.html built,', len(t) // 1024, 'KB')
