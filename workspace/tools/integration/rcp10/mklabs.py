#!/usr/bin/env python3
"""rcp10a labs (tools/battle-lab/rcp10-*-{on,off}.json), from wtl1-rain-player-on.json like etp1MakeLabs.py / hic8/mklabs.py.
spikesrain / spikessun: wtk1-spikes{hail,sand} with Rain Dance / Sunny Day as the turn-1 weather: the replacement takes the Spikes, then the Rain / Sun continues line.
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
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:  # the move cursor keeps its last slot: go to slot 0 first
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


def ko_tail(scene):
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 120, "buttons": []}] * 6 + [{"frames": 1200, "buttons": []}]


# name: (player moves, foe species, foe level, foe moves, foe ability slot, slots, last turn is a KO)
S = {
    "spikesrain": ([240, 191, 69], 19, 12, [69], 0, [0, 1, 2], True),
    "spikessun": ([241, 191, 69], 19, 12, [69], 0, [0, 1, 2], True),
}
want = sys.argv[1:] or list(S)
for name in want:
    pm, fs, fl, fm, fa, slots, ko = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(19, 50, pm)] * 3, "opponent": [mon(fs, fl, fm, 0, fa)] * 3}
        seg = []
        for i, slot in enumerate(slots):
            last = i == len(slots) - 1
            seg += turn(slot, 1700 if not last else (400 if ko else 1700))
        if ko:
            seg += ko_tail(scene)
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"rcp10-{name}-{scene}.json", "w"))
    print("rcp10-" + name)
