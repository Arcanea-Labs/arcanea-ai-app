#!/usr/bin/env python3
"""Score every raster image in a set of roots for sellability.

Metrics per file: sha256, dHash, size, aspect, sharpness (Laplacian variance at a
fixed 1024px long edge), 8x8 blockiness ratio, colour count, max print size at
300 and 150 dpi. Tier rules are deterministic so the scorecard is reproducible:

  discard      long edge < 600, UI/brand/screenshot paths, or exact duplicate (non-canonical copy)
  web-only     long edge < 1024, or soft (sharpness < 60), or heavy blocking (> 1.35)
  reprocess    1024 <= long edge < 4500 and clean -> AI upscale x2/x4 reaches print
  print-ready  long edge >= 4500 and clean (>= 15in at 300dpi, >= 30in at 150dpi)

Brand fit and artifacts that need eyes (text, hands, UI) are layered on per
collection from human/agent review in review.json.
"""
import hashlib, json, os, sys
from collections import defaultdict
import numpy as np
from PIL import Image, ImageFile

ImageFile.LOAD_TRUNCATED_IMAGES = True
Image.MAX_IMAGE_PIXELS = None
EXT = {".png", ".jpg", ".jpeg", ".webp", ".avif"}
SKIP_DIRS = {"node_modules", ".git", ".next", ".turbo"}
NON_ART = ("icon", "favicon", "logo", "screenshot", "screens", "e2e", "snapshots",
           "/brand", "evidence", "diagrams", ".codex-artifacts", "/og", "apple-touch",
           "infographic", "social/linkedin", "lead-magnets", "downloads", "research/")


def dhash(img, size=8):
    g = img.convert("L").resize((size + 1, size), Image.LANCZOS)
    a = np.asarray(g, dtype=np.int16)
    bits = (a[:, 1:] > a[:, :-1]).flatten()
    return "%016x" % int("".join("1" if b else "0" for b in bits), 2)


def metrics(img):
    g = img.convert("L")
    w, h = g.size
    s = 1024 / max(w, h)
    if s < 1:
        g = g.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    a = np.asarray(g, dtype=np.float32)
    lap = (-4 * a[1:-1, 1:-1] + a[:-2, 1:-1] + a[2:, 1:-1] + a[1:-1, :-2] + a[1:-1, 2:])
    sharp = float(lap.var())
    # blockiness: mean abs diff across 8px boundaries vs inside blocks (original res crop)
    b = np.asarray(img.convert("L"), dtype=np.float32)
    b = b[: min(b.shape[0], 1024), : min(b.shape[1], 1024)]
    dx = np.abs(np.diff(b, axis=1))
    if dx.shape[1] > 16:
        edge = dx[:, 7::8].mean()
        inner = np.delete(dx, np.s_[7::8], axis=1).mean() + 1e-6
        block = float(edge / inner)
    else:
        block = 1.0
    small = img.convert("RGB").resize((128, 128))
    colours = len(set(small.getdata()))
    return sharp, block, colours


def tier(rec):
    le = rec["long_edge"]
    p = rec["path"].lower()
    if rec.get("dup_of"):
        return "discard", "exact duplicate of " + rec["dup_of"]
    if le < 600:
        return "discard", "below 600px"
    if any(k in p for k in NON_ART):
        return "discard", "UI / brand / diagram asset, not art"
    if rec["colours"] < 900:
        return "web-only", "flat graphic (low colour count)"
    if le < 1024:
        return "web-only", "below 1024px"
    if rec["sharpness"] < 60:
        return "web-only", "soft"
    if rec["blockiness"] > 1.35:
        return "web-only", "compression blocking"
    if le >= 4500:
        return "print-ready", "native print resolution"
    return "reprocess", "clean, upscale x%d to print" % (4 if le < 2250 else 2)


def scan(roots):
    recs, seen = [], {}
    for root in roots:
        for dp, dns, fns in os.walk(root):
            dns[:] = [d for d in dns if d not in SKIP_DIRS]
            for fn in sorted(fns):
                if os.path.splitext(fn)[1].lower() not in EXT:
                    continue
                fp = os.path.join(dp, fn)
                try:
                    raw = open(fp, "rb").read()
                    sha = hashlib.sha256(raw).hexdigest()
                    with Image.open(fp) as im:
                        im.load()
                        w, h = im.size
                        sharp, block, colours = metrics(im)
                        dh = dhash(im)
                except Exception as e:  # unreadable file still gets a row
                    recs.append({"path": os.path.relpath(fp, os.path.dirname(root.rstrip("/"))),
                                 "error": str(e)[:80], "tier": "discard", "reason": "unreadable"})
                    continue
                rel = os.path.relpath(fp, os.path.dirname(root.rstrip("/")))
                r = {"path": rel, "collection": os.path.dirname(rel), "bytes": len(raw),
                     "sha256": sha, "dhash": dh, "w": w, "h": h, "long_edge": max(w, h),
                     "aspect": round(w / h, 3), "mp": round(w * h / 1e6, 2),
                     "print300_in": round(max(w, h) / 300, 1), "print150_in": round(max(w, h) / 150, 1),
                     "sharpness": round(sharp, 1), "blockiness": round(block, 3), "colours": colours}
                if sha in seen:
                    r["dup_of"] = seen[sha]
                else:
                    seen[sha] = rel
                r["tier"], r["reason"] = tier(r)
                recs.append(r)
    return recs


def summarise(recs):
    cols = defaultdict(lambda: defaultdict(int))
    for r in recs:
        c = r.get("collection", "?")
        cols[c]["n"] += 1
        cols[c][r["tier"]] += 1
        cols[c]["le_sum"] += r.get("long_edge", 0)
        cols[c]["sharp_sum"] += r.get("sharpness", 0)
    out = []
    for c, d in cols.items():
        out.append({"collection": c, "n": d["n"], **{t: d.get(t, 0) for t in
                    ("print-ready", "reprocess", "web-only", "discard")},
                    "avg_long_edge": round(d["le_sum"] / d["n"]), "avg_sharpness": round(d["sharp_sum"] / d["n"])})
    return sorted(out, key=lambda x: (-(x["print-ready"] + x["reprocess"]), -x["n"]))


if __name__ == "__main__":
    out = sys.argv[1]
    recs = scan(sys.argv[2:])
    json.dump({"files": recs, "collections": summarise(recs)}, open(out, "w"), indent=1)
    t = defaultdict(int)
    for r in recs:
        t[r["tier"]] += 1
    print(len(recs), dict(t))
