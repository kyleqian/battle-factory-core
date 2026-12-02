#!/usr/bin/env python3
"""fpc1: write the fpc1 labs (tools/battle-lab/fpc1-<name>-{on,off}.json), same staging as etp1MakeLabs.py (wtl1-rain-player-on.json base).
Per lab: user species / level / moves / item, foe species / level / moves / item, the move slot pressed each turn (a lab with a one-move side has no AI choice).
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (user species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    "fpdig": (19, 50, [264], 0, 19, 50, [91], 0, [0] * 3),
    "recd": (19, 50, [105], 200, 19, 65, [69], 0, [0] * 2),
    "dtp2": (19, 50, [104], 0, 79, 50, [92], 0, [0] * 3),
    "dtf2": (79, 50, [92], 0, 19, 50, [104], 0, [0] * 3),
    "dtb2": (19, 50, [104], 0, 79, 50, [261], 0, [0] * 3),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"fpc1-{name}-{scene}.json", "w"))
    print("fpc1-" + name)
