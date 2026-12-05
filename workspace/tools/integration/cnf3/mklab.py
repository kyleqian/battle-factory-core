#!/usr/bin/env python3
"""cnf3: labs for the woke-up head after a Nightmare / confusion first mover (hbt1-asleep-foe-on shape: the player's lead is faster, the foe Rested on
turn 1 and wakes on turn 4). Player moves [Tackle, A, B, Tackle]; turn 1 slot 0, turn 2 slot 1 (A), turn 3 slot 0, turn 4 slot 2 (B)."""
import json, sys
base = json.load(open("tools/battle-lab/hbt1-asleep-foe-on.json"))
def make(a, b, scene, t3=0):
    d = json.loads(json.dumps(base))
    d["profile"] = "battle-scene-on" if scene == "on" else "battle-scene-off"
    for mon in d["overrides"]["parties"]["player"]:
        mon["moves"] = [33, a, b, 33]
    def press(slot):
        reset = [{"frames": 2, "buttons": ["UP"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["LEFT"]}, {"frames": 10, "buttons": []}]
        go = [{"frames": 2, "buttons": ["RIGHT" if slot == 1 else "DOWN"]}, {"frames": 10, "buttons": []}] if slot else []
        return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + reset + go + [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    d["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}] + press(1) + press(t3) + press(2)
    return d
LABS = {"cnf3-nm-confray": (109, 171), "cnf3-nm-plain": (33, 171)}
for scene in ("on", "off"):
    for name, (a, b) in LABS.items():
        if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
        out = f"tools/battle-lab/{name}-{scene}.json"
        json.dump(make(a, b, scene), open(out, "w"))
        print(out)
