#!/usr/bin/env python3
"""rst1 lead 8: Earthquake as the second action after a super-effective Dig strike. Names rst1-digeq-<shape>-s<seed>-{on,off}. usage: makeDigEqLabs.py shape seed [seed ...]
shapes: se (player slow Steelix Earthquake x4; foe fast bulky Snorlax Dig x4: turn 2 = Dig strike super effective on Steelix, then Earthquake), n (player slow Snorlax Earthquake; foe fast Snorlax Dig: the strike is neutral)."""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SNORLAX, STEELIX, EQ, DIG = 143, 208, 89, 91


def mon(species, move, fast, bulky=False):
    ev = dict(EV)
    if fast:
        ev["speed"] = 252
    if bulky:
        ev["hp"] = 252
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": ev, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


A, W = {"frames": 2, "buttons": ["A"]}, lambda n: {"frames": n, "buttons": []}
TURN = [A, W(18), A]
SHAPES = {"se": (STEELIX, True), "n": (SNORLAX, False)}
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
psp, _ = SHAPES[shape]
base_on = json.load(open(LAB / "snd3-batonpass-opp-on.json"))
for seed in seeds:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(psp, EQ, False)] * 3, "opponent": [mon(SNORLAX, DIG, True, True)] * 3}
        lab["trace"]["segments"] = TURN + [W(1100)] + TURN + [W(1500)]
        lab["trace"].pop("captureFrames", None)
        json.dump(lab, open(LAB / f"rst1-digeq-{shape}-s{seed}-{scene}.json", "w"))
    print(f"rst1-digeq-{shape}-s{seed}")
