#!/usr/bin/env python3
"""cab1 labs: a contact hit into a contact-ability holder, then the end-turn wrap tick (mix2 etp1-whirlpool-on base).
usage: mklabs.py NAME PLAYER_SPECIES FOE_SPECIES SEED [FOE_LEVEL] [WRAP_MOVE] [HIT_MOVE] [PLAYER_LEVEL]"""
import copy, json, sys
ROOT = "tools/battle-lab/"
base = json.load(open(ROOT + "etp1-whirlpool-on.json"))

def seg(frames, *buttons):
    return {"frames": frames, "buttons": list(buttons)}

def lab(player, foe, seed, foe_level=100, wrap=250, hit=263, plevel=100, item=0, foe_item=0, foe_move=69, mode="wrap"):
    d = copy.deepcopy(base)
    d["seed"] = seed
    p0 = d["overrides"]["parties"]["player"][0]
    p0.update(species=player, level=plevel, moves=[wrap, hit, wrap, wrap], item=item)
    for f in d["overrides"]["parties"]["opponent"]:
        f.update(species=foe, level=foe_level, moves=[foe_move] * 4, item=foe_item)
    d["trace"] = {"segments": [seg(2, "A"), seg(18), seg(2, "A"), seg(1450), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(2000)]}
    if mode != "wrap":
        d["trace"] = {"segments": [seg(2, "A"), seg(18), seg(2, "A"), seg(1500), seg(2, "A"), seg(18), seg(2, "A"), seg(2000)]}
        p0["moves"] = [hit] * 4
    return d

if __name__ == "__main__":
    name, player, foe, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    kw = {}
    if len(sys.argv) > 5: kw["foe_level"] = int(sys.argv[5])
    if len(sys.argv) > 6: kw["wrap"] = int(sys.argv[6])
    if len(sys.argv) > 7: kw["hit"] = int(sys.argv[7])
    if len(sys.argv) > 8: kw["plevel"] = int(sys.argv[8])
    import os
    kw["mode"] = os.environ.get("CAB1_MODE", "wrap")
    if kw["mode"] == "left": kw["item"] = 200
    d = lab(player, foe, seed, **kw)
    for scene in ("on", "off"):
        e = copy.deepcopy(d)
        e["profile"] = "battle-scene-" + scene
        json.dump(e, open(f"{ROOT}{name}-{scene}.json", "w"))
