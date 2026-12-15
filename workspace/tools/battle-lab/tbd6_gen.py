#!/usr/bin/env python3
"""tbd6 lab generator: tools/battle-lab/tbd6-<name>-s<seed>-{on,off}.json (overrides.parties, 3 mons a side).
roar-psn: the foe Snorlax (TOXIC / ROAR) poisons the player's Intimidate Masquerain on turn 1, the player swaps it out on turn 2,
then the foe's Roar can drag it back in on turn 3 (a Roar drag-in shows no Intimidate in the ROM).
faint-psn (the fcs7 t13309 battle 2 shape): the foe's Tackle KOs the level-2 swapped-in mon on turn 2 and the poisoned Masquerain is the forced replacement: Intimidate, then its own poison tick.
Seed 28 is the one where the ROM foe AI picks Toxic on turn 1 and Tackle on turn 2; the engine matches with --engine-seed 5 (labCompare). Masquerain is internal species 312."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0, slot=0):
    ms = (list(moves) + [moves[-1]] * 4)[:4]
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": ms, "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


MASQUERAIN, RATTATA, SNORLAX = 312, 19, 143
SPLASH, TOXIC, ROAR, TACKLE = 150, 92, 46, 33
FIGHT = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
SWAP = [{"frames": 2, "buttons": ["DOWN"]}, {"frames": 38, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 118, "buttons": []},
        {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 38, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 38, "buttons": []},
        {"frames": 2, "buttons": ["A"]}, {"frames": 1300, "buttons": []}]
REPLACE = [{"frames": 900, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 90, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 90, "buttons": []},
           {"frames": 2, "buttons": ["A"]}, {"frames": 90, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
LABS = {
    "faint-psn": ((MASQUERAIN, [SPLASH]), (SNORLAX, [TOXIC, TACKLE]), FIGHT + SWAP + REPLACE),
    "roar-psn": ((MASQUERAIN, [SPLASH]), (SNORLAX, [TOXIC, ROAR]), FIGHT + SWAP + FIGHT + FIGHT),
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
            with open(os.path.join(HERE, f"tbd6-{name}-s{seed}-{scene}.json"), "w") as f:
                json.dump(build(name, scene, seed), f, separators=(",", ":"))
