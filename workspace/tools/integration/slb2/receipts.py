#!/usr/bin/env python3
"""slb2: build tools/integration/fixtures/slb2/receipts.json from the scan manifests (.integration/evidence/slb2/cmp/LAB-TAG, tools/integration/slb2/probes.sh).
Per route: the head window (SetSolarBeamBg's fadetobg, ROM rows k = 0..36 of the body's idle lead) and, per probe (two fresh per side of the change), the whole-frame
differing pixels against the Scene ON ROM per captured frame. before = old src (tags F1 F2), after = new src (tags G1 G2). usage: receipts.py OUT.json"""
import json, sys
D = ".integration/evidence/slb2/cmp"
LABS = {
    "charge-plr": ("player release after a charge turn, no sun", [936, 1000], 951),
    "charge-foe": ("foe release after a charge turn, no sun", [1420, 1484], 1435),
    "sun-plr": ("player one-turn release in sun", [1320, 1384], 1335),
    "sun-foe": ("foe one-turn release in sun (the player set it)", [380, 470], 381),
}
def metrics(lab, tag):
    man = json.load(open(f"{D}/{lab}-{tag}/manifest.json"))["frames"]
    v = [r["diffPixels"] for r in man]
    return {"tag": tag, "frames": len(v), "differingFrames": sum(1 for x in v if x), "maxPx": max(v), "sumPx": sum(v),
            "firstDiffFrame": min((r["frame"] for r in man if r["diffPixels"]), default=None),
            "lastDiffFrame": max((r["frame"] for r in man if r["diffPixels"]), default=None)}
out = {}
for lab, (route, win, _) in LABS.items():
    out[lab] = {"route": route, "window": win, "stepFrames": 2,
                "before": [metrics(lab, t) for t in ("F1", "F2")], "after": [metrics(lab, t) for t in ("G1", "G2")]}
json.dump(out, open(sys.argv[1], "w"), indent=1)
for lab, r in out.items():
    for k in ("before", "after"):
        print(lab, k, [(m["differingFrames"], m["maxPx"], m["sumPx"], m["firstDiffFrame"], m["lastDiffFrame"]) for m in r[k]])
