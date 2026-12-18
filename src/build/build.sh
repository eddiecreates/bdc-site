#!/bin/bash
# Build and publish baddarts.club. Run from src/:   bash build/build.sh
#   app/ (readable source) -> out/ (joined, minified, version stamped) -> ../docs/ (the live site)
set -e
cd "$(dirname "$0")/.."
[ -d node_modules/esbuild ] || npm install --no-save --silent esbuild@0.24 >/dev/null
python3 build/assemble.py app out
node build/minify.mjs out/index.html out/week.html
python3 build/version_bust.py out
# every script must parse before anything is published
for f in out/*.html; do python3 - "$f" <<'PY'
import re, subprocess, sys
s = open(sys.argv[1]).read(); open('/tmp/_chk.js', 'w').write('\n'.join(re.findall(r'<script>(.*?)</script>', s, re.S)))
r = subprocess.run(['node', '--check', '/tmp/_chk.js'], capture_output=True, text=True)
sys.exit(r.returncode and print(sys.argv[1], r.stderr[:300]) or r.returncode)
PY
done
CN=""; [ -f ../docs/CNAME ] && CN="$(cat ../docs/CNAME)"
rm -f out/test.html   # the test page is private (bdc-inbox) and never published
rm -rf ../docs && cp -r out ../docs && touch ../docs/.nojekyll
[ -n "$CN" ] && echo "$CN" > ../docs/CNAME
# Mat Timer (private page): stamp its build id so open copies update themselves
MT=../docs/assets/mt-r8k2/index.html
[ -f "$MT" ] && python3 -c "import hashlib,sys;p=sys.argv[1];s=open(p).read();h=hashlib.sha1(s.encode()).hexdigest()[:10];open(p,'w').write(s.replace(\"'__BUILD__'\",\"'\"+h+\"'\"))" "$MT"
echo "docs/ updated"
