set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
rm -rf workb
cp -r work workb
python3 build/polish.py workb/index.html
python3 build/remote.py workb/index.html
python3 build/speed.py workb/index.html
python3 build/mixed.py workb/index.html
python3 build/tv_build.py workb/index.html workb --site
python3 build/remote.py --tv workb/tv.html
python3 build/week_skin.py site-week.html workb/week.html
