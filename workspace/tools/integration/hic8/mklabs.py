#!/usr/bin/env python3
"""hic8 labs (tools/battle-lab/hic8-*-{on,off}.json), from wtl1-rain-player-on.json like hic6/mklabs.py.
bpass: the player's Chansey Seismic-Tosses the faster foe Rattata (Leftovers, Harden), then Baton Passes (turn 2, second move slot, replacement chosen on the party screen); the foe's end-turn Leftovers
heal (`ItemHealHP_End2`) follows the Baton Pass send-in (T2J s7700 d14).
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


def press(*b, hold=2, wait=18):
    return [{"frames": hold, "buttons": list(b)}, {"frames": wait, "buttons": []}]


S = {
    "bpass": dict(
        player=[mon(113, 50, [69, 226])] * 3, opp=[mon(19, 50, [106], LEFTOVERS)] * 3,
        trace=press("A") + press("A", wait=1100) + press("A", wait=30) + press("RIGHT", wait=30) + press("A", wait=620) + press("RIGHT", wait=30) + press("A", wait=30) + press("A", wait=1200) + press("A") + press("A", wait=1100),
    ),
}
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        lab["trace"]["segments"] = s["trace"]
        json.dump(lab, open(LAB / f"hic8-{name}-{scene}.json", "w"))
    print("hic8-" + name)
