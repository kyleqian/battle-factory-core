#!/usr/bin/env python3
"""cnf7: player-side confusion-head labs. The foe (Rattata L40, Confuse Ray x4) confuses the player on turn 1 (the player's slot 0 is Growl), the player's slot 1 is a two-turn move used on turns 2 (charge) and 3 (locked second turn).
usage: mklab.py NAME MOVE_ID ROM_SEED [on|off] [first]
  first: the player is slower (foe L60 vs player L50) so the confused mover acts second in the turn (after the foe's MoveEnd)."""
import json, sys, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
src = json.loads((base / "chg2-razorwind-player-on.json").read_text())
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def make(name, move, seed, profile, slower):
    lab = json.loads(json.dumps(src))
    lab["seed"] = seed
    lab["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    par = lab["overrides"]["parties"]
    for mon in par["player"]:
        mon["moves"] = [45, move, 45, 45]
    for mon in par["opponent"]:
        mon["moves"] = [109, 109, 109, 109]
        mon["level"] = 60 if slower else 40
    if slower:
        pass
    t = [seg(2, "A"), seg(18), seg(2, "A"), seg(1000),
         seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(8), seg(2, "A"), seg(1000),
         seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(8), seg(2, "A"), seg(900)]
    lab["trace"] = {"segments": t}
    (base / f"{name}.json").write_text(json.dumps(lab))
    print("wrote", name)
if __name__ == "__main__":
    a = sys.argv
    make(a[1], int(a[2]), int(a[3]), a[4] if len(a) > 4 else "on", len(a) > 5 and a[5] == "first")
