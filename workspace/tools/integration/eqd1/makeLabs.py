#!/usr/bin/env python3
"""eqd1 (copy of btn2/makeLabs.py): ROM labs for the first action after a Baton Pass replacement's switch-in (t2k17 lead 2) and Earthquake -> Ice Beam (lead 7).
Names btn2-<shape>-s<seed>-{on,off}.   usage: makeLabs.py shape seed [seed ...]
shapes: bp-fo-slam (foe fast Ninjask Baton Passes, the player's Body Slam follows in the same turn)
        bp-fo-t2 (same, then a second turn: the replacement mon acts first / next)
        bp-pl-slam (player fast Baton Pass via the party menu, the foe's Body Slam follows)
        eq-ice-pl / eq-ice-fo (Earthquake then Ice Beam, the player's / the foe's Earthquake first)
        ice-eq-pl / ice-eq-fo (Ice Beam then Earthquake, the player's / the foe's Ice Beam first)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
BATON, SLAM, EQ, ICE, HARDEN = 226, 34, 89, 58, 106
NINJASK, RATTATA, GOLEM, SNORLAX, DUGTRIO, JOLTEON, STEELIX = 291, 19, 76, 143, 51, 135, 208


def mon(species, moves, fast, item=0):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


A, W = {"frames": 2, "buttons": ["A"]}, lambda n: {"frames": n, "buttons": []}
TURN = [A, W(18), A]  # move 0, no target prompt (singles)
PARTY_PICK = [W(300), {"frames": 2, "buttons": ["DOWN"]}, W(20), {"frames": 2, "buttons": ["DOWN"]}, W(20), A, W(40), A]  # snd3-batonpass-player-on

SHAPES = {
    "bp-fo-slam": ([mon(SNORLAX, [SLAM], False)] * 3, [mon(NINJASK, [BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], TURN + [W(1300)]),
    "bp-fo-t2": ([mon(SNORLAX, [SLAM], False)] * 3, [mon(NINJASK, [BATON], True), mon(GOLEM, [SLAM], False), mon(GOLEM, [SLAM], False)], TURN + [W(1100)] + TURN + [W(1100)]),
    "bp-pl-slam": ([mon(NINJASK, [BATON], True), mon(GOLEM, [HARDEN], False), mon(GOLEM, [HARDEN], False)], [mon(SNORLAX, [SLAM], False)] * 3, TURN + PARTY_PICK + [W(1100)]),
    "eq-ice-pl": ([mon(DUGTRIO, [EQ], True)] * 3, [mon(SNORLAX, [ICE], False)] * 3, TURN + [W(1300)]),
    "eq-ice-fo": ([mon(SNORLAX, [ICE], False)] * 3, [mon(DUGTRIO, [EQ], True)] * 3, TURN + [W(1300)]),
    "ice-eq-pl": ([mon(SNORLAX, [ICE], True)] * 3, [mon(DUGTRIO, [EQ], False)] * 3, TURN + [W(1300)]),
    "eq-ice-se-pl": ([mon(DUGTRIO, [EQ], True)] * 3, [mon(GOLEM, [ICE], False)] * 3, TURN + [W(1300)]),
    "eq-ice-crit-pl": ([mon(DUGTRIO, [EQ], True, 198)] * 3, [mon(SNORLAX, [ICE], False)] * 3, TURN + [W(1300)]),
    "eq-ice-crit-fo": ([mon(SNORLAX, [ICE], False)] * 3, [mon(DUGTRIO, [EQ], True, 198)] * 3, TURN + [W(1300)]),
    "eq-ice-se-crit-pl": ([mon(DUGTRIO, [EQ], True, 198)] * 3, [mon(GOLEM, [ICE], False)] * 3, TURN + [W(1300)]),
    "eq-ice-se-crit-fo": ([mon(GOLEM, [ICE], False)] * 3, [mon(DUGTRIO, [EQ], True, 198)] * 3, TURN + [W(1300)]),
    "eq-ice-se-fo": ([mon(GOLEM, [ICE], False)] * 3, [mon(DUGTRIO, [EQ], True)] * 3, TURN + [W(1300)]),
    "eq-ice-sx-crit-pl": ([mon(DUGTRIO, [EQ], True, 198)] * 3, [mon(STEELIX, [ICE], False)] * 3, TURN + [W(1300)]),
    "eq-ice-sx-crit-fo": ([mon(STEELIX, [ICE], False)] * 3, [mon(DUGTRIO, [EQ], True, 198)] * 3, TURN + [W(1300)]),
    "ice-eq-se-pl": ([mon(GOLEM, [ICE], True)] * 3, [mon(DUGTRIO, [EQ], False)] * 3, TURN + [W(1300)]),
    "ice-eq-se-fo": ([mon(DUGTRIO, [EQ], False)] * 3, [mon(GOLEM, [ICE], True)] * 3, TURN + [W(1300)]),
    "ice-eq-fo": ([mon(DUGTRIO, [EQ], False)] * 3, [mon(SNORLAX, [ICE], True)] * 3, TURN + [W(1300)]),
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
        json.dump(lab, open(LAB / f"eqd1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"eqd1-{shape}-s{seed}")
