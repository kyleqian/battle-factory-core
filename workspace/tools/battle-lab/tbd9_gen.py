#!/usr/bin/env python3
"""tbd9 lab generator: tools/battle-lab/tbd9-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
Lead (a): the player's Yanma (Speed Boost) behind weather ticks that hit BOTH battlers (hl-both / sd-both, foe Wailmer / Sandslash) vs one tick (hl-one: foe Sealeo is Ice, immune to hail; sd-one: foe Pupitar).
Lead (b): Ingrain heal after a damaging foe move (ig-*), the foe Lileep [Ingrain, <move>]."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import INGRAIN, LILEEP, mon, RATTATA, SPLASH, A, RIGHT, PULSES  # noqa: E402
from tbd8_gen import YANMA, PUPITAR, SANDSLASH, SANDSTORM_MOVE, SD_TRACE, PULSES1, TACKLE  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
HAIL, WAILMER, SEALEO = 258, 313, 342
SONIC_BOOM, DRAGON_RAGE, MACHAMP = 49, 82, 68
LABS = {
    "hl-both": ((YANMA, [HAIL, SPLASH], 50), (WAILMER, [SPLASH], 50), SD_TRACE),
    "hl-one": ((YANMA, [HAIL, SPLASH], 50), (SEALEO, [SPLASH], 50), SD_TRACE),
    "sd-both": ((YANMA, [SANDSTORM_MOVE, SPLASH], 50), (WAILMER, [SPLASH], 50), SD_TRACE),
    "sd-one": ((YANMA, [SANDSTORM_MOVE, SPLASH], 50), (PUPITAR, [SPLASH], 50), SD_TRACE),
    "hl-foe": ((WAILMER, [HAIL, SPLASH], 50), (YANMA, [SPLASH], 50), SD_TRACE),
    "hl-foeone": ((SEALEO, [HAIL, SPLASH], 50), (YANMA, [SPLASH], 50), SD_TRACE),
    # lead (b): fixed-damage moves (Sonic Boom 20, Dragon Rage 40) so the foe's pick is the only random, no damage roll
    "ig-sb": ((MACHAMP, [SONIC_BOOM], 50), (LILEEP, [INGRAIN, INGRAIN, INGRAIN, SONIC_BOOM], 50), PULSES1 * 3),
    "ig-dr": ((MACHAMP, [SONIC_BOOM], 50), (LILEEP, [INGRAIN, INGRAIN, INGRAIN, DRAGON_RAGE], 50), PULSES1 * 3),
    # real-damage foe moves: Acid (51, 10% Def drop), Ancient Power (246, 10% all-stat raise)
    "ig-acid": ((MACHAMP, [SONIC_BOOM], 50), (LILEEP, [INGRAIN, INGRAIN, INGRAIN, 51], 50), PULSES1 * 3),
    "ig-ap": ((MACHAMP, [SONIC_BOOM], 50), (LILEEP, [INGRAIN, INGRAIN, INGRAIN, 246], 50), PULSES1 * 3),
    # single-move foe (no AI roll): the player's Lileep [Ingrain] is the holder
    "i2-dr": ((LILEEP, [INGRAIN], 50), (MACHAMP, [DRAGON_RAGE], 50), PULSES1 * 3),
    "i2-sb": ((LILEEP, [INGRAIN], 50), (MACHAMP, [SONIC_BOOM], 50), PULSES1 * 3),
    "i2-st": ((LILEEP, [INGRAIN], 50), (MACHAMP, [69], 50), PULSES1 * 3),
    # no Ingrain, no heal: the foe move's print-to-print gap across turns
    "i3-st": ((LILEEP, [SPLASH], 50), (MACHAMP, [69], 50), PULSES1 * 3),
    "i3-acid": ((LILEEP, [SPLASH], 50), (MACHAMP, [51], 50), PULSES1 * 3),
    "i3-ap": ((LILEEP, [SPLASH], 50), (MACHAMP, [246], 50), PULSES1 * 3),
    "i2-acid": ((LILEEP, [INGRAIN], 50), (MACHAMP, [51], 50), PULSES1 * 3),
    "i2-ap": ((LILEEP, [INGRAIN], 50), (MACHAMP, [246], 50), PULSES1 * 3),
}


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
            with open(os.path.join(HERE, f"tbd9-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
