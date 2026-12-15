#!/usr/bin/env bash
# Renders the share image (Open Graph / Twitter card) from its SVG source.
# Uses the Chromium already on the machine; no npm dependency.
# Set CHROME_PATH to override the default Chromium path (/opt/pw-browsers/chromium).
# Run from anywhere: bash scripts/share-image/render.sh
# Output: public/share-image.png, 1200x630.
set -euo pipefail

cd "$(dirname "$0")/../.."

"${CHROME_PATH:-/opt/pw-browsers/chromium}" --headless=new --no-sandbox --hide-scrollbars \
  --window-size=1200,630 --screenshot=public/share-image.png \
  "file://$PWD/scripts/share-image/share-image.svg"

file public/share-image.png
