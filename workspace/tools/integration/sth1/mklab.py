#!/usr/bin/env python3
"""sth1: derive the foe's two-turn release labs (item-heal tail before the release) from dig1-player-harden-{on,off}.json (player Snorlax faster)."""
import json, pathlib, sys
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
def seg(turns):
    s = []
    for _ in range(turns):
        s += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    return {"segments": s}
def make(name, scene, player_moves, player_item, foe_moves, foe_item, seed, turns, player_speed=252, foe_speed=0):
    lab = json.loads((base / f"dig1-player-harden-{scene}.json").read_text())
    lab["seed"] = seed
    for mon in lab["overrides"]["parties"]["player"]:
        mon["moves"] = list(player_moves)
        mon["item"] = player_item
        mon["evs"]["speed"] = player_speed
    for mon in lab["overrides"]["parties"]["opponent"]:
        mon["moves"] = list(foe_moves)
        mon["item"] = foe_item
        mon["evs"]["speed"] = foe_speed
    lab["trace"] = seg(turns)
    (base / f"{name}-{scene}.json").write_text(json.dumps(lab))
    print("wrote", f"{name}-{scene}")
if __name__ == "__main__":
    for scene in ("on", "off"):
        # shellbell: the player's Tackle + Shell Bell heal (ItemHealHP_Ret, then MoveEnd), then the foe's Solar Beam / Fly release
        make("sth1-sbeam-shellbell", scene, [38, 38, 38, 38], 219, [76, 76, 76, 76], 0, 3, 2)
        make("sth1-fly-shellbell", scene, [38, 38, 38, 38], 219, [19, 19, 19, 19], 0, 3, 2)
