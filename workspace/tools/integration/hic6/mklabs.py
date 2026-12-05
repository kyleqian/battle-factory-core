#!/usr/bin/env python3
"""hic6 labs (tools/battle-lab/hic6-*-{on,off}.json), from wtl1-rain-player-on.json like rcp6/mklabs.py.
woreoff-foe / woreoff-plr: a screen's expiry print (SideStatusWoreOff, turn 5's end) directly before the Leftovers / Sitrus heal of the holder (foe Chansey casts Reflect x4 and holds the item,
the player's Seismic Toss x4 chips it; the plr shape swaps the sides).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, speed=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": {**EV, "speed": speed}, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


LEFTOVERS, SITRUS = 200, 142
S = {
    "woreoff-foe": dict(player=[mon(19, 50, [69], 0, 252)] * 3, opp=[mon(113, 50, [115], LEFTOVERS)] * 3, turns=5),
    "woreoff-plr": dict(player=[mon(113, 50, [115], LEFTOVERS)] * 3, opp=[mon(19, 50, [69], 0, 252)] * 3, turns=5),
    # shape B: the slower mon's status move (Will-O-Wisp 261 / Toxic 92) is the turn's last move; the faster holder (Belly Drum 187 halved its HP) heals right after the status icon
    "burn-plr": dict(player=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, opp=[mon(113, 50, [261])] * 3, turns=1),
    "burn-foe": dict(player=[mon(113, 50, [261])] * 3, opp=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, turns=1),
    "psn-plr": dict(player=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, opp=[mon(113, 50, [92])] * 3, turns=1),
    "psn-foe": dict(player=[mon(113, 50, [92])] * 3, opp=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, turns=1),
}
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        seg = []
        for _ in range(s["turns"]):
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        seg[-1]["frames"] = 1500
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"hic6-{name}-{scene}.json", "w"))
    print("hic6-" + name)
