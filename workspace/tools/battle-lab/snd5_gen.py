#!/usr/bin/env python3
"""snd5 lab generator: tools/battle-lab/snd5-<case>.json (overrides.parties, 3 mons a side; Scene ON; run with labCompare --scene on).
Lead A: Solar Beam's release turn after a foe-first move. Player Venusaur lv 50 [Solar Beam x4]; a faster foe lead (Ninetales) with a no-damage move so the hp bars never differ
(no NOSEED damage problem); turn 1 charges, turn 2 releases (the locked turn follows without a menu). Controls: the foe slower (the player moves first in both turns).
Cases: sw Will-O-Wisp, sp Protect, se Endure, st Thunder Wave, ss Splash (foe faster); cw / cs = control, foe slower (Will-O-Wisp / Splash); kw = Skull Bash (the other charge move, foe faster, Will-O-Wisp)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH  # noqa: E402
from snd3_gen import IDLE, PRESS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
VENUSAUR, NINETALES, SNORLAX, SOLAR_BEAM, SKULL_BASH, DIG, RAZOR_WIND = 3, 38, 143, 76, 130, 91, 13
WOW, PROTECT, ENDURE, TWAVE = 261, 182, 203, 86
CASES = {  # name: (player move, foe move, foe slower than the player)
    "sw": (SOLAR_BEAM, WOW, False), "sp": (SOLAR_BEAM, PROTECT, False), "se": (SOLAR_BEAM, ENDURE, False), "st": (SOLAR_BEAM, TWAVE, False),
    "ss": (SOLAR_BEAM, SPLASH, False), "sg": (SOLAR_BEAM, 45, False), "sh": (SOLAR_BEAM, 106, False), "sl": (SOLAR_BEAM, 43, False), "sm": (SOLAR_BEAM, 104, False), "cw": (SOLAR_BEAM, WOW, True), "cs": (SOLAR_BEAM, SPLASH, True), "kw": (SKULL_BASH, WOW, False), "dg": (DIG, 45, False), "dh": (DIG, 106, False), "dd": (DIG, 104, False), "rh": (RAZOR_WIND, 106, False), "ds": (DIG, SPLASH, False), "rg": (RAZOR_WIND, 45, False), "rs": (RAZOR_WIND, SPLASH, False),
}


def build(case, scene, seed):
    pm, fm, slow = CASES[case]
    segs = PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1000) + PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(VENUSAUR, [pm], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(SNORLAX if slow else NINETALES, [fm], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    seed = int(sys.argv[1])
    for case in sys.argv[2:]:
        with open(os.path.join(HERE, f"snd5-{case}-s{seed}.json"), "w") as f:
            json.dump(build(case, "on", seed), f, separators=(",", ":"))
