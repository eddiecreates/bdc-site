set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" && rm -rf worktv && cp -r work worktv && python3 build/tvskin.py worktv/index.html
