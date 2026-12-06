#!/usr/bin/env python3
"""slp2 labs (tools/battle-lab/slp2-*-{on,off}.json): the asleep head (T2I / T2J / T2L lead 6) and the Nightmare tick (lead 8) per predecessor shape.
nmtick: hbt1-asleep-foe shape (player faster, foe Rested on turn 1 and is asleep on turns 2 / 3): player Tackle, Nightmare, Tackle -> end-turn Nightmare ticks after an asleep head + MoveEnd.
wxhead: player Tackle, Hail, Sandstorm: the foe's asleep head after the player's weather move (MoveWeatherChange -> MoveEnd -> head).
digheal: foe Snorlax faster, Seismic Toss x4; player Snorlax Leftovers [Spore, Dig]: turn 1 Spore, turn 2 Dig, turn 3 locked Dig strike; the sleeping foe's head after an end-turn Leftovers heal (turn 3: no menu).
usage: mklabs.py [name ...]"""
import json, sys
base = json.load(open("tools/battle-lab/hbt1-asleep-foe-on.json"))
RESET = [{"frames": 2, "buttons": ["UP"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["LEFT"]}, {"frames": 10, "buttons": []}]
def press(slot, wait=1100):
    go = [{"frames": 2, "buttons": ["RIGHT" if slot == 1 else "DOWN"]}, {"frames": 10, "buttons": []}] if slot else []
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + RESET + go + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
FIRST = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
def hbt(moves, slots):
    def make(scene):
        d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"
        for mon in d["overrides"]["parties"]["player"]: mon["moves"] = moves
        d["trace"]["segments"] = FIRST + sum((press(s) for s in slots), [])
        return d
    return make
def dig(scene):
    d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"
    for mon in d["overrides"]["parties"]["player"]:
        mon.update(moves=[147, 91, 147, 147], item=200); mon["evs"] = {**mon["evs"], "speed": 0}
    for mon in d["overrides"]["parties"]["opponent"]:
        mon.update(moves=[69, 69, 69, 69]); mon["evs"] = {**mon["evs"], "speed": 252}
    d["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1600, "buttons": []}] + press(1, 1700) + [{"frames": 1400, "buttons": []}]
    return d
LABS = {"nmtick": hbt([33, 171, 33, 33], [1, 0]), "wxhead": hbt([33, 258, 201, 33], [1, 2]), "digheal": dig}
for name, make in LABS.items():
    if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
    for scene in ("on", "off"):
        out = f"tools/battle-lab/slp2-{name}-{scene}.json"
        json.dump(make(scene), open(out, "w")); print(out)
