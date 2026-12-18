#!/usr/bin/env python3
"""snd6 lab generator: tools/battle-lab/snd6-<case>-s<seed>.json (overrides.parties, 3 mons a side; run with labCompare --scene both).
Refresh (287): a status inflicter (Will-O-Wisp burn / Toxic poison; no random paralysis roll; Snorlax's Immunity blocks Toxic, so it only takes burns) and a Refresh user on the other side. Case = (player mon, player move, foe mon, foe move):
rp* = the player refreshes (foe faster: Refresh works in turn 1; foe slower: it fails in turn 1 and works in turn 2), ro* = the foe refreshes.
Controls (a cure / heal body that does not follow the Refresh `status` command): hbp / hbo = Heal Bell, arp = Aromatherapy, rsp / rso = Rest (trysetrest `status` command before its body, left unchanged)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH  # noqa: E402
from snd3_gen import IDLE, PRESS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
CHANSEY, SNORLAX, NINETALES, MACHAMP, VILEPLUME = 113, 143, 38, 68, 45
REFRESH, WOW, TOXIC, HEAL_BELL, AROMATHERAPY, REST = 287, 261, 92, 215, 312, 156
CASES = {  # name: (player mon, player move, foe mon, foe move)
    "rpa": (CHANSEY, REFRESH, NINETALES, WOW), "rpb": (NINETALES, REFRESH, MACHAMP, TOXIC), "rpc": (CHANSEY, REFRESH, SNORLAX, WOW), "rpd": (MACHAMP, REFRESH, NINETALES, TOXIC),
    "roa": (NINETALES, WOW, CHANSEY, REFRESH), "rob": (MACHAMP, TOXIC, NINETALES, REFRESH), "roc": (SNORLAX, WOW, CHANSEY, REFRESH), "rod": (NINETALES, TOXIC, MACHAMP, REFRESH),
    "hbp": (CHANSEY, HEAL_BELL, NINETALES, WOW), "hbo": (NINETALES, WOW, CHANSEY, HEAL_BELL), "arp": (CHANSEY, AROMATHERAPY, NINETALES, WOW),
    "rsp": (SNORLAX, REST, NINETALES, WOW), "rso": (NINETALES, WOW, SNORLAX, REST),
}


def build(case, scene, seed):
    pm, pmove, fm, fmove = CASES[case]
    segs = PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1000) + PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(pm, [pmove], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(fm, [fmove], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    seed = int(sys.argv[1])
    for case in sys.argv[2:]:
        with open(os.path.join(HERE, f"snd6-{case}-s{seed}.json"), "w") as f:
            json.dump(build(case, "on", seed), f, separators=(",", ":"))
