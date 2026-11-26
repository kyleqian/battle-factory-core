#!/usr/bin/env python3
"""lkc1: locked-move continuation labs (tools/battle-lab/lkc1-*-{on,off}.json): Ice Ball / Rollout / Outrage locked for several turns against a Dragon Rage foe.
the locker is Rattata L100 (fast) or Shuckle L100 (slow), the other side uses Dragon Rage (fixed 40; the player mashes A every 30 frames when it is not the locker).
a = player fast locker, c = player slow locker, d = foe fast locker, b = foe slow locker.
mhwg / mhwg-ctl: the player (Rattata L100, fast) uses Fury Swipes (154) / Scratch (10), the foe (Shuckle L100) Water Gun (55): the next action after a multi-hit end (T2Y s2736 d1, WATER_GUN +18).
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


MOVES = {"iceball": 301, "rollout": 205, "outrage": 200}
SB = 82
RAT, SHU, SNO = (19, 100), (213, 100), (143, 100)
SCEN = {"a": (RAT, True, SHU), "b": (SHU, False, RAT), "c": (SHU, True, RAT), "d": (RAT, False, SHU)}
ROLLOUT_SCEN = {"a": (RAT, True, SNO), "b": (SHU, False, RAT), "c": (SHU, True, RAT), "d": (RAT, False, SNO)}  # Rock vs Shuckle is resisted: a "not very effective" print the neutral targets avoid
want = sys.argv[1:]
for mv, mid in MOVES.items():
    for sc, (locker, player_locks, other) in (ROLLOUT_SCEN if mv == "rollout" else SCEN).items():
        name = f"lkc1-{mv}-{sc}"
        if want and name not in want:
            continue
        lm, om = mon(locker[0], locker[1], [mid]), mon(other[0], other[1], [SB])
        for scene in ("on", "off"):
            lab = json.loads(json.dumps(base_on))
            lab["profile"] = f"battle-scene-{scene}"
            lab["overrides"]["parties"] = {"player": [lm if player_locks else om] * 3, "opponent": [om if player_locks else lm] * 3}
            seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 3600, "buttons": []}]
            if not player_locks:  # the player picks Dragon Rage every turn: an A press every 30 frames
                seg = [s for _ in range(130) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
            lab["trace"]["segments"] = seg
            json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
        print(name)

for name, first in (("lkc1-mhwg", 154), ("lkc1-mhwg-ctl", 10)):
    if want and name not in want:
        continue
    pm, fm = mon(RAT[0], RAT[1], [first]), mon(SHU[0], SHU[1], [55])
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [pm] * 3, "opponent": [fm] * 3}
        lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
        json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
    print(name)
