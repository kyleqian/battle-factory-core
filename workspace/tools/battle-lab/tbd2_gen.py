#!/usr/bin/env python3
"""tbd2 lab generator: writes tools/battle-lab/tbd2-<name>-{on,off}.json (overrides.parties, 3 mons a side)."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, move, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


FILLER = [(19, 2), (19, 2)]
TENTACRUEL, TYRANITAR, PUPITAR, POLITOED, MACHOP, DIGLETT, PIDGEOT = 73, 248, 247, 186, 66, 50, 18
SANDSTORM, RAINDANCE = 201, 240
BIND, DIG, FLY, TACKLE, SEISMIC, TOXIC, POISONPOWDER, WISP = 20, 91, 19, 33, 69, 92, 77, 261
EXEGGCUTE, SOLARBEAM, SNORLAX = 102, 76, 143
# name: (player lead, opponent lead); (species, move, level)
LABS = {
    "sand-bind-ty": ((PUPITAR, SANDSTORM, 50), (TENTACRUEL, BIND, 50)),
    "sand-bind-mach": ((MACHOP, SANDSTORM, 50), (TENTACRUEL, BIND, 50)),
    "sand-bind-rock": ((MACHOP, SANDSTORM, 50), (PUPITAR, BIND, 50)),
    "sand-bind-imm": ((PUPITAR, SANDSTORM, 50), (PUPITAR, BIND, 46)),
    "rain-bind": ((POLITOED, RAINDANCE, 50), (TENTACRUEL, BIND, 50)),
    "psn-dig": ((DIGLETT, DIG, 40), (TENTACRUEL, TOXIC, 50)),
    "psn-fly": ((PIDGEOT, FLY, 40), (TENTACRUEL, TOXIC, 50)),
    "psn-tackle": ((DIGLETT, TACKLE, 40), (TENTACRUEL, TOXIC, 50)),
    "psn-sb": ((EXEGGCUTE, SOLARBEAM, 40), (TENTACRUEL, TOXIC, 50)),
    "psn-sb-lf": ((EXEGGCUTE, SOLARBEAM, 40), (SNORLAX, TOXIC, 20)),
    "brn-sb-lf": ((EXEGGCUTE, SOLARBEAM, 40), (SNORLAX, WISP, 20)),
    "pp-dig": ((DIGLETT, DIG, 40), (TENTACRUEL, POISONPOWDER, 50)),
    "brn-dig": ((DIGLETT, DIG, 40), (TENTACRUEL, WISP, 50)),
    "brn-fly": ((PIDGEOT, FLY, 40), (TENTACRUEL, WISP, 50)),
    "brn-tackle": ((DIGLETT, TACKLE, 40), (TENTACRUEL, WISP, 50)),
}


def trace(turns):
    segs = []
    for _ in range(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    return {"segments": segs}


def build(name, scene, seed=1, turns=2):
    (p, o) = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p[:2], p[2])] + [mon(*f) for f in FILLER], "opponent": [mon(*o[:2], o[2])] + [mon(*f) for f in FILLER]}},
        "trace": trace(turns),
    }


if __name__ == "__main__":
    names = sys.argv[1:] or list(LABS)
    for n in names:
        for scene in ("on", "off"):
            with open(os.path.join(HERE, f"tbd2-{n}-{scene}.json"), "w") as f:
                json.dump(build(n, scene), f, separators=(",", ":"))
