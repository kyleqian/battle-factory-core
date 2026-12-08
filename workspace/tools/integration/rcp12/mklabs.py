#!/usr/bin/env python3
"""rcp12 (a): the PLAYER's Dig / Fly first charging turn as the head of turn 2 (turn 1 = a plain move of the player, the foe Splashes).
usage: mklabs.py NAME MOVE_ID TURN1_MOVE ROM_SEED [on|off] [slow] [FOE_MOVE]  (FOE_MOVE default 150 Splash; a locked move (Petal Dance 80, Thrash 37) makes the foe retain its locked action into the player's turn-2 decision)
  slow: the foe is faster (L60 vs L50), so the foe's Splash is first and the charge is the SECOND action."""
import json, sys, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
src = json.loads((base / "bdt1-dig-player-on.json").read_text())
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def make(name, move, t1, seed, profile, slow, foe=150):
    lab = json.loads(json.dumps(src))
    lab["seed"] = seed
    lab["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    par = lab["overrides"]["parties"]
    for mon in par["player"]:
        mon["moves"] = [t1, move, t1, t1]
    for mon in par["opponent"]:
        mon["moves"] = [foe] * 4
        mon["level"] = 60 if slow else 40
    lab["trace"] = {"segments": [
        seg(2, "A"), seg(18), seg(2, "A"), seg(1000),
        seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(8), seg(2, "A"), seg(1000),
        seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(8), seg(2, "A"), seg(900)]}
    (base / f"{name}.json").write_text(json.dumps(lab))
    print("wrote", name)
if __name__ == "__main__":
    a = sys.argv
    make(a[1], int(a[2]), int(a[3]), int(a[4]), a[5] if len(a) > 5 else "on", len(a) > 6 and a[6] == "slow", int(a[7]) if len(a) > 7 else 150)
