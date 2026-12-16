#!/usr/bin/env python3
"""tbd8 lab generator: tools/battle-lab/tbd8-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
sd-*: the player's Yanma (Speed Boost; Sandstorm on turn 1, Splash after) vs a foe Pupitar (immune to the sandstorm): the Speed Boost tick behind a sandstorm tick, on a Dig charge turn (sd-dig) and a plain Splash turn (sd-splash); nosand-* the same without weather."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tbd7_gen import INGRAIN, LILEEP, mon, RATTATA, SPLASH, FIGHT_SPLASH, A, RIGHT, PULSES  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
YANMA, TYRANITAR, PUPITAR, SANDSLASH, DIG, SANDSTORM, SANDSTORM_MOVE = 193, 248, 247, 28, 91, 150, 201
SD_TRACE = A(18) + A(1100) + A(18) + RIGHT + A(1100) + A(18) + A(1100) + A(18) + A(1100)
LABS = {
    "sd-dig": ((YANMA, [SANDSTORM_MOVE, SPLASH], 50), (PUPITAR, [DIG], 50), SD_TRACE),
    "sd-splash": ((YANMA, [SANDSTORM_MOVE, SPLASH], 50), (PUPITAR, [SPLASH], 50), SD_TRACE),
    "nosand-dig": ((YANMA, [SPLASH], 50), (PUPITAR, [DIG], 50), FIGHT_SPLASH * 4),
    "nosand-splash": ((YANMA, [SPLASH], 50), (PUPITAR, [SPLASH], 50), FIGHT_SPLASH * 4),
}
for _level in (10, 20, 35, 60, 80):
    LABS[f"sd-splash-l{_level}"] = ((YANMA, [SANDSTORM_MOVE, SPLASH], _level), (PUPITAR, [SPLASH], 50), SD_TRACE)
LABS["sd-slow"] = ((YANMA, [SANDSTORM_MOVE, SPLASH], 25), (PUPITAR, [SPLASH], 50), SD_TRACE)
SD_TRACE_P = A(18) + A(1100) + A(18) + RIGHT + A(1100) + A(18) + A(1100) + A(18) + A(1100)
LABS["sd-foe"] = ((PUPITAR, [SANDSTORM_MOVE, SPLASH], 50), (YANMA, [SPLASH], 50), SD_TRACE_P)
LABS["sd-foeslow"] = ((PUPITAR, [SANDSTORM_MOVE, SPLASH], 50), (YANMA, [SPLASH], 25), SD_TRACE_P)
# tbd8 (b): pulse traces (the next turn starts the frame the menu is ready), so a turn's tail shows as the next turn's first print
LABS["pu-splash"] = ((YANMA, [SPLASH], 50), (PUPITAR, [SPLASH], 50), PULSES * 3)
LABS["pu-dig"] = ((YANMA, [SPLASH], 50), (PUPITAR, [DIG], 50), PULSES * 3)
PULSES1 = [{"frames": 1, "buttons": ["A"]}, {"frames": 1, "buttons": []}] * 550
PULSES3 = [{"frames": 1, "buttons": ["A"]}, {"frames": 2, "buttons": []}] * 370
LABS["pv-splash"] = ((YANMA, [SPLASH], 50), (PUPITAR, [SPLASH], 50), PULSES1 * 3)
LABS["pw-splash"] = ((YANMA, [SPLASH], 50), (PUPITAR, [SPLASH], 50), PULSES3 * 3)
LABS["pv-slow"] = ((YANMA, [SPLASH], 25), (PUPITAR, [SPLASH], 50), PULSES1 * 3)
LABS["pv-foe"] = ((PUPITAR, [SPLASH], 50), (YANMA, [SPLASH], 50), PULSES1 * 3)
LABS["pv-foeslow"] = ((PUPITAR, [SPLASH], 50), (YANMA, [SPLASH], 25), PULSES1 * 3)
LABS["pv-none"] = ((PUPITAR, [SPLASH], 50), (PUPITAR, [SPLASH], 50), PULSES1 * 3)
TACKLE = 33
LABS["pv-tackle"] = ((YANMA, [TACKLE], 50), (PUPITAR, [SPLASH], 50), PULSES1 * 3)
LABS["pv-tackleslow"] = ((YANMA, [TACKLE], 25), (PUPITAR, [TACKLE], 50), PULSES1 * 3)
LABS["pv-dig"] = ((YANMA, [SPLASH], 50), (PUPITAR, [DIG], 50), PULSES1 * 3)
ACID = 51
LABS["ig-acid"] = ((YANMA, [TACKLE], 50), (LILEEP, [INGRAIN, ACID], 50), PULSES1 * 3)
LABS["ig-acid2"] = ((YANMA, [TACKLE], 50), (LILEEP, [INGRAIN, ACID], 50), PULSES1 * 3)
for _level in (30, 50, 80, 100):
    LABS[f"ih-l{_level}"] = ((68, [TACKLE], 50), (LILEEP, [INGRAIN], _level), PULSES1 * 3)
LABS["pu-slow"] = ((YANMA, [SPLASH], 25), (PUPITAR, [SPLASH], 50), PULSES * 3)


def build(name, scene, seed):
    p, o, segs = LABS[name]
    return {
        "schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
        "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
        "overrides": {"parties": {"player": [mon(*p), mon(RATTATA, [SPLASH], level=2), mon(RATTATA, [SPLASH], level=2)], "opponent": [mon(*o), mon(RATTATA, [SPLASH]), mon(RATTATA, [SPLASH])]}},
        "trace": {"segments": segs},
    }


if __name__ == "__main__":
    name = sys.argv[1]
    seeds = [int(s) for s in sys.argv[2:]] or [1]
    for seed in seeds:
        for scene in ("on", "off"):
            with open(os.path.join(HERE, f"tbd8-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
