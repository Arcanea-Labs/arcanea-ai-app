#!/usr/bin/env bash
# One collection through the sellable-asset pipeline.
#   scripts/asset-pipeline/run.sh <source_dir> <collection_slug> [brand]
# score -> upscale x4 (Real-ESRGAN) -> derivatives + manifest -> optional R2 upload.
# Masters land in the PRIVATE bucket; nothing here makes an image public or sellable.
set -euo pipefail
SRC=${1:?source dir}; SLUG=${2:?collection slug}; BRAND=${3:-arcanea}
HERE=$(cd "$(dirname "$0")" && pwd)
WORK=${WORK:-$HOME/.cache/asset-pipeline/$BRAND/$SLUG}
MODEL=${MODEL:-$HOME/.cache/asset-pipeline/RealESRGAN_x4plus.pth}
PY=${PY:-python3}
mkdir -p "$WORK"
[ -f "$MODEL" ] || curl -fsSL -o "$MODEL" https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
"$PY" "$HERE/score.py" "$WORK/scores.json" "$SRC"
# Only clean images (print-ready or reprocess) are upscaled.
mapfile -t PICK < <("$PY" -c "import json,sys,os;d=json.load(open('$WORK/scores.json'));base=os.path.dirname(os.path.abspath('$SRC'.rstrip('/')));[print(os.path.join(base,f['path'])) for f in d['files'] if f['tier']=='reprocess']")
[ ${#PICK[@]} -gt 0 ] && "$PY" "$HERE/upscale.py" "$MODEL" "$WORK/masters" "${PICK[@]}"
BRAND=$BRAND "$PY" "$HERE/derive.py" "$WORK/masters" "$WORK/out" "$SRC" "$SLUG"
if [ "${UPLOAD:-0}" = 1 ]; then
  for f in "$WORK"/masters/*@4x.png; do
    npx wrangler r2 object put "starlight-media-private/masters/$BRAND/$SLUG/$(basename "$f")" --file "$f" --remote
  done
fi
echo "manifest: $WORK/out/manifest.json"
