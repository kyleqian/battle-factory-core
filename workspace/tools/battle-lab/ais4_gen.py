#!/usr/bin/env python3
"""ais4 lab generator: tools/battle-lab/ais4-<name>-s<seed>-off.json (overrides.parties, 3 legal mons a side, no duplicate moves).
Player Lileep [Splash] vs a foe lead with Sleep Talk + damaging moves, foe awake; challengeNum picks the ROM's AI mask (GetAiScriptsInBattleFactory: 2 / 3 = CheckBadMove, >= 4 = all three).
m<c> = Machamp [Acid, Sleep Talk, Growl, Tackle]; x<c> = Exploud [Hyper Voice, Shadow Ball, Sleep Talk, Rest] (a real Factory set: battle_frontier_mons.h:2784); c = challengeNum (2 = mask CheckBadMove, 7 = all three)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import LILEEP, mon, RATTATA, SPLASH  # noqa: E402
from tbd8_gen import PULSES1  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MACHAMP, EXPLOUD = 68, 295
ACID, SLEEP_TALK, GROWL, TACKLE, HYPER_VOICE, SHADOW_BALL, REST = 51, 214, 45, 33, 304, 247, 156
FOES = {"m": (MACHAMP, [ACID, SLEEP_TALK, GROWL, TACKLE]), "x": (EXPLOUD, [HYPER_VOICE, SHADOW_BALL, SLEEP_TALK, REST])}


def build(name, seed):
    species, moves = FOES[name[0]]  # challenge >= 4 stages the aif1 ids (player sets 659 / 675 / 402, opponent sets 460 / 648 / 540, trainer 222, battle 1: a rank-0 rental draw rejects the low-challenge ids)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-off", "level": 50, "challengeNum": int(name[1:]), "battleNum": 2 if int(name[1:]) < 4 else 1, "trainerId": 110 if int(name[1:]) < 4 else 222,
        "playerSetIds": [274, 354, 338] if int(name[1:]) < 4 else [659, 675, 402], "opponentSetIds": [349, 339, 327] if int(name[1:]) < 4 else [460, 648, 540], "seed": seed,
        "overrides": {"parties": {"player": [mon(LILEEP, [SPLASH], 50), mon(RATTATA, [SPLASH], level=2), mon(RATTATA, [SPLASH], level=2)],
                                  "opponent": [mon(species, moves, 50), mon(RATTATA, [SPLASH]), mon(RATTATA, [SPLASH])]}},
        "trace": {"segments": PULSES1 * 3},
    }


if __name__ == "__main__":
    for name in sys.argv[1].split(","):
        for seed in [int(s) for s in sys.argv[2:]] or [1]:
            with open(os.path.join(HERE, f"ais4-{name}-s{seed}-off.json"), "w") as f:
                json.dump(build(name, seed), f, separators=(",", ":"))
