#!/usr/bin/env python3
"""dgh2: build tools/integration/fixtures/dgh2/receipts.json from the scan dirs (.integration/evidence/dgh2/cmp/LAB-TAG, tools/integration/dgh2/receipt-scans.sh).
Per lab window: the foe ground-shadow box (x160-191 y65-72) pixels / rows against the Scene ON ROM per probe tag (B1 B2 = before the change, P1 P2 = after), excluding whole-screen
blend-phase frames (manifest diff >= 15000 px). Also the ROM's dark shadow pixels per frame so a test can see where the ROM draws no shadow. Run under the vendor mgba venv (PIL). usage: receipts.py OUT.json"""
import json, os, sys
from PIL import Image
D = ".integration/evidence/dgh2/cmp"
BOX = (160, 65, 192, 73)
# lab: (digger move, shape, window start, end)
LABS = {
    "hail-foe": ("Dig", "foe Dig turn 1, hail end-turn, command menu on turn 2", 1000, 1700),
    "dig-foe": ("Dig", "foe Dig turn 1 (immune player), command menu on turn 2", 300, 1000),
    "fly-foe": ("Fly", "foe Fly command menu on turn 2 and the release strike start rows", 560, 900),
    "bounce-foe": ("Bounce", "foe Bounce, command menu on turn 2", 300, 1000),
    "dive-foe": ("Dive", "foe Dive, command menu on turn 2", 300, 1000),
}
def dark(img): return sum(1 for p in img.getdata() if p[0] < 130 and p[1] < 130)
def metrics(lab, tag):
    d = f"{D}/{lab}-{tag}"
    if not os.path.isdir(d): return None
    man = {r["frame"]: r["diffPixels"] for r in json.load(open(f"{d}/manifest.json"))["frames"]}
    mx = tot = nd = 0; rows = set(); blend = 0; fr = 0; oracleDark = 0; appDark = 0; appDrawsWhereRomDoesNot = 0
    for f in sorted(man):
        if man[f] >= 15000: blend += 1; continue
        fr += 1
        o = Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB").crop(BOX); a = Image.open(f"{d}/app-{f:05d}.png").convert("RGB").crop(BOX)
        po, pa = o.load(), a.load(); n = 0
        for y in range(o.height):
            for x in range(o.width):
                if po[x, y] != pa[x, y]: n += 1; rows.add(y)
        nd += n > 0; tot += n; mx = max(mx, n)
        do, da = dark(o), dark(a); oracleDark += do; appDark += da
        appDrawsWhereRomDoesNot += (do < 20 and da >= 100)
    return {"frames": fr, "blendFramesExcluded": blend, "differingFrames": nd, "maxPx": mx, "sumPx": tot, "rows": len(rows),
            "oracleDarkSum": oracleDark, "appDarkSum": appDark, "framesAppShadowRomNone": appDrawsWhereRomDoesNot}
out = {}
for lab, (mv, shape, s, e) in LABS.items():
    out[lab] = {"move": mv, "shape": shape, "box": list(BOX), "window": [s, e], "stepFrames": 4,
                "before": [m for m in (metrics(lab, t) for t in ("B1", "B2")) if m], "after": [m for m in (metrics(lab, t) for t in ("P1", "P2")) if m]}
os.makedirs(os.path.dirname(sys.argv[1]), exist_ok=True)
json.dump(out, open(sys.argv[1], "w"), indent=1)
for lab, r in out.items():
    print(lab, "before", [(m["maxPx"], m["sumPx"], m["rows"], m["framesAppShadowRomNone"]) for m in r["before"]], "after", [(m["maxPx"], m["sumPx"], m["rows"], m["framesAppShadowRomNone"]) for m in r["after"]])
