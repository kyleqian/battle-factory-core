#!/usr/bin/env python3
"""mix2 labs: wrap tick after a Rollout hit (lead 2). player Rattata L100 Whirlpool / Rollout, foe Chansey Seismic Toss (etp1-whirlpool-on base)."""
import copy, json, sys
ROOT = "tools/battle-lab/"
base = json.load(open(ROOT + "etp1-whirlpool-on.json"))

def seg(frames, *buttons):
    return {"frames": frames, "buttons": list(buttons)}

def wraprollout(first, second, level=100, seed=1):
    d = copy.deepcopy(base)
    d["seed"] = seed
    p0 = d["overrides"]["parties"]["player"][0]
    p0["level"] = level
    p0["species"] = 213
    p0["moves"] = [first, second, first, first]
    d["trace"] = {"segments": [seg(2, "A"), seg(18), seg(2, "A"), seg(1100), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1700)]}
    return d

for seed in (2,):
    d = wraprollout(250, 205, seed=seed)
    for scene in ("on", "off"):
        e = copy.deepcopy(d)
        e["profile"] = "battle-scene-" + scene
        json.dump(e, open(f"{ROOT}mix2-wraprollout-s{seed}-{scene}.json", "w"))
