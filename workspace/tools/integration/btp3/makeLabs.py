#!/usr/bin/env python3
"""btp3: ROM labs for Baton Pass carrying a Substitute / a stat stage (btn2 Left (b)). Names btp3-<shape>-s<seed>-{on,off}.   usage: makeLabs.py shape seed [seed ...]
shapes: bp-fo-sub (foe Ninjask [Substitute, Baton Pass], two turns; the AI picks, scan seeds)
        bp-fo-int (player Gyarados Intimidate lowers the foe Ninjask's Attack, then it Baton Passes to Golem: stat carry)
        bp-fo-ctl (the same with no Intimidate: control for bp-fo-int)
        bp-pl-sub / bp-pl-swd (player Ninjask Substitute / Swords Dance on turn 1, Baton Pass via the party menu on turn 2)
        bp-pl-slam (player Baton Pass, one turn, the btn2 shape)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
BATON, HARDEN, SUB, SWORDS = 226, 106, 164, 14
NINJASK, GOLEM, SNORLAX, GYARADOS = 291, 76, 143, 130


def mon(species, moves, fast, item=0):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


A, W, B = {"frames": 2, "buttons": ["A"]}, lambda n: {"frames": n, "buttons": []}, lambda b: {"frames": 2, "buttons": [b]}
TURN = [A, W(18), A]
TURN_SLOT1 = [A, W(18), B("RIGHT"), W(10), A]
PARTY_PICK = [W(300), B("DOWN"), W(20), B("DOWN"), W(20), A, W(40), A]

SHAPES = {
    "bp-fo-sub": ([mon(SNORLAX, [HARDEN], False)] * 3, [mon(NINJASK, [SUB, BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], TURN + [W(1600)] + TURN + [W(1300)]),
    "bp-fo-int": ([mon(GYARADOS, [HARDEN], False)] * 3, [mon(NINJASK, [BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], TURN + [W(1300)]),
    "bp-fo-ctl": ([mon(SNORLAX, [HARDEN], False)] * 3, [mon(NINJASK, [BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], TURN + [W(1300)]),
    "bp-pl-sub": ([mon(NINJASK, [SUB, BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], [mon(SNORLAX, [HARDEN], False)] * 3, TURN + [W(1600)] + TURN_SLOT1 + PARTY_PICK + [W(1500)]),
    "bp-pl-swd": ([mon(NINJASK, [SWORDS, BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], [mon(SNORLAX, [HARDEN], False)] * 3, TURN + [W(1600)] + TURN_SLOT1 + PARTY_PICK + [W(1500)]),
    "bp-pl-slam": ([mon(NINJASK, [BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], [mon(SNORLAX, [HARDEN], False)] * 3, TURN + PARTY_PICK + [W(1500)]),
}
base_on = json.load(open(LAB / "snd3-batonpass-opp-on.json"))
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
for seed in seeds:
    pl, fo, seg = SHAPES[shape]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": pl, "opponent": fo}
        lab["trace"]["segments"] = seg
        lab["trace"].pop("captureFrames", None)
        json.dump(lab, open(LAB / f"btp3-{shape}-s{seed}-{scene}.json", "w"))
    print(f"btp3-{shape}-s{seed}")
