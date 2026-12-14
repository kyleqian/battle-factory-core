#!/usr/bin/env python3
"""tbd4 lab generator: tools/battle-lab/tbd4-<name>-{on,off}.json (overrides.parties, 3 mons a side).
A poison / burn tick followed by the wrap tick of the same battler (the TURN_TRAP animation behind the status tick's hp bar), and later rows."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0, slot=1):
    ms = (list(moves) + [moves[-1]] * 4)[:4]
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": ms, "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


FILLER = (19, [2], 2)
TENTACRUEL, SNORLAX, PIDGEOT, MACHOP = 73, 143, 18, 66
WRAP, TOXIC, POISONPOWDER, WISP, SPLASH, BIND, TACKLE = 35, 92, 77, 261, 150, 20, 33
DIVE, REST, CHESTO, RATTATA, SANDSTORM = 291, 156, 134, 19, 201
# name: (player lead, opponent lead, player move slot per turn)
LABS = {
    "wt-toxic": ((TENTACRUEL, [WRAP, TOXIC], 50), (SNORLAX, [SPLASH], 50), [0, 1, 1]),
    "wt-psn": ((TENTACRUEL, [WRAP, POISONPOWDER], 50), (SNORLAX, [SPLASH], 50), [0, 1, 1]),
    "wt-brn": ((TENTACRUEL, [WRAP, WISP], 50), (SNORLAX, [SPLASH], 50), [0, 1, 1]),
    "tw-toxic": ((TENTACRUEL, [TOXIC, WRAP], 50), (SNORLAX, [SPLASH], 50), [0, 1, 1]),
    "wt-toxic-l20": ((TENTACRUEL, [WRAP, TOXIC], 50), (SNORLAX, [SPLASH], 20), [0, 1, 1]),
    "wt-psn-l20": ((TENTACRUEL, [WRAP, POISONPOWDER], 50), (SNORLAX, [SPLASH], 20), [0, 1, 1]),
    "sand-rest-dive": ((RATTATA, [SANDSTORM, REST], 50, CHESTO), (TENTACRUEL, [DIVE], 20), [0, 1, 1]),
    "rest-dive": ((TENTACRUEL, [POISONPOWDER, DIVE], 20), (RATTATA, [REST], 50, CHESTO), [0, 1, 1]),
}


def trace(slots):
    segs, cur = [], 0
    for s in slots:
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
        if s != cur:
            segs += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 8, "buttons": []}]
            cur = s
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    return {"segments": segs}


def build(name, scene, seed=1):
    p, o, slots = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p)] + [mon(*FILLER)] * 2, "opponent": [mon(*o)] + [mon(*FILLER)] * 2}},
        "trace": trace(slots),
    }


if __name__ == "__main__":
    names = sys.argv[1:] or list(LABS)
    for n in names:
        for scene in ("on", "off"):
            with open(os.path.join(HERE, f"tbd4-{n}-{scene}.json"), "w") as f:
                json.dump(build(n, scene), f, separators=(",", ":"))
