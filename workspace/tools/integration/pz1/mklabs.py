#!/usr/bin/env python3
"""pz1 labs (tools/battle-lab/pz1-*-{on,off}.json), from wtl1-rain-player-on.json like wtk1/mklabs.py.
wishsand: the player (Rattata) casts Wish (turn 1) and Sandstorm (turn 2) against a Splashing foe: the end of turn 2 prints the full-HP Wish, then the sandstorm line and tick (T2G s9034 d20).
wrapsand: the player casts Sandstorm (turn 1) then Splashes; the foe Wraps every turn (BattleScript_WrapTurnDmg after the weather tick; T2G s8246 d6).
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


# name: (player moves, foe moves, slots)
S = {
    "wishsand": ([273, 201, 28], [28], [0, 1, 2]),
    "wrapsand": ([201, 28], [35], [0, 1, 1]),
    "firesand": ([201, 28], [83], [0, 1, 1]),
}
FOE = {"wrapgate": (63, 50)}
S["wrapgate"] = ([201, 28], [35], [0, 1, 1])
for name in sys.argv[1:] or list(S):
    pm, fm, slots = S[name]
    foe_species, foe_level = FOE.get(name, (143, 50))
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(19, 50, pm)] * 3, "opponent": [mon(foe_species, foe_level, fm)] * 3}
        lab["trace"]["segments"] = [s for slot in slots for s in turn(slot, 1700)]
        json.dump(lab, open(LAB / f"pz1-{name}-{scene}.json", "w"))
    print("pz1-" + name)
