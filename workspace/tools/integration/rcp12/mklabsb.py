#!/usr/bin/env python3
"""rcp12 (b): a fully-paralysed head as the first action after the turn's Focus Punch pre-pass (Scene ON/OFF).
usage: mklabsb.py NAME ROM_SEED [on|off] [TURNS] [plr]
plr: the roles swap: foe Pikachu L5 Thunder Wave x4 (paralyses the player in turn 1, Body Slam KOs it in turn 2), foe Snorlax L100 Focus Punch x4 (pre-pass every turn); player Snorlax L50 [Splash, Body Slam, Quick Attack] (turns 3.. Quick Attack acts first: a paralysed PLAYER head right after the pre-pass print).
Player Snorlax L50 [Thunder Wave, Focus Punch]; foe Raticate L100 [Splash x4] (faster even when paralysed: 230 / 4 > 50). Turn 1: Thunder Wave; turns 2..TURNS: Focus Punch (a pre-pass print, then the foe's action first: the paralysis head when the 25% roll lands)."""
import json, sys, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
src = json.loads((base / "aud250-focuspunch-player-on.json").read_text())
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def make(name, seed, profile, turns, plr=False):
    lab = json.loads(json.dumps(src))
    lab["seed"] = seed
    lab["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    par = lab["overrides"]["parties"]
    for mon in par["player"]:
        mon["species"] = 143; mon["level"] = 50; mon["moves"] = [86, 264, 264, 264]
    for mon in par["opponent"]:
        mon["species"] = 20; mon["level"] = 100; mon["moves"] = [150] * 4
    segs = [seg(2, "A"), seg(18), seg(2, "A"), seg(1000)]
    if plr:
        for mon in par["player"]:
            mon["moves"] = [150, 34, 98, 98]
        par["opponent"][0].update(species=25, level=5, moves=[86] * 4)
        for mon in par["opponent"][1:]:
            mon.update(species=143, level=100, moves=[264] * 4)
        picks = [["RIGHT"], ["DOWN", "LEFT"]] + [[]] * (turns - 3)
        for pick in picks:
            segs += [seg(2, "A"), seg(18)]
            for b in pick: segs += [seg(2, b), seg(8)]
            segs += [seg(2, "A"), seg(1000)]
    else:
      for _ in range(turns - 1):
        segs += [seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(8), seg(2, "A"), seg(1000)]
    lab["trace"] = {"segments": segs}
    (base / f"{name}.json").write_text(json.dumps(lab))
    print("wrote", name)
if __name__ == "__main__":
    a = sys.argv
    make(a[1], int(a[2]), a[3] if len(a) > 3 else "on", int(a[4]) if len(a) > 4 else 5, len(a) > 5 and a[5] == "plr")
