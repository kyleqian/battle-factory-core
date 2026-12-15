#!/usr/bin/env python3
"""tbd7 lab generator: tools/battle-lab/tbd7-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
faint-ingrain (fcs8 lead (a), "X fainted! | Go for it, Y! | Foe Z absorbed nutrients with its roots!"): the foe Lileep plants roots on turn 1 (it is the only move, so turn 2's Ingrain fails),
the player's slower Geodude Self-Destructs / Explodes on turn 2 (the foe is damaged, so its Ingrain heal prints), the forced replacement is the level-2 Rattata, then the foe's heal."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0, slot=0, slow=False):
    ms = (list(moves) + [moves[-1]] * 4)[:4]
    return {"species": species, "level": level, "nature": 0, "ivs": dict(IV, speed=0) if slow else IV, "evs": EV, "moves": ms, "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


GEODUDE, RATTATA, LILEEP = 74, 19, 388
SPLASH, INGRAIN, EXPLOSION, TACKLE, ANCIENT_POWER = 150, 275, 153, 33, 246
A = lambda wait: [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
RIGHT = [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 18, "buttons": []}]
REPLACE = [{"frames": 900, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 90, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 90, "buttons": []},
           {"frames": 2, "buttons": ["A"]}, {"frames": 90, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
FIGHT_SPLASH = A(18) + A(1100)
FIGHT_TACKLE = A(18) + A(1100)
PULSES = [{"frames": 2, "buttons": ["A"]}, {"frames": 2, "buttons": []}] * 275
FIGHT_EXPL = A(18) + RIGHT + A(1)
LABS = {
    "faint-ingrain-atk": ((100, [TACKLE], 12), (LILEEP, [INGRAIN, TACKLE], 40, 0, 0, True), FIGHT_TACKLE + FIGHT_TACKLE + FIGHT_TACKLE + REPLACE),
    "psn-ingrain": ((68, [183], 20), (211, [INGRAIN], 50, 0, 0), FIGHT_TACKLE * 4),
    "eqmiss-lefty-p": ((68, [89], 40), (211, [291], 60, 200, 1), PULSES * 3),
    "faint-ingrain": ((GEODUDE, [SPLASH, EXPLOSION], 20), (LILEEP, [INGRAIN], 60), FIGHT_SPLASH + FIGHT_EXPL + REPLACE),
}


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
            with open(os.path.join(HERE, f"tbd7-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
