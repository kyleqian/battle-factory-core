#!/usr/bin/env python3
"""tbd7b lab generator: tools/battle-lab/tbd7b-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
tox-*: the shape of T2D seed 9234 res12..res15 (a Clefable badly poisoned by Cradily's Toxic, the rooted Cradily's Ingrain heal right behind the tick, Leftovers after it)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH, INGRAIN, TACKLE, FIGHT_TACKLE, FIGHT_SPLASH  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
CLEFABLE, CRADILY, TOXIC, ABSORB, LEFTOVERS, QWILFISH, MACHAMP, MACH_PUNCH = 36, 389, 92, 71, 200, 211, 68, 183
LABS = {
    "tox": ((CLEFABLE, [SPLASH], 50), (CRADILY, [TOXIC, INGRAIN, ABSORB, ABSORB], 50, LEFTOVERS), FIGHT_SPLASH * 6),
    "tox-noitem": ((CLEFABLE, [SPLASH], 50), (CRADILY, [TOXIC, INGRAIN, ABSORB, ABSORB], 50), FIGHT_SPLASH * 6),
}
for _level in (20, 25, 30, 33, 36, 40, 50, 60):
    LABS[f"psn{_level}"] = ((MACHAMP, [MACH_PUNCH], _level), (QWILFISH, [INGRAIN], 50, 0, 0), FIGHT_TACKLE * 4)
    LABS[f"psn{_level}-lefty"] = ((MACHAMP, [MACH_PUNCH], _level), (QWILFISH, [INGRAIN], 50, LEFTOVERS, 0), FIGHT_TACKLE * 4)


def build(name, scene, seed):
    p, o, segs = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p), mon(RATTATA, [SPLASH], level=2), mon(RATTATA, [SPLASH], level=2)], "opponent": [mon(*o), mon(RATTATA, [SPLASH]), mon(RATTATA, [SPLASH])]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    name = sys.argv[1]
    seeds = [int(s) for s in sys.argv[2:]] or [1]
    for seed in seeds:
        for scene in ("on", "off"):
            with open(os.path.join(HERE, f"tbd7b-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
