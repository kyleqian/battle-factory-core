#!/usr/bin/env python3
"""snd11 lab generator: tools/battle-lab/snd11-<case>-s<seed>.json (overrides.parties, 3 mons a side; challenge 2 battle 2; run with labCompare --scene both --ignore-ids '').
The sleep status animation (Status_Sleep, SE_M_SNORE) after the foe's Sing (SE_M_SING). The foe lead holds Sing x4; the player lead holds Splash x4 and presses Splash for up to 3 turns.
case = <foe><player>: foe w = Wigglytuff (40), j = Jigglypuff (39), l = Lapras (131, no Cute Charm), c = Clefable (36); player m = Muk (89, faster), c = Charizard (6, faster), q = Masquerain (284, faster),
s = Snorlax (143, slower), b = Wobbuffet (202, slower), k = Shuckle (213, slower, abilitySlot 0 Sturdy), p = Muk with the speed IV 0.
Cute Charm check: the player may hold Cute Charm only on a species that has it; the foe's slot 0 is its natural ability (Wigglytuff / Jigglypuff / Clefable Cute Charm 56, Lapras Water Absorb 11)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH  # noqa: E402
from snd3_gen import IDLE, PRESS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SING = 47
FOE = {"w": 40, "j": 39, "l": 131, "c": 36}
PLAYER = {"m": (89, False), "c": (6, False), "q": (284, False), "s": (143, True), "b": (202, True), "k": (213, True), "p": (89, True)}


def build(case, scene, seed, turns=3):
    foe, pl = case[0], case[1]
    species, slow = PLAYER[pl]
    segs = []
    for _ in range(turns):
        segs += PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(species, [SPLASH], 50, 0, 0, slow), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(FOE[foe], [SING], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    seed = int(sys.argv[1])
    for case in sys.argv[2:]:
        with open(os.path.join(HERE, f"snd11-{case}-s{seed}.json"), "w") as f:
            json.dump(build(case, "on", seed), f, separators=(",", ":"))
