#!/usr/bin/env python3
"""sba1: one compare over a <=256 frame range of a lab trace; S = the first ROM frame the thrown ball shows in the
left region (x 16..64, y 48..112: >= 6 red ball pixels); report exact frames in the 121-frame
window [S-19, S+101] (psw1's 540..660 shape, ball at 559) and the ball-only span [S, S+80].
Usage: vendor/mgba-venv/bin/python tools/integration/sba1Window.py TRACE START:END"""
import json, re, subprocess, sys, pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
trace, rng = sys.argv[1], sys.argv[2]
p = subprocess.run(["npm", "run", "compare", "--silent", "--", trace, "--capture-range", rng, "--summary"], cwd=ROOT, capture_output=True, text=True)
m = re.search(r"-> (\S+/run-[\w-]+)", p.stdout)
if not m:
    print(p.stdout[-800:], p.stderr[-800:]); sys.exit(1)
out = pathlib.Path(m.group(1))
man = json.load(open(out / "manifest.json"))
diff = {f["frame"]: f["diffPixels"] for f in man["frames"]}
frames = sorted(diff)
def red(f):
    a = np.array(Image.open(out / f"oracle-{f:05d}.png").convert("RGB")).astype(int)[48:112, 16:64]
    return int(((a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] < 90)).sum())
S = next((f for f in frames if red(f) >= 6), None)
res = {"trace": trace, "range": rng, "out": str(out), "S": S}
if S is not None:
    for name, (a, b) in {"window": (S - 19, S + 101), "ball": (S, S + 80)}.items():
        fs = [f for f in frames if a <= f <= b]
        bad = [f for f in fs if diff[f] > 0]
        res[name] = {"range": [a, b], "exact": len(fs) - len(bad), "total": len(fs), "maxpx": max([diff[f] for f in bad], default=0), "bad": {str(f): diff[f] for f in bad}}
print(json.dumps(res))
