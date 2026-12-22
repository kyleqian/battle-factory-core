#!/usr/bin/env python3
"""rpa23b: per-advance pixel diff of the ROM's swap-SUMMARY framebuffers (RPA23B_FRAME_DIR) against the engine's (swapSummaryPixelFrames.ts).
Usage: swapSummaryPixelCompare.py ROMDIR ENGDIR FIRST LAST [--offset N]   (engine frame t against ROM frame t + offset; prints t, differing px, bbox)"""
import argparse
from pathlib import Path
import numpy as np
W, H = 240, 160
def load(p, rgba):
    return np.frombuffer(Path(p).read_bytes(), dtype=np.uint8).reshape(H, W, 4 if rgba else 3)[:, :, :3]
ap = argparse.ArgumentParser()
ap.add_argument("rom"); ap.add_argument("eng"); ap.add_argument("first", type=int); ap.add_argument("last", type=int)
ap.add_argument("--offset", type=int, default=0); ap.add_argument("--quiet", action="store_true")
ap.add_argument("--mask-mon", action="store_true", help="ignore the left pane's mon picture box (x 8..80, y 32..100): the mon's animation phase is not this step's")
a = ap.parse_args()
total = 0
for t in range(a.first, a.last + 1):
    rp = Path(a.rom) / f"{t + a.offset:04d}.rgb"
    if not rp.exists(): continue
    m = (load(rp, False) != load(Path(a.eng) / f"{t:04d}.rgb", True)).any(axis=2)
    if a.mask_mon: m[32:100, 8:80] = False
    n = int(m.sum()); total += n
    if n:
        ys, xs = np.where(m)
        print(t, n, [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())])
    elif not a.quiet: print(t, 0)
print("total", total)
