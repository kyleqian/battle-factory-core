#!/usr/bin/env python3
"""t2k15: ROM labs for the Leech Seed drain after the victim's own end-turn Leftovers heal (T2Z s1571 d8 .. d22 / s6395, T2 s648 d7: gen:180 +1 after the gen:102 item chain)
(tools/battle-lab/t2k15-*-{on,off}.json). From wtl1-rain-player-on.json like lfh1/makeLabs.py; the player's mon has 252 Speed EVs (same-species tie order differs between ROM and engine). Per scenario: player (species, level, moves, item), foe (same), slot per turn (0 / 1 = move cursor).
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


LEFTOVERS, LEECH_SEED, HARDEN, TACKLE = 200, 73, 106, 33
# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    # the foe seeds the player's Rattata (Leftovers): turn 1 plants the seed, turns 2 / 3 end with the Leftovers heal then the drain (the foe's repeat Leech Seed fails)
    "seedself": (19, 50, [HARDEN], LEFTOVERS, 19, 50, [LEECH_SEED], 0, [0, 0, 0]),
    # the player seeds the foe's Rattata (Leftovers)
    "seedfoe": (19, 50, [LEECH_SEED], 0, 19, 50, [HARDEN], LEFTOVERS, [0, 0, 0]),
    # control: the seeded player's Rattata holds nothing (the drain after no item chain)
    "seednone": (19, 50, [HARDEN], 0, 19, 50, [LEECH_SEED], 0, [0, 0, 0]),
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
        json.dump(lab, open(LAB / f"t2k15-{name}-{scene}.json", "w"))
    print("t2k15-" + name)
