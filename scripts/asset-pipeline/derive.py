#!/usr/bin/env python3
"""Turn upscaled masters into sale + web derivatives and an edition manifest.

usage: derive.py MASTERS_DIR OUT_DIR SOURCE_DIR COLLECTION_SLUG

For every <stem>@4x.png master:
  OUT/web/<stem>-2048.webp   long edge 2048, q90  (gallery, product page)
  OUT/web/<stem>-1200.jpg    long edge 1200, q86  (OG / social, Satori-safe)
  OUT/manifest.json          sha256 of source + master + derivatives, pixel sizes,
                             print sizes at 300/150 dpi, R2 keys to upload to.
The master itself is never recompressed. R2 layout (private bucket):
  masters/<brand>/<collection>/<stem>@4x.png
"""
import hashlib, json, os, sys
from PIL import Image

masters, out, src, slug = sys.argv[1:5]
brand = os.environ.get("BRAND", "arcanea")
os.makedirs(os.path.join(out, "web"), exist_ok=True)


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def size(p):
    with Image.open(p) as im:
        return list(im.size)


def fit(im, edge):
    w, h = im.size
    s = edge / max(w, h)
    return im.resize((round(w * s), round(h * s)), Image.LANCZOS) if s < 1 else im


items = []
for fn in sorted(os.listdir(masters)):
    if not fn.endswith("@4x.png"):
        continue
    stem = fn[: -len("@4x.png")]
    mp = os.path.join(masters, fn)
    with Image.open(mp) as raw:
        im = raw.convert("RGB")
    w, h = im.size
    webp = os.path.join(out, "web", f"{stem}-2048.webp")
    jpg = os.path.join(out, "web", f"{stem}-1200.jpg")
    fit(im, 2048).save(webp, quality=90, method=6)
    fit(im, 1200).save(jpg, quality=86, optimize=True, progressive=True)
    srcp = next((os.path.join(src, f) for f in os.listdir(src) if os.path.splitext(f)[0] == stem), None)
    items.append({
        "id": f"{brand}/{slug}/{stem}",
        "source": {"file": os.path.basename(srcp) if srcp else None, "sha256": sha(srcp) if srcp else None,
                   "size": size(srcp) if srcp else None},
        "master": {"file": fn, "sha256": sha(mp), "size": [w, h], "bytes": os.path.getsize(mp),
                   "r2_key": f"masters/{brand}/{slug}/{fn}"},
        "print_cm_300dpi": [round(w / 300 * 2.54, 1), round(h / 300 * 2.54, 1)],
        "print_cm_150dpi": [round(w / 150 * 2.54, 1), round(h / 150 * 2.54, 1)],
        "derivatives": [{"file": os.path.relpath(p, out), "sha256": sha(p), "size": size(p)}
                        for p in (webp, jpg)],
        "method": os.environ.get("METHOD", "Real-ESRGAN x4plus, tiled, CPU; no generative detail"),
        "rights": os.environ.get("RIGHTS", "original-generation; all rights reserved; sale not yet approved"),
    })
    print(stem, w, h)
with open(os.path.join(out, "manifest.json"), "w") as fh:
    json.dump({"collection": slug, "brand": brand, "count": len(items), "items": items}, fh, indent=1)
