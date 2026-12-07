#!/usr/bin/env python3
"""hic9 labs (tools/battle-lab/hic9-*-{on,off}.json), from wtl1-rain-player-on.json like hic6/mklabs.py.
para-plr / para-foe: the slower Snorlax's Body Slam (secondary Paralysis, the turn's last move) paralyses the faster Leftovers holder (Chansey), whose end-turn heal follows the
paralysis status icon (T2G s5663 d40 / s9420 d6).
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


LEFTOVERS = 200
S = {
    "para-plr": dict(player=[mon(113, 50, [69], LEFTOVERS, 252)] * 3, opp=[mon(143, 50, [34])] * 3, turns=4),
    "para-foe": dict(player=[mon(143, 50, [34])] * 3, opp=[mon(113, 50, [69], LEFTOVERS, 252)] * 3, turns=4),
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
        json.dump(lab, open(LAB / f"hic9-{name}-{scene}.json", "w"))
    print("hic9-" + name)
