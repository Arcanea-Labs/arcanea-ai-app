#!/usr/bin/env bash
set -eu
d=scripts/galleries-of-hope/bridge
p=apps/web/public/exhibitions/hope-2126
mkdir -p .bridge-frames
cp "$p"/bridge/??.webp "$p"/{serif,geist}.woff2 score.mp3 .bridge-frames/
remotion render "$d"/film.jsx Bridge "${1:-Bridge.mp4}" --public-dir=.bridge-frames --browser-executable="${BROWSER_EXECUTABLE:-/usr/bin/chromium}" --codec=h264 --crf=17 --concurrency=4 --log=error --overwrite
