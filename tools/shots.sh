#!/usr/bin/env bash
# Renders the demo's named viewpoints to out/shots/<view>.png in headless Chromium (software WebGL, no GPU needed).
#   bash tools/shots.sh                 tahrir, corniche, citadel, home and giza
#   bash tools/shots.sh tahrir citadel  only these
# Needs Node 20+ and network access the first time (installs Playwright into ~/.cache/cairo-map-pw).
set -euo pipefail
cd "$(dirname "$0")/.."
PWDIR="${CAIRO_MAP_PW:-$HOME/.cache/cairo-map-pw}"
[ -d "$PWDIR/node_modules/playwright" ] || npm i --prefix "$PWDIR" --no-audit --no-fund playwright@1.49.1 >/dev/null
"$PWDIR/node_modules/.bin/playwright" install --with-deps chromium >/dev/null 2>&1 || "$PWDIR/node_modules/.bin/playwright" install chromium >/dev/null
PORT=${PORT:-8099} node demo/serve.mjs >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
NODE_PATH="$PWDIR/node_modules" node tools/shots.mjs "http://127.0.0.1:${PORT:-8099}/demo/" out/shots "$@"
