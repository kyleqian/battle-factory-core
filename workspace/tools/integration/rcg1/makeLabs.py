#!/usr/bin/env python3
"""rcg1: ROM labs for the action after a recoil print / a failed-print tail. Writes tools/battle-lab/rcg1-*.json (run labCompare --scene both)."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'battle-lab')
IV = {k: 31 for k in ('hp', 'attack', 'defense', 'speed', 'spAttack', 'spDefense')}
EV0 = {k: 0 for k in IV}
def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV0, "moves": moves if isinstance(moves, list) else [moves] * 4,
            "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
def lab(name, player, opponent, frames=900):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2,
         "trainerId": 110, "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [player] + [mon(19, 2)] * 2, "opponent": [opponent] + [mon(19, 69)] * 2}},
         "trace": {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": frames, "buttons": []}]}}
    json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'))
RAT, SNORLAX, VOLT = 19, 143, 100
for tag, mv in (('de', 38), ('td', 36), ('st', 165)):
    lab(f'rcg1-{tag}-plr-first', mon(RAT, mv), mon(SNORLAX, 69))      # recoil by the player (faster), then the foe's Seismic Toss
    lab(f'rcg1-{tag}-foe-first', mon(SNORLAX, 69), mon(RAT, mv))      # recoil by the foe (faster), then the player's Seismic Toss
lab('rcg1-attract-fail-plr-first', mon(VOLT, 213), mon(SNORLAX, 69))   # genderless attacker: "But it failed!", then the foe's Seismic Toss
lab('rcg1-attract-fail-foe-first', mon(SNORLAX, 69), mon(VOLT, 213))

def lab2(name, player, opponent, move2):
    seg = lambda f, b: {"frames": f, "buttons": b}
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2,
         "trainerId": 110, "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [player] + [mon(19, 2)] * 2, "opponent": [opponent] + [mon(19, 69)] * 2}},
         "trace": {"segments": [seg(2, ["A"]), seg(18, []), seg(2, ["A"]), seg(750, []), seg(2, ["A"]), seg(30, []), seg(2, ["RIGHT"]), seg(30, []), seg(2, ["A"]), seg(800, [])]}}
    json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'))
# turn 1: Substitute (or Splash) by the player; turn 2: the recoil move (move 2), then the foe's Seismic Toss
for tag, mv in (('st', 165), ('de', 38)):
    lab2(f'rcg1-{tag}-doll-plr', mon(RAT, [164, mv, 150, 150]), mon(SNORLAX, 69), mv)
    lab2(f'rcg1-{tag}-nodoll-plr', mon(RAT, [150, mv, 150, 150]), mon(SNORLAX, 69), mv)
# both sides use the recoil move: the second action is itself an EffectRecoil (s2440 d65 shape)
lab('rcg1-st-st-plr-first', mon(RAT, 165), mon(SNORLAX, 165))
lab('rcg1-st-st-foe-first', mon(SNORLAX, 165), mon(RAT, 165))
lab('rcg1-de-de-plr-first', mon(RAT, 38), mon(SNORLAX, 38))
