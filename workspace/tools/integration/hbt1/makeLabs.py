#!/usr/bin/env python3
"""hbt1: ROM labs for the action after a Heal Bell (tools/battle-lab/hbt1-*-{on,off}.json), same base / party shape as tools/integration/dig1/makeLabs.py.
The fast side (252 Speed EVs, Snorlax) uses Heal Bell, the slow side acts second. 3 turns, trace A wait A per turn.
  tackle-{player,foe}: the slow side (named) plays Tackle every turn (a damaging ordinary move after Heal Bell).
  asleep-foe: the slow side (the foe) plays Rest: turn 1 the fast side Tackles (slot 0) so Rest heals + sleeps, turns 2 / 3 the player presses RIGHT for Heal Bell (slot 1) and the slow side is "fast asleep".
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, fast=False):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


TACKLE, HEAL_BELL, REST = 33, 215, 156
SNORLAX = 143
S = {f"tackle-{side}": ("tackle", side) for side in ("player", "foe")}
S["asleep-foe"] = ("asleep", "foe")  # the fast side must be the player (the foe AI would choose its own move among two)


def press(*buttons):
    return {"frames": 2, "buttons": list(buttons)}


def wait(frames):
    return {"frames": frames, "buttons": []}


for name in sys.argv[1:] or list(S):
    kind, side = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        if kind == "tackle":
            slow, fast = mon(SNORLAX, 50, [TACKLE]), mon(SNORLAX, 50, [HEAL_BELL], fast=True)
        else:
            slow, fast = mon(SNORLAX, 50, [REST]), mon(SNORLAX, 50, [TACKLE, HEAL_BELL], fast=True)
        lab["overrides"]["parties"] = {"player": [slow] * 3, "opponent": [fast] * 3} if side == "player" else {"player": [fast] * 3, "opponent": [slow] * 3}
        seg = []
        for turn in range(3):
            slot1 = kind == "asleep" and turn > 0
            seg += [press("A"), wait(18)] + ([press("RIGHT"), wait(10)] if slot1 else []) + [press("A"), wait(1100)]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"hbt1-{name}-{scene}.json", "w"))
    print("hbt1-" + name)
