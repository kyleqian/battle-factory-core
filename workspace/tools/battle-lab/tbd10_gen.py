#!/usr/bin/env python3
"""tbd10 lab generator: tools/battle-lab/tbd10-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
Lead: the foe's first print of turn 2 is later in the ROM than in the engine by an amount that depends on the foe's moveset (the AI's CPU time in the turn-start window).
Player Lileep [Splash] against Machamp (faster, the foe moves first) with k damaging slots and the rest Sleep Talk (the AI discourages it: -10 while the foe is awake), so the AI's pick is fixed.
a<k> = Acid x k, t<k> = Tackle x k (k < 4 pads with Sleep Talk), growl / dr / st = no damaging-power slot (power < 2 skips AI_CalcDmg)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import LILEEP, mon, RATTATA, SPLASH  # noqa: E402
from tbd8_gen import PULSES1  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MACHAMP, ACID, TACKLE, SLEEP_TALK, GROWL, DRAGON_RAGE, SEISMIC_TOSS, ANCIENT_POWER = 68, 51, 33, 214, 45, 82, 69, 246


def slots(move, k):
    return [move] * k + [SLEEP_TALK] * (4 - k)


LABS = {f"{p}{k}": ((LILEEP, [SPLASH], 50), (MACHAMP, slots(m, k), 50), PULSES1 * 3) for p, m in (("a", ACID), ("t", TACKLE), ("ap", ANCIENT_POWER)) for k in (1, 2, 3, 4)}
LABS.update({
    "growl": ((LILEEP, [SPLASH], 50), (MACHAMP, [GROWL], 50), PULSES1 * 3),
    "dr": ((LILEEP, [SPLASH], 50), (MACHAMP, [DRAGON_RAGE], 50), PULSES1 * 3),
    "st": ((LILEEP, [SPLASH], 50), (MACHAMP, [SEISMIC_TOSS], 50), PULSES1 * 3),
})


def build(name, scene, seed):
    p, o, segs = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p), mon(RATTATA, [SPLASH], level=2), mon(RATTATA, [SPLASH], level=2)], "opponent": [mon(*o), mon(RATTATA, [SPLASH]), mon(RATTATA, [SPLASH])]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    names = [n for n in sys.argv[1].split(",")] if sys.argv[1] != "all" else list(LABS)
    seeds = [int(s) for s in sys.argv[2:]] or [1]
    for name in names:
        for seed in seeds:
            for scene in ("on", "off"):
                with open(os.path.join(HERE, f"tbd10-{name}-s{seed}-{scene}.json"), "w") as f:
                    json.dump(build(name, scene, seed), f, separators=(",", ":"))
