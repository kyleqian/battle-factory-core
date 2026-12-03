#!/usr/bin/env python3
"""syn2: tools/battle-lab/syn2-charmrecoil-s<seed>-<scene>.json = lov1-cutecharm-s2-on with the attacker's move Double-Edge (recoil) and a level 50 Clefable (Cute Charm); usage: mkcharm.py SEED SCENE"""
import json, sys
seed, scene = int(sys.argv[1]), sys.argv[2]
d = json.load(open("tools/battle-lab/lov1-cutecharm-s2-on.json"))
d["profile"], d["seed"] = "battle-scene-" + scene, seed
for m in d["overrides"]["parties"]["player"]:
    m["moves"] = [38] * 4
for m in d["overrides"]["parties"]["opponent"]:
    m["level"] = 50
name = f"syn2-charmrecoil-s{seed}-{scene}"
json.dump(d, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
