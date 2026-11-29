#!/usr/bin/env python3
"""gdl1: ROM labs for the end-turn Leech Seed drain right after a Giga Drain's heal print (T2Z s5877 d4: gen:180 -4, ROM AbsorbTryFainting+0 -> LeechSeedTurnDrain+0x7 is 13 rows, the engine 9).
plgd: player Snorlax [Leech Seed, Giga Drain] (turn 1 seeds the foe, turns 2 .. 4 Giga Drain, the last mover), foe Snorlax [Giga Drain] with 252 Speed EVs (moves first, so the player is hurt before it heals); the seeded foe drains after the player's heal print.
fogd: mirror, foe Snorlax [Leech Seed, Giga Drain] (the ROM AI seeds on turn 1, then drains) vs player Snorlax [Giga Drain] with 252 Speed EVs (moves first); the seeded player drains after the foe's heal print.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, fast=False):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


LEECH_SEED, GIGA_DRAIN, HARDEN = 73, 202, 106
SNORLAX = 143
# name: (level, player moves, player fast, foe moves, foe fast, player slot per turn, frames per turn); the Lv5 labs keep the damage rolls few enough for --match-damage
S = {
    "plgd": (50, [LEECH_SEED, GIGA_DRAIN], False, [GIGA_DRAIN], True, [0, 1], [2000, 2000]),
    "fogd": (50, [GIGA_DRAIN], True, [LEECH_SEED, GIGA_DRAIN], False, [0, 0], [2000, 2000]),
    "plgd5": (5, [LEECH_SEED, GIGA_DRAIN], False, [GIGA_DRAIN], True, [0, 1, 1], [1800, 1800, 1800]),
    "fogd5": (5, [GIGA_DRAIN], True, [LEECH_SEED, GIGA_DRAIN], False, [0, 0, 0], [1800, 1800, 1800]),
}
want = sys.argv[1:] or list(S)
for name in want:
    lv, pm, pf, fm, ff, slots, waits = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(SNORLAX, lv, pm, 0, pf)] * 3, "opponent": [mon(SNORLAX, lv, fm, 0, ff)] * 3}
        seg = []
        for slot, wait in zip(slots, waits):
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"gdl1-{name}-{scene}.json", "w"))
    print("gdl1-" + name)
