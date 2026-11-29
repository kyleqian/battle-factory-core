#!/usr/bin/env python3
"""lsd3: ROM lab for the end-turn Leech Seed drain right after the side-status wore-off message (T2X s4827 d12 / d23: gen:180 +5; ROM SideStatusWoreOff+0x3 -> LeechSeedTurnDrain+0x7 = 96 rows). Player Rattata [Light Screen, Harden] (252 Speed EVs), foe Rattata [Leech Seed]; Light Screen on turn 1 wears off at the end of turn 5, where the seeded player drains after the message.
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


LEECH_SEED, LIGHT_SCREEN, HARDEN = 73, 113, 106
# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    "wore": (19, 50, [LIGHT_SCREEN, HARDEN], 0, 19, 50, [LEECH_SEED], 0, [0, 1, 1, 1, 1]),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui, True)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"lsd3-{name}-{scene}.json", "w"))
    print("lsd3-" + name)
