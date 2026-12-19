#!/usr/bin/env python3
"""snd9 lab generator: tools/battle-lab/snd9-<case>-s<seed>.json (overrides.parties, 3 mons a side; challenge 4 battle 0 so the foe's AI mask is on; run with labCompare --scene both --ignore-ids '').
Solar Beam charge on the battle's turn 1 vs turn 3 (the T2 corpus's early release is -5 / -6 only in the first two windows). Player Venusaur lv 50 [Splash, Solar Beam]; case = <foe><turn>:
f = faster foe (Ninetales, moves first), s = slower foe (Snorlax); foe move: s = Splash, g = Growl, d = Double Team, w = Will-O-Wisp (burns Venusaur: tick every turn end), k = Splash + 2 damaging moves (Tackle, Ember: foeK 2), r / p / t / m = Rest / Protect / Thunder Wave / Mirror Coat x4, q = Protect + Confuse Ray (the corpus's Protect on turn 1, then a status move), c = Toxic + Rest + Protect + Thunder Wave (the corpus's AI-heavy status moves, foeK 0).
turn 1 / 2 / 3: how many Splash turns come first (0 / 1 / 2); the charge is on that turn and the release follows without a menu."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH, RIGHT, TACKLE  # noqa: E402
from snd3_gen import IDLE, PRESS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
VENUSAUR, NINETALES, SNORLAX, SOLAR_BEAM, GROWL, DOUBLE_TEAM, WOW, EMBER = 3, 38, 143, 76, 45, 104, 261, 52
PROTECT = 182
FOE = {"s": [SPLASH], "g": [GROWL], "d": [DOUBLE_TEAM], "w": [WOW], "k": [SPLASH, TACKLE, EMBER], "r": [156], "p": [PROTECT], "t": [86], "m": [243], "c": [92, 156, 182, 86], "q": [PROTECT, 109], "u": [109], "o": [46], "h": [106], "b": [182, 182], "v": [92], "x": [PROTECT, SPLASH], "y": [SPLASH, 109]}


def build(case, scene, seed):
    foe_kind, turn = case[0], int(case[1])
    slow = case[2:] == "s"
    splash = PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100)
    charge = PRESS(2) + IDLE(18) + (RIGHT if turn > 1 else []) + PRESS(2) + IDLE(1500)
    segs = splash * (turn - 1) + charge
    moves = [SOLAR_BEAM, SPLASH] if turn == 1 else [SPLASH, SOLAR_BEAM]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 4, "battleNum": 0, "trainerId": 157,
        "playerSetIds": [536, 516, 560], "opponentSetIds": [476, 492, 478], "seed": seed,
        "overrides": {"parties": {"player": [mon(VENUSAUR, moves, 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(SNORLAX if slow else NINETALES, FOE[foe_kind], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    seed = int(sys.argv[1])
    for case in sys.argv[2:]:
        with open(os.path.join(HERE, f"snd9-{case}-s{seed}.json"), "w") as f:
            json.dump(build(case, "on", seed), f, separators=(",", ":"))
