#!/usr/bin/env python3
"""mix3 labs (tools/battle-lab/mix3-*-{on,off}.json), from wtl1-rain-player-on.json like pz1/mklabs.py.
Lead 9 (the end-turn weather tick after a predecessor script): dighail-plr / dighail-foe (Dig charge turn then the Hail tick: T2O s4669 d4 / T2L s1489 d13),
healbellhail (Heal Bell then the Hail tick: T2E s4180 d3), sleepsand (Spore's sleep status icon then the Sandstorm tick: T2J s4456 d5).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


# name: (player species, player moves, foe species, foe moves, slots)
S = {
    "dighail-plr": (19, [258, 91, 28], 25, [28], [0, 1, 2]),
    "dighail-plr-ss": (19, [258, 91, 28], 25, [45], [0, 1, 2]),
    "dighail-foe": (19, [258, 28], 74, [91], [0, 1, 1]),
    "healbellhail": (19, [258, 215, 45], 25, [45], [0, 1, 2]),
    "sleepsand": (19, [201, 147, 45], 25, [45], [0, 1, 2]),
    "herb-tw-foe": (19, [39, 28], 25, [45], [0, 0], 0, 180),
    "herb-tw-plr": (19, [45, 28], 25, [39], [0, 0], 180, 0),
}
for name in sys.argv[1:] or list(S):
    ps, pm, fs, fm, slots, *items = S[name]
    pi, fi = items or (0, 0)
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, 50, pm, pi)] * 3, "opponent": [mon(fs, 50, fm, fi)] * 3}
        lab["trace"]["segments"] = [s for slot in slots for s in turn(slot, 1700)]
        json.dump(lab, open(LAB / f"mix3-{name}-{scene}.json", "w"))
    print("mix3-" + name)
