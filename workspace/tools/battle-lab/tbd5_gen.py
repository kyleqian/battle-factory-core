#!/usr/bin/env python3
"""tbd5 lab generator: tools/battle-lab/tbd5-<name>-<seed>-{on,off}.json (overrides.parties, 3 mons a side).
A hidden Dive foe holding Leftovers and the player's poison tick (Poison Point from the foe's contact hit): the foe's Leftovers print comes BEFORE the player's poison tick."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0, slot=1):
    ms = (list(moves) + [moves[-1]] * 4)[:4]
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": ms, "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


FILLER = (19, [2], 2)
QWILFISH, MACHAMP = 211, 68
MACHPUNCH, EARTHQUAKE, SPLASH, DIVE = 183, 89, 150, 291
LEFTOVERS = 200
TENTACRUEL, RATTATA, POISONPOWDER, INGRAIN, SNORLAX = 73, 19, 77, 275, 143
LABS = {
    # name: (player lead, opponent lead, player move slot per turn)
    "lefty-psn": ((MACHAMP, [MACHPUNCH, EARTHQUAKE, SPLASH], 50, 0, 0), (QWILFISH, [DIVE], 50, LEFTOVERS, 0), [0, 2, 1]),
    "ingrain-psn2": ((MACHAMP, [INGRAIN, MACHPUNCH], 50, 0, 0), (SNORLAX, [POISONPOWDER], 50, 0, 0), [0, 1, 1]),
    "ingrain-psn": ((TENTACRUEL, [POISONPOWDER, SPLASH], 50), (RATTATA, [INGRAIN], 50), [0, 1, 1]),
}


def trace(slots):
    segs, cur = [], 0
    for s in slots:
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
        dx, dy = s % 2 - cur % 2, s // 2 - cur // 2
        for btn, n in (("RIGHT" if dx > 0 else "LEFT", abs(dx)), ("DOWN" if dy > 0 else "UP", abs(dy))):
            for _ in range(n):
                segs += [{"frames": 2, "buttons": [btn]}, {"frames": 8, "buttons": []}]
        cur = s
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    return {"segments": segs}


def build(name, scene, seed):
    p, o, slots = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p)] + [mon(*FILLER)] * 2, "opponent": [mon(*o)] + [mon(*FILLER)] * 2}},
        "trace": trace(slots),
    }


if __name__ == "__main__":
    name = sys.argv[1]
    seeds = [int(s) for s in sys.argv[2:]] or [1]
    for seed in seeds:
        for scene in ("on", "off"):
            with open(os.path.join(HERE, f"tbd5-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
