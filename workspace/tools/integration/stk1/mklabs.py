#!/usr/bin/env python3
"""stk1: the semi-invulnerable STRIKE turn (BattleScript_SecondTurnSemiInvulnerable) after each kind of predecessor action (tools/battle-lab/stk1-*.json), both scenes. usage: mklabs.py
skillswap-*: player Rattata L100 (faster) Skill Swap x4 vs the L50 foe digger (turn 1 the swap works, turn 2 it fails on the underground foe, then the foe's strike; T2U s2865 d11 shape).
sandpl-*: player Rattata L50 digs (faster), the slow Snorlax foe casts Sandstorm: turn 2 opens with the locked strike straight after the sandstorm tick (T2X s1328 d16 shape: the strike is the turn's first action)."""
import json, os, sys
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move, item=0):
    moves = list(move) if isinstance(move, (list, tuple)) else [move] * 4
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": moves, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
def A(n): return {"frames": n, "buttons": ["A"]}
def idle(n): return {"frames": n, "buttons": []}
def lab(name, scene, pl, op, segs, seed=1):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": {"segments": segs}}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
RAT, WARTORTLE, SNORLAX = 19, 8, 143
DIG, SKILL_SWAP, SANDSTORM = 91, 285, 201
two = [A(2), idle(18), A(2), idle(1150), A(2), idle(18), A(2), idle(900)]
for scene in ("on", "off"):
    lab("stk1-skillswap-dig", scene, [(RAT, 100, SKILL_SWAP)] * 3, [(WARTORTLE, 50, DIG)] * 3, two)
    lab("stk1-sandpl-dig", scene, [(RAT, 50, DIG)] * 3, [(SNORLAX, 50, SANDSTORM)] * 3, [A(2), idle(18), A(2), idle(1800)])
    for nm, mv in (("harden", 106), ("tackle", 33), ("faketears", 313), ("helpinghand", 270), ("metalsound", 102)):
        lab(f"stk1-{nm}-dig", scene, [(RAT, 50, DIG)] * 3, [(SNORLAX, 50, mv)] * 3, [A(2), idle(18), A(2), idle(1800)])
    lab("stk1-sandfoe-dig", scene, [(RAT, 50, DIG)] * 3, [(RAT, 100, SANDSTORM)] * 3, [A(2), idle(18), A(2), idle(1800)])
    lab("stk1-hhsand-dig", scene, [(RAT, 50, [SANDSTORM, DIG, SANDSTORM, SANDSTORM])] * 3, [(SNORLAX, 50, 270)] * 3,
        [A(2), idle(18), A(2), idle(1300), A(2), idle(18), {"frames": 2, "buttons": ["RIGHT"]}, idle(18), A(2), idle(1800)])
    GOLEM, ROLLOUT = 76, 205
    lab("stk1-rollsand-fast", scene, [(RAT, 50, ROLLOUT)] * 3, [(GOLEM, 50, SANDSTORM)] * 3, [A(2), idle(18), A(2), idle(2200)])
    lab("stk1-rollsand-slow", scene, [(RAT, 10, ROLLOUT)] * 3, [(GOLEM, 50, SANDSTORM)] * 3, [A(2), idle(18), A(2), idle(2200)])
    lab("stk1-lsko", scene, [(RAT, 50, [73, 82, 73, 73])] * 3, [(129, 22, 106)] * 3,
        [A(2), idle(18), A(2), idle(1150), A(2), idle(18), {"frames": 2, "buttons": ["RIGHT"]}, idle(18), A(2), idle(1700)])
