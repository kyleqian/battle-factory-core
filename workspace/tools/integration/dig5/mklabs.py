#!/usr/bin/env python3
"""dig5 labs (tools/battle-lab/dig5-*-{on,off}.json), from wtl1-rain-player-on.json like mix3/mklabs.py.
The foe's Dig charge (turn 1) is released while the player casts Rain Dance (turn 1) and then charges its own two-turn move (turn 2): the foe's locked release and the rain tick end the turn, and the player's locked
release (turn 3, no menu) is resolved with the foe's Dig charge behind the same pass -- the T2C s255 d20 / s397 d19 shape (a tail print between a charge turn and the locked release).
dig5-rain-dig: Rattata L100 [Rain Dance, Dig] vs Wartortle L50 Dig x4; dig5-rain-dive: the player's second move is Dive (291); dig5-rain-digslow: the player is the slower Dig user (Slowpoke L100).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


def turn(slot, wait):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + {0: [], 1: ["RIGHT"], 2: ["DOWN"], 3: ["DOWN", "RIGHT"]}[slot]:
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


RAT, WARTORTLE, SLOWPOKE = 19, 8, 79
RAIN_DANCE, DIG, DIVE = 240, 91, 291
# name: (player species, level, player moves, foe species, level, foe moves)
S = {
    "dig5-rain-dig": (RAT, 100, [RAIN_DANCE, DIG], WARTORTLE, 50, [DIG]),
    "dig5-rain-dive": (RAT, 100, [RAIN_DANCE, DIVE], WARTORTLE, 50, [DIG]),
    "dig5-rain-digslow": (SLOWPOKE, 100, [RAIN_DANCE, DIG], WARTORTLE, 50, [DIG]),
}
for name in sys.argv[1:] or list(S):
    ps, pl, pm, fs, fl, fm = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pl, pm)] * 3, "opponent": [mon(fs, fl, fm)] * 3}
        lab["trace"]["segments"] = [s for slot in (0, 1, 1) for s in turn(slot, 1700)]
        json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
        print(f"{name}-{scene}")
