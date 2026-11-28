#!/usr/bin/env python3
"""dig1: ROM labs for the Dig strike / charge turn as the SECOND action of a turn (t2k16 ranked item 4; tools/battle-lab/dig1-*-{on,off}.json).
From wtl1-rain-player-on.json like t2k16/makeLabs.py. The Dig user is the slow side, the other side (252 Speed EVs) acts first with MOVE; slots [0,0,0] (charge turn, strike turn, third turn).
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


DIG, HARDEN, TACKLE, HEAL_BELL, FAKE_OUT, SHADOW_PUNCH, SWORDS_DANCE = 91, 106, 33, 215, 252, 325, 14
SNORLAX, VAPOREON = 143, 134
# name: (dig side, other move, other species, other level)
S = {}
for side in ("player", "foe"):
    for k, mv in (("harden", HARDEN), ("bell", HEAL_BELL), ("tackle", TACKLE), ("shadowpunch", SHADOW_PUNCH)):
        S[f"{side}-{k}"] = (side, mv)
# name: (side, other move, digger move, turns): the digger side plays DIG-MOVE (Harden = the plain-move control)
S["player-fakeout"] = ("player", FAKE_OUT, DIG, 4)
S["foe-fakeout"] = ("foe", FAKE_OUT, DIG, 4)
S["player-bellctl"] = ("player", HEAL_BELL, HARDEN, 3)
S["foe-bellctl"] = ("foe", HEAL_BELL, HARDEN, 3)
# Shadow Punch (hit SE after it): the fast side hits, the slow side plays Harden
S["sp-player"] = ("foe", SHADOW_PUNCH, HARDEN, 3)
S["sp-foe"] = ("player", SHADOW_PUNCH, HARDEN, 3)
want = sys.argv[1:] or list(S)
for name in want:
    side, mv, *rest = S[name]
    dmv, turns = rest if rest else (DIG, 3)
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        sp = SHADOW_PUNCH in (mv, dmv)  # Ghost: Snorlax (Normal) is immune, Vaporeon is not
        digger, other = mon(VAPOREON if sp else SNORLAX, 50, [dmv]), mon(VAPOREON if sp else SNORLAX, 50, [mv], fast=True)
        lab["overrides"]["parties"] = {"player": [digger] * 3, "opponent": [other] * 3} if side == "player" else {"player": [other] * 3, "opponent": [digger] * 3}
        seg = []
        for _ in range(turns):
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"dig1-{name}-{scene}.json", "w"))
    print("dig1-" + name)
