#!/usr/bin/env python3
"""snd3 lab generator: tools/battle-lab/snd3-<case>-<drive>-s<seed>.json (overrides.parties, 3 mons a side; run it with labCompare --scene both).
The `\\p` accept edge of "<mon> fainted!" (src/text.c:865): the same faint with the A drive at many phases.
Cases: lh = the player's Zubat lv50 (115 hp) hit by a lv100 Seismic Toss (100) into the low-health beep, fainted by the second; ps / pv = the player's Salamence / Vileplume lv5 (an 18-glyph "X fainted!") KO'd by a foe Machamp; fz = foe lead Zubat lv5 KO'd by Machamp [Cross Chop]; fv = foe lead Vileplume lv5 (long name, long cry); pz = the player's Zubat lv5 KO'd by a foe Machamp;
sw = foe Zubat lv5 left at 1 hp by False Swipe, then fainted by Sandstorm's end-of-turn damage (turn 2 picks move 2).
Drives: o<k> = A pulses of 1 frame every 17 frames starting k frames after the last commit press; q<k> = A 1-frame pulses every 2 frames (k = 0 / 1 phase)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH, A, RIGHT  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
MACHAMP, ZUBAT, VILEPLUME, SALAMENCE = 68, 41, 45, 373
CROSS_CHOP, GROWL, FALSE_SWIPE, SANDSTORM, SEISMIC_TOSS = 238, 45, 206, 201, 69
IDLE = lambda n: [{"frames": n, "buttons": []}]
PRESS = lambda n=1: [{"frames": n, "buttons": ["A"]}]


def train(drive):
    if drive[0] == "o":
        return IDLE(int(drive[1:]) or 1) + (PRESS() + IDLE(16)) * 110
    return IDLE(int(drive[1:]) + 1) + (PRESS() + IDLE(1)) * 800


def build_case(case, drive):
    commit = PRESS(2) + IDLE(18) + PRESS(2)
    if case == "fz":
        return (MACHAMP, [CROSS_CHOP], 50), (ZUBAT, [GROWL], 5), commit + train(drive)
    if case == "fv":
        return (MACHAMP, [CROSS_CHOP], 50), (VILEPLUME, [GROWL], 5), commit + train(drive)
    if case == "pz":
        return (ZUBAT, [GROWL], 5), (MACHAMP, [CROSS_CHOP], 50), commit + train(drive)
    if case == "ps":
        return (SALAMENCE, [GROWL], 5), (MACHAMP, [CROSS_CHOP], 50), commit + train(drive)
    if case == "pv":
        return (VILEPLUME, [GROWL], 5), (MACHAMP, [CROSS_CHOP], 50), commit + train(drive)
    if case == "lh":
        turn2 = PRESS(2) + IDLE(18) + PRESS(2)
        return (ZUBAT, [GROWL], 50), (MACHAMP, [SEISMIC_TOSS], 100), commit + IDLE(1100) + turn2 + train(drive)
    if case == "sw":
        turn2 = PRESS(2) + IDLE(18) + RIGHT + PRESS(2)
        return (MACHAMP, [FALSE_SWIPE, SANDSTORM], 50), (ZUBAT, [GROWL], 5), commit + IDLE(1100) + turn2 + train(drive)
    raise SystemExit(f"unknown case {case}")


def build(case, drive, scene, seed):
    p, o, segs = build_case(case, drive)
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)], "opponent": [mon(*o), mon(RATTATA, [SPLASH], level=50), mon(RATTATA, [SPLASH], level=50)]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    case, seed = sys.argv[1], int(sys.argv[2])
    for drive in sys.argv[3:]:
        with open(os.path.join(HERE, f"snd3-{case}-{drive}-s{seed}.json"), "w") as f:
            json.dump(build(case, drive, "on", seed), f, separators=(",", ":"))
