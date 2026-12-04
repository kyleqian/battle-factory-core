#!/usr/bin/env python3
"""rcp4 labs (tools/battle-lab/rcp4-*-{on,off}.json): both battlers hold Leftovers, so the end turn runs b0's heal, b1's heal, then a poison tick (same shape as T2Y s3887 d85 / d86).
Same trace / base as etk1bMakeLabs.py. usage: mkLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    # the (faster) Rattata L100 and the Chansey both hold Leftovers; the player poisons the foe: end turn = player heal, foe heal, foe Toxic tick
    "2lefttox": (19, 100, [69, 92], 200, 113, 50, [69], 200, [0, 1, 1]),
    # the foe poisons the player: end turn = player heal, player Toxic tick, foe heal
    "2leftrev": (19, 100, [69], 200, 113, 50, [92], 200, [0, 0, 0]),
}
for name in sys.argv[1:] or list(S):
    us, ul, um, ui, ts, tl, tm, ti, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            if slot and seg:
                seg[-1]["frames"] += 600
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"rcp4-{name}-{scene}.json", "w"))
    print("rcp4-" + name)
