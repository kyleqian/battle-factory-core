#!/usr/bin/env python3
"""rcp6 labs (tools/battle-lab/rcp6-*-{on,off}.json), from wtl1-rain-player-on.json like ark1MakeLabs.py.
eqatk: the player's own Leftovers after the player's OWN Earthquake (hit-all loop), the faster foe's Seismic Toss chips first.
hitatk: control, the same with a single-target move.
intimplr: the player's Leftovers heal behind the foe replacement's Intimidate print (foe lvl 3 Quick Attack chips, player's Seismic Toss KOs it, Mightyena comes in).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, speed=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": {**EV, "speed": speed}, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


S = {
    "eqatk": dict(player=[mon(19, 50, [89], 200)] * 3, opp=[mon(19, 50, [69], 0, 252)] * 3, slots=[0], tail=0),
    "eqnoeff": dict(player=[mon(19, 50, [89], 200)] * 3, opp=[mon(18, 50, [69], 0, 252)] * 3, slots=[0], tail=0),
    "eqrecharge": dict(player=[mon(143, 50, [89], 200)] * 3, opp=[mon(18, 50, [63], 0, 252)] * 3, slots=[0, 0], tail=0),
    "eqtwo": dict(player=[mon(143, 50, [89], 200)] * 3, opp=[mon(18, 50, [69], 0, 252)] * 3, slots=[0, 0], tail=0),
    "hitatk": dict(player=[mon(19, 50, [39], 200)] * 3, opp=[mon(19, 50, [69], 0, 252)] * 3, slots=[0], tail=0),
    "intimplr": dict(player=[mon(19, 50, [69], 200)] * 3, opp=[mon(19, 3, [98]), mon(287, 50, [33]), mon(19, 50, [33])], slots=[0], tail=8),
}
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        seg = []
        for slot in s["slots"]:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        if s["tail"]:
            seg[-1]["frames"] = 650 if scene == "on" else 900
            for _ in range(s["tail"]):
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 120, "buttons": []}]
            seg += [{"frames": 1200, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"rcp6-{name}-{scene}.json", "w"))
    print("rcp6-" + name)
