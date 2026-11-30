#!/usr/bin/env python3
"""rst1: the first action after a Rest. Names rst1-<shape>-s<seed>-{on,off}. usage: makeLabs.py shape seed [seed ...]
Player-Rest shapes (player fast Snorlax: turn 1 Belly Drum halves its hp (no damage roll) so Rest is legal, turn 2 Rest, then the foe's repeated move):
  pl-<m> with m in dig / sb (Solar Beam) / rw (Razor Wind) / bs (Body Slam) / ice (Ice Beam) / bell (Harden) = the foe's move (foe slow Snorlax).
Foe-Rest shapes (foe fast Snorlax Rest x4; the player slow, moves [Surf, m]: turn 1 the foe's Rest fails at full HP and Surf hits, turn 2 the foe's Rest works, then the player's m (a charge turn for dig / sb / rw), turn 3 the strike):
  fo-<m>."""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SNORLAX = 143
BELLY, REST, DIG, SB, RW, BS, ICE, HARDEN, SURF = 187, 156, 91, 76, 13, 34, 58, 106, 57
MV = {"dig": DIG, "sb": SB, "rw": RW, "bs": BS, "ice": ICE, "bell": HARDEN}


def mon(moves, fast):
    return {"species": SNORLAX, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


A, W = {"frames": 2, "buttons": ["A"]}, lambda n: {"frames": n, "buttons": []}
T_MOVE0 = [A, W(18), A]
T_MOVE1 = [A, W(18), {"frames": 2, "buttons": ["RIGHT"]}, W(10), A]
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
side, m = shape.split("-", 1)
if side == "pl":
    pl, fo, seg = [mon([BELLY, REST], True)] * 3, [mon([MV[m]], False)] * 3, T_MOVE0 + [W(1100)] + T_MOVE1 + [W(1300)]
else:
    pl, fo, seg = [mon([SURF, MV[m]], False)] * 3, [mon([REST], True)] * 3, T_MOVE0 + [W(1100)] + T_MOVE1 + [W(2200)]
base_on = json.load(open(LAB / "snd3-batonpass-opp-on.json"))
for seed in seeds:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": pl, "opponent": fo}
        lab["trace"]["segments"] = seg
        lab["trace"].pop("captureFrames", None)
        json.dump(lab, open(LAB / f"rst1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"rst1-{shape}-s{seed}")
