#!/usr/bin/env python3
"""lkr2: the player's locked Ice Ball / Rollout turn after the foe's faint-replacement send-in AND a BattleScript_WishButFullHp print (T2V s192 d13 turn 3), tools/battle-lab/lkr2-*-{on,off}.json.
player Rattata L100 [Defense Curl, <locked move>]: turn 1 Defense Curl while the foe lead (Rattata L3, Wish x4) sets a Wish; turn 2 the locked move KOs it, the replacement (Snorlax L100, Dragon Rage) is full HP
so the Wish comes true as WishButFullHp at the end of turn 2, and turn 3 is the locked turn without a menu. usage: mklabs.py"""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move):
    moves = list(move) if isinstance(move, (list, tuple)) else [move] * 4
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
def A(n): return {"frames": n, "buttons": ["A"]}
def B(n): return {"frames": n, "buttons": ["B"]}
def idle(n): return {"frames": n, "buttons": []}
def lab(name, scene, pl, op, segs, seed=1):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": {"segments": segs}}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
RAT, SNORLAX = 19, 143
DEFENSE_CURL, DRAGON_RAGE, WISH, ROLLOUT, ICE_BALL = 111, 82, 273, 205, 301
segs = [A(2), idle(18), A(2), idle(1100), A(2), idle(18), {"frames": 2, "buttons": ["RIGHT"]}, idle(18), A(2), idle(400)]
segs += [s for _ in range(10) for s in (B(2), idle(118))] + [idle(60)]
for scene in ("on", "off"):
    for nm, mv in (("iceball", ICE_BALL), ("rollout", ROLLOUT)):
        lab(f"lkr2-wish-{nm}", scene, [(RAT, 100, [DEFENSE_CURL, mv, DEFENSE_CURL, DEFENSE_CURL])] * 3,
            [(RAT, 3, WISH), (SNORLAX, 100, DRAGON_RAGE), (SNORLAX, 100, DRAGON_RAGE)], segs)
