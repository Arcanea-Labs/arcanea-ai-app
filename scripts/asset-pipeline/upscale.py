#!/usr/bin/env python3
"""Tiled AI upscale (Real-ESRGAN family via spandrel), CPU or GPU.

usage: upscale.py MODEL.pth OUT_DIR IMG [IMG ...]
Writes OUT_DIR/<stem>@4x.png (master, lossless) and prints seconds per image.
Tiles with overlap so memory stays flat; works for any ESRGAN-arch weights
(RealESRGAN_x4plus, 4x-UltraSharp, realesr-general-x4v3, ...).
"""
import os, sys, time
import numpy as np, torch
from PIL import Image, ImageFile
from spandrel import ModelLoader

ImageFile.LOAD_TRUNCATED_IMAGES = True
TILE, PAD = int(os.environ.get("TILE", 384)), 16
torch.set_num_threads(os.cpu_count() or 4)
dev = "cuda" if torch.cuda.is_available() else "cpu"


@torch.inference_mode()
def run(model, img):
    s = model.scale
    x = torch.from_numpy(np.asarray(img.convert("RGB"), dtype=np.float32) / 255).permute(2, 0, 1)[None].to(dev)
    _, _, h, w = x.shape
    out = torch.zeros((1, 3, h * s, w * s), device=dev)
    for y0 in range(0, h, TILE):
        for x0 in range(0, w, TILE):
            y1, x1 = min(y0 + TILE, h), min(x0 + TILE, w)
            ya, xa = max(y0 - PAD, 0), max(x0 - PAD, 0)
            yb, xb = min(y1 + PAD, h), min(x1 + PAD, w)
            t = model(x[:, :, ya:yb, xa:xb])
            out[:, :, y0 * s:y1 * s, x0 * s:x1 * s] = t[:, :, (y0 - ya) * s:(y0 - ya + y1 - y0) * s,
                                                          (x0 - xa) * s:(x0 - xa + x1 - x0) * s]
    a = (out[0].clamp(0, 1).permute(1, 2, 0).cpu().numpy() * 255).round().astype(np.uint8)
    return Image.fromarray(a)


if __name__ == "__main__":
    model = ModelLoader().load_from_file(sys.argv[1]).to(dev).eval()
    od = sys.argv[2]
    os.makedirs(od, exist_ok=True)
    for p in sys.argv[3:]:
        t = time.time()
        stem = os.path.splitext(os.path.basename(p))[0]
        dst = os.path.join(od, f"{stem}@{model.scale}x.png")
        if os.path.exists(dst):
            continue
        run(model, Image.open(p)).save(dst, optimize=False)
        print(f"{stem}: {time.time() - t:.0f}s -> {dst}", flush=True)
