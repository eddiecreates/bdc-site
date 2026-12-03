set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# clean, live-data build + zip (player images live on GitHub, not in the zip)
cd "$ROOT" && bash build/build_b.sh
rm -rf workclean && cp -r workb workclean && python3 build/clean.py workclean/index.html 29 && python3 build/tv_build.py workclean/index.html workclean --site && python3 build/remote.py --tv workclean/tv.html
cd workclean/assets && rm -f *-card.jpg *-cut.webp *-outline.png *-foil-mask.png season-logo.webp && cd ../..
rm -f baddarts-club-site.zip && (cd workclean && zip -qr ../baddarts-club-site.zip . -x '.*') && ls -la baddarts-club-site.zip && ls workclean/assets
# publish: the live site is the repo's docs/ folder (GitHub Pages serves it)
CN=""; [ -f ../docs/CNAME ] && CN="$(cat ../docs/CNAME)"
rm -rf ../docs && cp -r workclean ../docs && touch ../docs/.nojekyll && [ -n "$CN" ] && echo "$CN" > ../docs/CNAME || true
echo "docs/ updated"
