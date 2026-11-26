#!/usr/bin/env python3
"""lsd2: Scene ON stat-up moves at the stage cap (`pause B_WAIT_TIME_SHORT; goto BattleScript_StatUpPrintString`) with a Leech Seed drain behind them.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/lsd2-*.json)"""
import json
from pathlib import Path

IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, gender="male"):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0,
            "abilitySlot": 0, "friendship": 70, "gender": gender, "shiny": False}


def lab(name, player, opponent, turns, wait):
    segs = []
    for _ in range(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": player, "opponent": opponent}}, "trace": {"segments": segs}}
    Path(f"tools/battle-lab/{name}.json").write_text(json.dumps(d, indent=1) + "\n")


filler = lambda: [mon(129, [33] * 4), mon(1, [33] * 4)]
# The capped mover acts first (Chansey outspeeds Snorlax): Double Team to +6 (turn 1 is the intro), the 8th is "won't go higher", then the seeded drain.
lab("lsd2-dtcap-first-on", [mon(113, [104] * 4, gender="female")] + filler(), [mon(143, [73] * 4)] + filler(), 8, 1000)
# The capped mover acts second (Snorlax is slower): Swords Dance +2 x3, the 4th is capped.
lab("lsd2-sdcap-second-on", [mon(143, [14] * 4)] + filler(), [mon(113, [73] * 4, gender="female")] + filler(), 4, 1000)
