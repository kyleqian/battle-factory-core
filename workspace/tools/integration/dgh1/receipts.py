#!/usr/bin/env python3
"""dgh1: build tools/integration/fixtures/dgh1/receipts.json from the scan dirs (.integration/evidence/dgh1/cmp/LAB-TAG, tools/integration/dgh1/scan.sh).
Per lab: the semi-invulnerable battler's side, the end-turn window, and for each probe tag the digger-box pixels / rows against the Scene ON ROM, excluding the whole-screen weather
blend-phase frames (manifest diff >= 15000 px, counted separately). Run under the vendor mgba venv (PIL). usage: receipts.py OUT.json"""
import json, os, sys
from PIL import Image
D = ".integration/evidence/dgh1/cmp"
BOX = {"player": (16, 72, 104, 112), "opponent": (128, 20, 224, 76)}
# lab: (hidden side, move, end-turn shape, window start, end, body kind)
LABS = {
    "hail-plr": ("player", "Dig", "hail continues", 2400, 2700, "weather"),
    "sand-plr": ("player", "Dig", "sandstorm continues", 2400, 2700, "weather"),
    "rain-plr-fly": ("player", "Fly", "rain continues", 2260, 2380, "weather"),
    "hail-foe": ("opponent", "Dig", "hail continues", 560, 1010, "weather"),
    "rain-foe-fly": ("opponent", "Fly", "rain continues", 560, 1010, "weather"),
    "sand-foe-bounce": ("opponent", "Bounce", "sandstorm buffet tick", 800, 1010, "weatherDamage"),
    "firespin-plr": ("player", "Dig", "fire spin trap tick", 2300, 2600, "turnTrap"),
    "trapper-plr": ("player", "Dig", "fire spin trap tick on the foe (digger is the trapper)", 2380, 2540, "turnTrap"),
    "leechowner-plr": ("player", "Dig", "leech seed drain to the digger (digger is the seed owner)", 2400, 2600, "leechSeed"),
    "leechseed-plr": ("player", "Dig", "leech seed drain", 2300, 2500, "leechSeed"),
    "toxic-plr": ("player", "Dig", "poison tick", 2380, 2440, "poison"),
}
def metrics(lab, tag, side, s, e):
    d = f"{D}/{lab}-{tag}"
    if not os.path.isdir(d): return None
    man = {r["frame"]: r["diffPixels"] for r in json.load(open(f"{d}/manifest.json"))["frames"]}
    mx = tot = nd = 0; rows = set(); blend = 0; fr = 0
    for f in sorted(man):
        if not s <= f <= e: continue
        if man[f] >= 15000: blend += 1; continue
        fr += 1
        o = Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB").crop(BOX[side]); a = Image.open(f"{d}/app-{f:05d}.png").convert("RGB").crop(BOX[side])
        po, pa = o.load(), a.load(); n = 0
        for y in range(o.height):
            for x in range(o.width):
                if po[x, y] != pa[x, y]: n += 1; rows.add(y)
        nd += n > 0; tot += n; mx = max(mx, n)
    return {"frames": fr, "blendFramesExcluded": blend, "differingFrames": nd, "maxPx": mx, "sumPx": tot, "rows": len(rows)}
out = {}
for lab, (side, mv, shape, s, e, kind) in LABS.items():
    out[lab] = {"hiddenSide": side, "move": mv, "shape": shape, "bodyKind": kind, "window": [s, e], "stepFrames": 4,
                "before": [m for m in (metrics(lab, t, side, s, e) for t in ("B1", "B2")) if m], "after": [m for m in (metrics(lab, t, side, s, e) for t in ("P1", "P2")) if m]}
json.dump(out, open(sys.argv[1], "w"), indent=1)
for lab, r in out.items(): print(lab, "before", [(m["maxPx"], m["sumPx"], m["rows"]) for m in r["before"]], "after", [(m["maxPx"], m["sumPx"], m["rows"]) for m in r["after"]])
