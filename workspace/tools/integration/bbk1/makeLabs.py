#!/usr/bin/env python3
"""bbk1 (2nd run): ROM labs for Brick Break followed by the other side's action (s3762 d24: a no-effect Brick Break on a Ghost, then Shadow Ball). Writes tools/battle-lab/bbk1-bb-*.json."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'battle-lab')
IV = {k: 31 for k in ('hp', 'attack', 'defense', 'speed', 'spAttack', 'spDefense')}
EV0 = {k: 0 for k in IV}
def mon(species, moves, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV0, "moves": moves if isinstance(moves, list) else [moves] * 4,
            "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
seg = lambda f, b: {"frames": f, "buttons": b}
def lab(name, player, opponent, turns=1):
    t = [seg(2, ["A"]), seg(18, [])]
    for _ in range(turns):
        t += [seg(2, ["A"]), seg(1000 if turns == 1 else 700, [])] if _ == 0 else [seg(2, ["A"]), seg(18, []), seg(2, ["A"]), seg(800, [])]
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2,
         "trainerId": 110, "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [player] + [mon(19, 2)] * 2, "opponent": [opponent] + [mon(19, 69)] * 2}},
         "trace": {"segments": t}}
    json.dump(d, open(os.path.join(OUT, name + '.json'), 'w'))
MACHAMP, MISDREAVUS, VAPOREON = 68, 200, 134
BB, SB, REFLECT, LS = 280, 247, 115, 113
# Brick Break on a Ghost (no effect), then Shadow Ball; first-mover set by the level
lab('bbk1-bb-ghost-plr-first', mon(MACHAMP, BB, 100), mon(MISDREAVUS, SB))
lab('bbk1-bb-ghost-foe-first', mon(MISDREAVUS, SB), mon(MACHAMP, BB, 100))
lab('bbk1-bb-ghost-plr-second', mon(MACHAMP, BB), mon(MISDREAVUS, SB))
lab('bbk1-bb-ghost-foe-second', mon(MISDREAVUS, SB), mon(MACHAMP, BB))
# Brick Break on a Normal-damage target, then Shadow Ball (no wall)
lab('bbk1-bb-hit-plr-first', mon(MACHAMP, BB, 100), mon(VAPOREON, SB))
lab('bbk1-bb-hit-foe-first', mon(VAPOREON, SB), mon(MACHAMP, BB, 100))
# s2440 d57: a failed Attract (genderless Voltorb) then the other side's Struggle (move 165 on a level-50 Rattata); first-mover set by the level
VOLTORB, RATTATA, ATTRACT, STRUGGLE = 100, 19, 213, 165
lab('bbk1-att-st-foe-first', mon(RATTATA, STRUGGLE), mon(VOLTORB, ATTRACT, 100))
lab('bbk1-att-st-plr-first', mon(VOLTORB, ATTRACT, 100), mon(RATTATA, STRUGGLE))
