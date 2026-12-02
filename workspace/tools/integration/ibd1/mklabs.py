#!/usr/bin/env python3
"""ibd1: the locked Ice Ball / Rollout turn right after the weather-end print (BattleScript_SandStormHailEnds) (tools/battle-lab/ibd1-*.json), both scenes. usage: mklabs.py
wend-*: player Rattata L10 [Defense Curl, <locked move>] vs Golem L50 Sandstorm x4: turn 1 Defense Curl (the foe casts), turn 2 starts the locked move; the sandstorm ends at the end of turn 5, so
turn 6 is the locked turn that directly follows 'The sandstorm subsided!' (T2V s192 d13 shape: Hail ends, then the locked Ice Ball)."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move):
    moves = list(move) if isinstance(move, (list, tuple)) else [move] * 4
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
def A(n): return {"frames": n, "buttons": ["A"]}
def idle(n): return {"frames": n, "buttons": []}
def lab(name, scene, pl, op, segs, seed=1):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": {"segments": segs}}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
RAT, GOLEM = 19, 76
DEFENSE_CURL, SANDSTORM, ROLLOUT, ICE_BALL = 111, 201, 205, 301
segs = [A(2), idle(18), A(2), idle(1100), A(2), idle(18), {"frames": 2, "buttons": ["RIGHT"]}, idle(18), A(2), idle(4200)]
for scene in ("on", "off"):
    for nm, mv in (("iceball", ICE_BALL), ("rollout", ROLLOUT)):
        lab(f"ibd1-wend-{nm}", scene, [(RAT, 10, [DEFENSE_CURL, mv, DEFENSE_CURL, DEFENSE_CURL])] * 3, [(GOLEM, 50, SANDSTORM)] * 3, segs)
