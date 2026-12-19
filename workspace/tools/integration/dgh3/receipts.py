#!/usr/bin/env python3
"""dgh3: build tools/integration/fixtures/dgh3/receipts.json from the dgh2 scan dirs (.integration/evidence/dgh2/cmp/LAB-TAG; scan.sh LAB START END 1 TAG).
Per lab: the first-action charge turn's menu clear frame and first body-motion frame, ROM vs app (charge.py's measure), per probe tag (before = the change absent, after = fresh probes on the tested tree).
usage (mgba venv, PIL): receipts.py OUT.json"""
import json, os, re, sys
from PIL import Image, ImageChops
D = ".integration/evidence/dgh2/cmp"
LABS = {
    "left-plr": ("player bounce, first action of turn 2 (Scene ON)", "player", (16, 72, 104, 112), [1540, 1640], ["d3d"], ["f1", "f2"]),
    "fly-foe": ("foe Fly, first action of turn 1 (Scene ON)", "opponent", (128, 20, 224, 76), [40, 160], ["d3g"], ["f1", "f2"]),
}
def motion(d, pre, a, b, box):
    x = Image.open(f"{d}/{pre}-{a:05d}.png").convert("RGB").crop(box); y = Image.open(f"{d}/{pre}-{b:05d}.png").convert("RGB").crop(box)
    return sum(1 for p in ImageChops.difference(x, y).convert("L").getdata() if p)
def probe(lab, tag, box):
    d = f"{D}/{lab}-{tag}"
    fs = sorted(int(f[7:12]) for f in os.listdir(d) if f.startswith("oracle-"))
    out = {"tag": tag}
    for pre in ("oracle", "app"):
        clear = body = None
        for a, b in zip(fs, fs[1:]):
            if clear is None and motion(d, pre, a, b, (0, 112, 240, 160)) >= 5000: clear = b; continue
            if clear is not None and body is None and motion(d, pre, a, b, box) > 0: body = b
        out[pre] = {"clear": clear, "body": body}
    m = re.search(r"(\d+)/(\d+) frames matched", open(f"{D}/{lab}-{tag}.log").read())
    out["framesMatched"] = [int(m.group(1)), int(m.group(2))]
    return out
res = {}
for lab, (shape, side, box, window, before, after) in LABS.items():
    res[lab] = {"shape": shape, "side": side, "window": window, "before": [probe(lab, t, box) for t in before], "after": [probe(lab, t, box) for t in after]}
os.makedirs(os.path.dirname(sys.argv[1]), exist_ok=True)
json.dump(res, open(sys.argv[1], "w"), indent=1)
for lab, r in res.items():
    print(lab, "before", [(p["oracle"], p["app"]) for p in r["before"]], "after", [(p["oracle"], p["app"]) for p in r["after"]])
