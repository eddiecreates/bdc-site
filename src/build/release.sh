set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# clean, live-data build (player images live on GitHub) published to ../docs
cd "$ROOT"
bash build/build_b.sh
rm -rf workclean
cp -r workb workclean
python3 build/clean.py workclean/index.html 29
rm -f workclean/assets/*-card.jpg workclean/assets/*-cut.webp workclean/assets/*-outline.png workclean/assets/*-foil-mask.png workclean/assets/season-logo.webp
python3 build/version_bust.py workclean
# hidden test page with dummy data (baddarts.club/test.html); refresh its data with: node sim/testscen.js
[ -f sim/test_scen.json ] && python3 build/mktest.py workclean sim/test_scen.json
# sanity checks before publishing: the design layer and live-data switch must be present
grep -q "function seasonReview" workclean/index.html
grep -q "github" workclean/index.html
for f in index week test; do [ -f "workclean/$f.html" ] || continue; python3 - "workclean/$f.html" <<'PY'
import re, subprocess, sys
s = open(sys.argv[1]).read(); open('/tmp/_chk.js', 'w').write('\n'.join(re.findall(r'<script>(.*?)</script>', s, re.S)))
r = subprocess.run(['node', '--check', '/tmp/_chk.js'], capture_output=True, text=True)
sys.exit(r.returncode and print(sys.argv[1], r.stderr[:300]) or r.returncode)
PY
done
# publish: the live site is the repo's docs/ folder (GitHub Pages serves it)
CN=""; [ -f ../docs/CNAME ] && CN="$(cat ../docs/CNAME)"
rm -rf ../docs
cp -r workclean ../docs
touch ../docs/.nojekyll
if [ -n "$CN" ]; then echo "$CN" > ../docs/CNAME; fi
echo "docs/ updated"
