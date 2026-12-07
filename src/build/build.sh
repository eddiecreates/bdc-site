#!/bin/bash
# Build and publish baddarts.club. Run from src/:   bash build/build.sh
#   app/ (readable source) -> out/ (joined, test page, minified, version stamped) -> ../docs/ (the live site)
set -e
cd "$(dirname "$0")/.."
[ -d node_modules/esbuild ] || npm install --no-save --silent esbuild@0.24 >/dev/null
python3 build/assemble.py app out
# hidden test page with dummy data (baddarts.club/test.html); refresh its data with: node sim/testscen.js
[ -f sim/test_scen.json ] && python3 build/mktest.py out sim/test_scen.json
node build/minify.mjs out/index.html out/week.html $( [ -f out/test.html ] && echo out/test.html )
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
rm -rf ../docs && cp -r out ../docs && touch ../docs/.nojekyll
[ -n "$CN" ] && echo "$CN" > ../docs/CNAME
echo "docs/ updated"
