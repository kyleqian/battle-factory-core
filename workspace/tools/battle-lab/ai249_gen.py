#!/usr/bin/env python3
"""ai249 lab generator: tools/battle-lab/ai249-mc-s<seed>-off.json (overrides.parties, 3 legal mons a side, challengeNum 7 = CheckBadMove + TryToFaint + CheckViability).
Player Lileep [Splash] vs a foe Machamp [Magic Coat, Splash x3], both full HP, so only AI_CV_MagicCoat moves the foe's Magic Coat score: first turns (isFirstTurn 2, 1) take the
<150 roll (101 / 100), later turns (isFirstTurn 0) the <30 roll (100 / 99) -- docs/ai249-magic-coat-first-turn.md. The pulse trace runs the battle on for several turns."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import LILEEP, mon, RATTATA, SPLASH  # noqa: E402
from tbd8_gen import PULSES1  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MACHAMP, MAGIC_COAT = 68, 277


def build(seed):
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-off", "level": 50, "challengeNum": 7, "battleNum": 1, "trainerId": 222,
        "playerSetIds": [659, 675, 402], "opponentSetIds": [460, 648, 540], "seed": seed,
        "overrides": {"parties": {"player": [mon(LILEEP, [SPLASH], 50), mon(RATTATA, [SPLASH], level=2), mon(RATTATA, [SPLASH], level=2)],
                                  "opponent": [mon(MACHAMP, [MAGIC_COAT, SPLASH], 50), mon(RATTATA, [SPLASH]), mon(RATTATA, [SPLASH])]}},
        "trace": {"segments": PULSES1 * 3},
    }


if __name__ == "__main__":
    for seed in [int(s) for s in sys.argv[1:]] or [1]:
        with open(os.path.join(HERE, f"ai249-mc-s{seed}-off.json"), "w") as f:
            json.dump(build(seed), f, separators=(",", ":"))
