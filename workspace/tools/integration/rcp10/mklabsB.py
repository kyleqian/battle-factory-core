#!/usr/bin/env python3
"""rcp10b labs (tools/battle-lab/rcp10-digheal-foe-{on,off}.json): slp2-digheal with the Leftovers on the FOE's side.
digheal-foe: the player (faster) Seismic Tosses a Leftovers Snorlax that uses Dig: turn 1 foe Dig charge + end-turn heal after the charge print, turn 2 the foe's locked strike.
usage: python3 tools/integration/rcp10/mklabsB.py (from the workspace root)"""
import json
base = json.load(open("tools/battle-lab/hbt1-asleep-foe-on.json"))
RESET = [{"frames": 2, "buttons": ["UP"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["LEFT"]}, {"frames": 10, "buttons": []}]
def press(wait):
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + RESET + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
def digfoe(scene):
    d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"
    for mon in d["overrides"]["parties"]["player"]:
        mon.update(moves=[69, 69, 69, 69]); mon["evs"] = {**mon["evs"], "speed": 252}
    for mon in d["overrides"]["parties"]["opponent"]:
        mon.update(moves=[91, 91, 91, 91], item=200); mon["evs"] = {**mon["evs"], "speed": 0}
    d["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1700, "buttons": []}] + press(1700) + [{"frames": 1000, "buttons": []}]
    return d
for scene in ("on", "off"):
    out = f"tools/battle-lab/rcp10-digheal-foe-{scene}.json"
    json.dump(digfoe(scene), open(out, "w")); print(out)
