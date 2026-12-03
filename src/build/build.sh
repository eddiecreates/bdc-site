set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" && rm -rf work && cp -r site work && python3 build/patch.py work/index.html && python3 build/compress.py work && du -sh work
cp $ROOT/site-week.html $ROOT/work/week.html
sed -i 's/"name": "Darts league"/"name": "Bad Darts Club"/; s/"short_name": "Darts"/"short_name": "Bad Darts"/' $ROOT/work/manifest.webmanifest
cp $ROOT/og/og.jpg $ROOT/work/assets/og.jpg
cp $ROOT/og/favicon.png $ROOT/work/assets/favicon.png
cp $ROOT/og/icon-512.png $ROOT/og/icon-192.png $ROOT/og/apple-touch-icon.png $ROOT/work/assets/
