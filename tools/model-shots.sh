#!/usr/bin/env bash
# Renders named views of one model alone, from <model dir>/views.json, to out/model/<view>.png (software WebGL).
#   bash tools/model-shots.sh models/citadel/parts.json             every view
#   bash tools/model-shots.sh models/citadel/parts.json minaret     only this one
set -euo pipefail
cd "$(dirname "$0")/.."
FILE=${1:?usage: model-shots.sh <parts.json> [view...]}
shift
PWDIR="${CAIRO_MAP_PW:-$HOME/.cache/cairo-map-pw}"
[ -d "$PWDIR/node_modules/playwright" ] || npm i --prefix "$PWDIR" --no-audit --no-fund playwright@1.49.1 >/dev/null
"$PWDIR/node_modules/.bin/playwright" install --with-deps chromium >/dev/null 2>&1 || "$PWDIR/node_modules/.bin/playwright" install chromium >/dev/null
PORT=${PORT:-8098} node demo/serve.mjs >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
NODE_PATH="$PWDIR/node_modules" node tools/model-shots.mjs "http://127.0.0.1:${PORT:-8098}/demo/model.html" "$FILE" out/model "$@"
