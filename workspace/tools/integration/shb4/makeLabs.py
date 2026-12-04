#!/usr/bin/env python3
"""shb4: a Shell Bell multi-hit user (Omastar) vs a bulky resisting Metagross whose Quick Attack goes first, so the 1-HP Shell Bell heal chain runs between the loop's hits (T2O s9106 d14).
usage: makeLabs.py [SEEDS]  (run from workspace/; writes tools/battle-lab/shb4-{sc,pm,fa}-{player,opponent}-s<seed>-{on,off}.json)"""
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
METAGROSS = 376
QUICK_ATTACK = 98
USERS = {"sc": (139, 131), "pm": (139, 42), "fa": (139, 31)}  # Omastar: Spike Cannon / Pin Missile / Fury Attack
tags = sys.argv[2].split(",") if len(sys.argv) > 2 else list(USERS)
for tag in tags:
    sp, mv = USERS[tag]
    for seed in range(1, int(sys.argv[1]) + 1 if len(sys.argv) > 1 else 9):
        for scene in ("on", "off"):
            user = [mon(sp, [mv] * 4, item=SHELL_BELL)] + filler()
            foe = [mon(METAGROSS, [QUICK_ATTACK] * 4)] + filler()
            lab(f"shb4-{tag}-player-s{seed}-{scene}", scene, user, foe, seed, 2, 1000)
            lab(f"shb4-{tag}-opponent-s{seed}-{scene}", scene, foe, user, seed, 2, 1000)
