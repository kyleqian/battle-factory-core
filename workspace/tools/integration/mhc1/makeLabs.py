#!/usr/bin/env python3
"""mhc1: a Shell Bell Spike Cannon user damaged by a faster foe's Tackle, so the held-item heal chain (BattleScript_ItemHealHP_Ret) runs between the hits of the multi-hit loop.
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/mhc1-{sc,pm}-{player,opponent}-s<seed>-{on,off}.json)"""
import json
import sys
from pathlib import Path

IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, item=0, level=50, gender="male"):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves, "ppUps": [0, 0, 0, 0], "item": item,
            "abilitySlot": 0, "friendship": 70, "gender": gender, "shiny": False}


def lab(name, scene, player, opponent, seed, turns, wait):
    segs = []
    for _ in range(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
         "overrides": {"parties": {"player": player, "opponent": opponent}}, "trace": {"segments": segs}}
    Path(f"tools/battle-lab/{name}.json").write_text(json.dumps(d, indent=1) + "\n")


filler = lambda: [mon(129, [33] * 4), mon(1, [33] * 4)]
SHELL_BELL = 219
NINJASK = 302
# user species / move / item; the foe is Ninjask (outspeeds, Tackle first) so the user is hurt when its loop starts.
USERS = {"sc": (139, 131), "pm": (139, 42)}  # Omastar: Spike Cannon / Pin Missile
for tag, (sp, mv) in USERS.items():
    for seed in range(1, int(sys.argv[1]) + 1 if len(sys.argv) > 1 else 9):
        for scene in ("on", "off"):
            user = [mon(sp, [mv] * 4, item=SHELL_BELL)] + filler()
            foe = [mon(NINJASK, [33] * 4)] + filler()
            lab(f"mhc1-{tag}-player-s{seed}-{scene}", scene, user, foe, seed, 2, 1000)
            lab(f"mhc1-{tag}-opponent-s{seed}-{scene}", scene, foe, user, seed, 2, 1000)
