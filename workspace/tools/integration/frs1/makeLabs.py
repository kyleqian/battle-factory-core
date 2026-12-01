#!/usr/bin/env python3
"""frs1: after a foe Rest. Names frs1-<shape>-s<seed>-{on,off}. usage: makeLabs.py shape seed [seed ...]
  fs-<m>   foe fast Snorlax [Rest, m] (m: dig / sb / ice), player slow Snorlax [Surf, Harden]: turn 1 Surf (foe's Rest fails at full HP or the foe strikes), then Harden x3; the ROM decides what the foe's AI picks.
  fo3-<m>  rst1's fo shape (foe fast Rest x4, player slow [Surf, m]) plus a THIRD player turn: turn 2 the Rest takes, turn 3 the foe sleeps and the player uses m again (a strike / ordinary move after the sleeping turn)."""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SNORLAX = 143
REST, DIG, SB, ICE, HARDEN, SURF = 156, 91, 76, 58, 106, 57
MV = {"dig": DIG, "sb": SB, "ice": ICE}


def mon(moves, fast):
    return {"species": SNORLAX, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


A, W = {"frames": 2, "buttons": ["A"]}, lambda n: {"frames": n, "buttons": []}
T_MOVE0 = [A, W(18), A]
T_MOVE1 = [A, W(18), {"frames": 2, "buttons": ["RIGHT"]}, W(10), A]
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
kind, m = shape.split("-", 1)
if kind == "fs":
    pl, fo, seg = [mon([SURF, HARDEN], False)] * 3, [mon([REST, MV[m]], True)] * 3, T_MOVE0 + [W(1100)] + T_MOVE1 + [W(1100)] + T_MOVE1 + [W(1100)] + T_MOVE1 + [W(1500)]
elif kind == "fo3":
    pl, fo, seg = [mon([SURF, MV[m]], False)] * 3, [mon([REST], True)] * 3, T_MOVE0 + [W(1100)] + T_MOVE1 + [W(1100)] + T_MOVE1 + [W(2200)]
else:
    raise SystemExit(f"unknown shape {shape}")
base_on = json.load(open(LAB / "snd3-batonpass-opp-on.json"))
for seed in seeds:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": pl, "opponent": fo}
        lab["trace"]["segments"] = seg
        lab["trace"].pop("captureFrames", None)
        json.dump(lab, open(LAB / f"frs1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"frs1-{shape}-s{seed}")
