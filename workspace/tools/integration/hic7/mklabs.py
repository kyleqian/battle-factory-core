#!/usr/bin/env python3
"""hic7 labs (tools/battle-lab/hic7-*-{on,off}.json), from bcm1-bounce-leftovers-plr-on.json.
fpbounce: player Rattata + Leftovers [Belly Drum, Bounce] vs foe Focus Punch x4. Turn 1 Belly Drum (the foe's Focus Punch hits and chips the player), turn 2 Bounce charge (the foe's
Focus Punch set-up, then it misses), the end-turn Leftovers heal (no HELD_ITEM_EFFECT animation while airborne), turn 3 = Bounce's second turn (the foe's next Focus Punch set-up).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "bcm1-bounce-leftovers-plr-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, speed=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": {**EV, "speed": speed}, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


LEFTOVERS, BELLY_DRUM, BOUNCE, FOCUS_PUNCH = 200, 187, 340, 264
S = {
    "fpbounce": dict(player=[mon(143, 50, [BELLY_DRUM, BOUNCE], LEFTOVERS)] * 3, opp=[mon(19, 50, [FOCUS_PUNCH])] * 3),
}
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1700, "buttons": []},
                                    {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 2600, "buttons": []}]
        json.dump(lab, open(LAB / f"hic7-{name}-{scene}.json", "w"))
    print("hic7-" + name)
