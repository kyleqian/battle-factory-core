#!/usr/bin/env python3
"""rls1: foe-moveset variants of sth1-chg-psychic (player Solar Beam faster; foe answers; the release turn's foe move choice runs the AI)."""
import json, pathlib
base = pathlib.Path(__file__).resolve().parents[2] / "battle-lab"
def seg(turns):
    s = []
    for _ in range(turns):
        s += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    return {"segments": s}
def make(name, scene, player_moves, foe_moves, seed=3, turns=2, player_speed=252, foe_speed=0):
    lab = json.loads((base / f"dig1-player-harden-{scene}.json").read_text())
    lab["seed"] = seed
    for mon in lab["overrides"]["parties"]["player"]:
        mon["moves"] = list(player_moves); mon["item"] = 0; mon["evs"]["speed"] = player_speed
    for mon in lab["overrides"]["parties"]["opponent"]:
        mon["moves"] = list(foe_moves); mon["item"] = 0; mon["evs"]["speed"] = foe_speed
    lab["trace"] = seg(turns)
    (base / f"{name}-{scene}.json").write_text(json.dumps(lab))
    print("wrote", f"{name}-{scene}")
if __name__ == "__main__":
    for scene in ("on", "off"):
        make("rls1-chg-p1g3", scene, [76] * 4, [94, 45, 45, 45])
        make("rls1-chg-p2g2", scene, [76] * 4, [94, 94, 45, 45])
        make("rls1-chg-p3g1", scene, [76] * 4, [94, 94, 94, 45])
        make("rls1-semi-fly", scene, [19] * 4, [94] * 4)
        make("rls1-semi-dig", scene, [91] * 4, [94] * 4)
