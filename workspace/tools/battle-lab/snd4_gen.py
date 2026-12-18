#!/usr/bin/env python3
"""snd4 lab generator: tools/battle-lab/snd4-<case>-<drive>-s<seed>.json (overrides.parties, 3 mons a side; run with labCompare --scene both).
The contact-ability proc (battle_util.c:2749 ABILITYEFFECT_MOVE_END, ABILITY_STATIC / POISON_POINT / FLAME_BODY / EFFECT_SPORE) behind the KO'd holder's own faint:
player Machamp lv 50 [Cross Chop x4] KOs a lv 5 holder [Growl x4]; the proc is the ROM's own roll (seed picks it), so run seeds and keep the ones where it fires (plus a control where it does not).
Cases: es Electabuzz (Static), nk Nidoking (Poison Point), qf Qwilfish (Poison Point), mg Magmar (Flame Body), pa Parasect (Effect Spore). Drives: snd3_gen's o<k> / q<k>."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH  # noqa: E402
from snd3_gen import PRESS, IDLE, train, MACHAMP, CROSS_CHOP, GROWL  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
HOLDER = {"es": 125, "nk": 34, "qf": 211, "mg": 126, "pa": 47}


def build(case, drive, scene, seed):
    commit = PRESS(2) + IDLE(18) + PRESS(2)
    segs = commit + train(drive)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(MACHAMP, [CROSS_CHOP], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(HOLDER[case], [GROWL], 5), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    case, drive = sys.argv[1], sys.argv[2]
    for seed in map(int, sys.argv[3:]):
        with open(os.path.join(HERE, f"snd4-{case}-{drive}-s{seed}.json"), "w") as f:
            json.dump(build(case, drive, "on", seed), f, separators=(",", ":"))
