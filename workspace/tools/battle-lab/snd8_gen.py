#!/usr/bin/env python3
"""snd8 lab generator: tools/battle-lab/snd8-<case>-<drive>-s<seed>.json (snd3's `sw` shape: overrides.parties, 3 mons a side; run with labCompare --scene both --ignore-ids '').
The replacement tray (SE_BALL_TRAY_ENTER) after a foe faint that is not the player's KO hit. Turn 1: Machamp's False Swipe leaves the lv5 foe lead at 1 hp; turn 2 (move 2) causes the faint:
cf = Confuse Ray (the confused foe's self-hit KOs it; seed-dependent 50 %), wo = Will-O-Wisp (the burn tick KOs it), po = Toxic on a Rattata (the poison tick KOs it), st = control: Seismic Toss is a KO hit (no False Swipe first).
pf / wf = a lv30 Pichu foe against a speed-IV-0 lv50 Snorlax: the foe is faster, so the faint comes from the first battler's end-turn tick and the player's battler is still in the turn order after it.
pl / wl = pf / wf with a lv25 Rattata / Zubat foe (no Static) using Tackle so the player's Leftovers Snorlax is hurt: the player's end-turn item heal runs between the foe's tick faint and its tray.
Drive: q0 = A 1-frame pulses every 2 frames (snd3_gen.py train)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import mon, RATTATA, SPLASH, RIGHT, TACKLE  # noqa: E402
from snd3_gen import MACHAMP, ZUBAT, FALSE_SWIPE, SEISMIC_TOSS, GROWL, IDLE, PRESS, train  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
CONFUSE_RAY, WILL_O_WISP, TOXIC = 109, 261, 92
PICHU, SNORLAX, LEFTOVERS = 172, 143, 200


def build_case(case, drive):
    commit = PRESS(2) + IDLE(18) + PRESS(2)
    turn2 = PRESS(2) + IDLE(18) + RIGHT + PRESS(2)
    second = {"cf": CONFUSE_RAY, "wo": WILL_O_WISP, "po": TOXIC}
    if case in second:
        foe = (RATTATA if case == "po" else ZUBAT, [GROWL], 5)
        return (MACHAMP, [FALSE_SWIPE, second[case]], 50), foe, commit + IDLE(1100) + turn2 + train(drive)
    if case in ("pl", "wl"):
        return (SNORLAX, [FALSE_SWIPE, TOXIC if case == "pl" else WILL_O_WISP], 50, LEFTOVERS, 0, True), (RATTATA if case == "pl" else ZUBAT, [TACKLE], 25), commit + IDLE(1100) + turn2 + train(drive)
    if case in ("pf", "wf"):
        return (SNORLAX, [FALSE_SWIPE, TOXIC if case == "pf" else WILL_O_WISP], 50, 0, 0, True), (PICHU, [GROWL], 30), commit + IDLE(1100) + turn2 + train(drive)
    if case == "st":
        return (MACHAMP, [SEISMIC_TOSS], 50), (ZUBAT, [GROWL], 5), commit + train(drive)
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
    case, drive = sys.argv[1], sys.argv[2]
    for seed in map(int, sys.argv[3:]):
        with open(os.path.join(HERE, f"snd8-{case}-{drive}-s{seed}.json"), "w") as f:
            json.dump(build(case, drive, "on", seed), f, separators=(",", ":"))
