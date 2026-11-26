#!/usr/bin/env python3
"""sac1: Scene ON infatuated FIRST mover whose move enters through a longer effect script (Facade / Bite 5 instructions before the print, Tackle 3, Seismic Toss 2).
Jolteon (faster, female) vs Snorlax (male, Attract): turn 1 Attract lands, later turns open with the infatuated Jolteon's move or its "immobilized by love" print.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/sac1-*.json)"""
import json
from pathlib import Path

IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, gender="male"):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0,
            "abilitySlot": 0, "friendship": 70, "gender": gender, "shiny": False}


def lab(name, player, opponent, turns, wait, slots=None):
    segs = []
    for t in range(turns):
        pick = [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 18, "buttons": []}] if slots is not None and slots[t] == 1 else []
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + pick + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": player, "opponent": opponent}}, "trace": {"segments": segs}}
    Path(f"tools/battle-lab/{name}.json").write_text(json.dumps(d, indent=1) + "\n")


filler = lambda: [mon(129, [33] * 4), mon(1, [33] * 4)]
for name, move in (("facade", 263), ("bite", 44), ("tackle", 33), ("seismic", 69)):
    lab(f"sac1-inlove-{name}-on", [mon(143, [213] * 4)] + filler(), [mon(135, [move] * 4, gender="female")] + filler(), 5, 900)
# The same entries with the faster mon put to sleep (Spore): "is fast asleep!" / wake-up heads before Facade (u 5) / Tackle (u 3).
for name, move in (("facade", 263), ("tackle", 33)):
    lab(f"sac1-asleep-{name}-on", [mon(143, [147] * 4)] + filler(), [mon(135, [move] * 4, gender="female")] + filler(), 5, 900)
# Infatuated then confused: turn 1 Attract (slot 0), later turns Confuse Ray (slot 1); the faster Jolteon opens with the Confused head -> InLove head chain.
for name, move in (("seismic", 69), ("tackle", 33)):
    lab(f"sac1-confinlove-{name}-on", [mon(143, [213, 109, 33, 33])] + filler(), [mon(135, [move] * 4, gender="female")] + filler(), 6, 900, slots=[0, 1, 1, 1, 1, 1])
# The same entry run long enough for the confusion to wear off while the infatuation stays: ConfusedNoMore head -> InLove head.
lab("sac1-nomorelove-seismic-on", [mon(143, [213, 109, 33, 33])] + filler(), [mon(135, [69] * 4, gender="female")] + filler(), 12, 900, slots=[0] + [1] * 11)
