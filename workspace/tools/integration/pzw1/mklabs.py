#!/usr/bin/env python3
"""pzw1 labs (tools/battle-lab/pzw1-*-{on,off}.json), from hbt1-inlove-foe-off.json (male Snorlax vs female Snorlax; Attract works).
usage: mklabs.py [name ...]   name: (player moves, foe moves, slot per turn)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "hbt1-inlove-foe-off.json"))


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


S = {
    "wishlove-wg": ([213, 273, 150, 150], [55], [0, 1, 1, 1]),
    "wishlove-hd": ([213, 273, 150, 150], [106], [0, 1, 1, 1]),
    "wish-hd": ([273, 150, 150, 150], [106], [0, 1, 1]),
    "wish-wg": ([273, 150, 150, 150], [55], [0, 1, 1]),
    "wishconf": ([109, 273, 150, 150], [106], [0, 1, 1, 1]),
    "wishpar": ([86, 273, 150, 150], [106], [0, 1, 1, 1]),
    "wishslp": ([147, 273, 150, 150], [106], [0, 1, 1, 1]),
    "love-wp": ([213, 150, 150, 150], [352], [0, 1, 1]),
}
for name in sys.argv[1:] or list(S):
    pm, fm, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"]["player"][0]["moves"] = pm
        lab["overrides"]["parties"]["opponent"][0]["moves"] = (fm * 4)[:4]
        lab["trace"]["segments"] = [s for slot in slots for s in turn(slot, 1100)]
        json.dump(lab, open(LAB / f"pzw1-{name}-{scene}.json", "w"))
    print("pzw1-" + name)
