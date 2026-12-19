#!/usr/bin/env python3
"""slb1: build tools/integration/fixtures/slb1/receipts.json from the scan manifests (.integration/evidence/slb1/cmp/LAB-TAG, tools/integration/slb1/probes.sh).
Per route: the release body window, the end window (ROM restorebg fade rows 190..228 of the body plus margin) and the head window (unmodelled SetSolarBeamBg fade);
for each probe the whole-frame differing pixels against the Scene ON ROM, split by window. before = old src (tags F1 F2), after = new src (tags G1 G2).
usage: receipts.py OUT.json"""
import json, os, sys
D = ".integration/evidence/slb1/cmp"
# lab: (route, window start, end, head end, tail start, tail end)
LABS = {
    "charge-plr": ("player release after a charge turn, no sun", 980, 1210, 1020, 1130, 1180),
    "charge-foe": ("foe release after a charge turn, no sun", 1476, 1690, 1516, 1614, 1664),
    "sun-plr": ("player one-turn release in sun", 1364, 1580, 1404, 1514, 1564),
    "sun-foe": ("foe one-turn release in sun (the player set it)", 420, 640, 460, 560, 610),
}
def metrics(lab, tag, hs, he, ts, te):
    d = f"{D}/{lab}-{tag}"
    man = {r["frame"]: r["diffPixels"] for r in json.load(open(f"{d}/manifest.json"))["frames"]}
    def agg(sel):
        v = [man[f] for f in sorted(man) if sel(f)]
        return {"frames": len(v), "differingFrames": sum(1 for x in v if x), "maxPx": max(v, default=0), "sumPx": sum(v)}
    return {"tag": tag, "whole": agg(lambda f: True), "head": agg(lambda f: f <= he), "end": agg(lambda f: ts <= f <= te),
            "other": agg(lambda f: he < f < ts or f > te)}
out = {}
for lab, (route, s, e, he, ts, te) in LABS.items():
    out[lab] = {"route": route, "window": [s, e], "headEnd": he, "endWindow": [ts, te], "stepFrames": 2,
                "before": [metrics(lab, t, s, he, ts, te) for t in ("F1", "F2")], "after": [metrics(lab, t, s, he, ts, te) for t in ("G1", "G2")]}
json.dump(out, open(sys.argv[1], "w"), indent=1)
for lab, r in out.items():
    for k in ("before", "after"):
        print(lab, k, [(m["end"]["maxPx"], m["end"]["sumPx"], m["head"]["maxPx"], m["other"]["maxPx"]) for m in r[k]])
