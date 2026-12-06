#!/usr/bin/env python3
"""dig3: derive Dig-strike predecessor labs from dig1-player-harden-on/off.json (player Snorlax faster; slots 1 / 2 = FIRST / Dig)."""
import json, pathlib, sys
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
BUTTONS = lambda frames, buttons: {"frames": frames, "buttons": buttons}
def trace(first_turns):
    seg = []
    for first in first_turns:
        seg += [BUTTONS(2, ["A"]), BUTTONS(18, [])]
        if first is not None: seg += [BUTTONS(2, [first]), BUTTONS(8, [])]
        seg += [BUTTONS(2, ["A"]), BUTTONS(1100, [])]
    return {"segments": seg}
def make(name, scene, player_moves, foe_moves, foe_item, seed, turns, player_speed=252, foe_speed=0):
    lab = json.loads((base / f"dig1-player-harden-{scene}.json").read_text())
    lab["seed"] = seed
    for mon in lab["overrides"]["parties"]["player"]:
        mon["moves"] = list(player_moves)
        mon["evs"]["speed"] = player_speed
    for mon in lab["overrides"]["parties"]["opponent"]:
        mon["moves"] = list(foe_moves)
        mon["item"] = foe_item
        mon["evs"]["speed"] = foe_speed
    lab["trace"] = trace(turns)
    (base / f"{name}-{scene}.json").write_text(json.dumps(lab))
    print("wrote", f"{name}-{scene}")
if __name__ == "__main__":
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    suffix = "" if seed == 3 else f"-s{seed}"
    for scene in ("on", "off"):
        # leech: turn 1 Harden (the foe's Leech Seed lands), turn 2 Dig (charge, leech drain tail), turn 3 the strike first
        make(f"dig3-leech{suffix}", scene, [106, 91, 106, 91], [73, 73, 73, 73], 0, seed, [None, "RIGHT", None])
        # lefty: turn 1 Tackle (the foe's Leftovers heals), turn 2 Dig, turn 3 the strike first
        make(f"dig3-lefty{suffix}", scene, [33, 91, 33, 91], [106, 106, 106, 106], 200, seed, [None, "RIGHT", None])
# spikes (run by hand): dig1-foe-harden with the player's Harden replaced by Spikes (191), the foe's Dig strike after the player's Spikes MoveEnd
