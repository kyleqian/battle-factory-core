#!/usr/bin/env python3
"""sef1 lab generator: tools/battle-lab/sef1-<case>-s<seed>.json (overrides.parties, 3 mons a side; challenge 4 battle 0; run with labCompare --scene on --ignore-ids '').
fcs12's t26222 st69: a super-effective hit is followed by the Focus Band animation (General_FocusBand plays SE_M_DRAGON_RAGE); the ROM's IsBattleSEPlaying gate stops SE_SUPER_EFFECTIVE (14) with m4aMPlayStop right before it.
Player Machamp lv 50 [Splash, Cross Chop] (faster than the foe); foe = Rattata lv 5 holding a Focus Band (item 196), so the super-effective Cross Chop is a KO the Focus Band can survive (10% roll).
case = <k><kind>: k = the turn Cross Chop is used (k - 1 Splash turns first: each one moves the RNG, so the Focus Band roll differs); kind '' = Cross Chop vs Rattata (Fighting vs Normal, super effective),
'n' = Tackle vs Rattata (neutral: SE_EFFECTIVE 13, the control: same gate, SE 13 is 73 rows), 'h' = Cross Chop vs a Rattata that carries no item (no Focus Band, the control for the stop event),
'l' = the foe is a lv 2 Rattata (about 12 hp): the HP bar drains in 11 rows instead of ~20, so the Focus Band animation's IsBattleSEPlaying poll starts early enough for the 29-poll cap (the ROM's stop)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH, RIGHT, TACKLE  # noqa: E402
from snd3_gen import IDLE, PRESS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MACHAMP, CROSS_CHOP, FOCUS_BAND, FALSE_SWIPE = 68, 238, 196, 206


def build_p(case, scene, seed):
    """case 'p<n>': the foe attacks (Machamp lv 50, Cross Chop + n - 1 Splash) the player's lv 5 Rattata holding the Focus Band (the corpus's side: the target is the player's mon); the player presses Splash."""
    n = int(case[1:])
    foe_moves = [CROSS_CHOP] + [SPLASH] * (n - 1)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 4, "battleNum": 0, "trainerId": 157,
        "playerSetIds": [536, 516, 560], "opponentSetIds": [476, 492, 478], "seed": seed,
        "overrides": {"parties": {"player": [mon(RATTATA, [SPLASH], 5, FOCUS_BAND), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(MACHAMP, foe_moves, 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1500)},
    }


def build_f(case, scene, seed):
    """case 'f': turn 1 False Swipe leaves the foe lv 5 Rattata (Focus Band) at 1 hp, turn 2 Cross Chop (super effective): the HP bar has nothing to drain, so the
    Focus Band animation's IsBattleSEPlaying poll starts about 44 rows after SE_SUPER_EFFECTIVE (the corpus's t26222 st69 shape, the target already low)."""
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 4, "battleNum": 0, "trainerId": 157,
        "playerSetIds": [536, 516, 560], "opponentSetIds": [476, 492, 478], "seed": seed,
        "overrides": {"parties": {"player": [mon(MACHAMP, [FALSE_SWIPE, CROSS_CHOP], 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(RATTATA, [SPLASH], 5, FOCUS_BAND), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100) + PRESS(2) + IDLE(18) + RIGHT + PRESS(2) + IDLE(1500)},
    }


def build(case, scene, seed):
    if case[0] == "p":
        return build_p(case, scene, seed)
    if case == "f":
        return build_f(case, scene, seed)
    k = int(case[0])
    kind = case[1:]
    splash = PRESS(2) + IDLE(18) + PRESS(2) + IDLE(1100)
    attack = PRESS(2) + IDLE(18) + (RIGHT if k > 1 else []) + PRESS(2) + IDLE(1500)
    segs = splash * (k - 1) + attack
    move = TACKLE if kind == "n" else CROSS_CHOP
    moves = [move, SPLASH] if k == 1 else [SPLASH, move]
    item = 0 if kind == "h" else FOCUS_BAND
    foe_level = 2 if kind == "l" else 5
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 4, "battleNum": 0, "trainerId": 157,
        "playerSetIds": [536, 516, 560], "opponentSetIds": [476, 492, 478], "seed": seed,
        "overrides": {"parties": {"player": [mon(MACHAMP, moves, 50), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)],
                                  "opponent": [mon(RATTATA, [SPLASH], foe_level, item), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    seed = int(sys.argv[1])
    for case in sys.argv[2:]:
        with open(os.path.join(HERE, f"sef1-{case}-s{seed}.json"), "w") as f:
            json.dump(build(case, "on", seed), f, separators=(",", ":"))
