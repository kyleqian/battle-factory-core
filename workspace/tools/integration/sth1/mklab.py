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
        # player Solar Beam release after the (faster) foe's action: Mirror Coat that fails, Growl, Psychic (StatDown tail)
        make("sth1-psb-mcfail", scene, [76, 76, 76, 76], 0, [243, 243, 243, 243], 0, 3, 2, player_speed=0, foe_speed=252)
        make("sth1-psb-growl", scene, [76, 76, 76, 76], 0, [45, 45, 45, 45], 0, 3, 2, player_speed=0, foe_speed=252)
        # same-turn: the faster player charges Solar Beam, the foe answers with Growl / Psychic
        make("sth1-chg-growl", scene, [76, 76, 76, 76], 0, [45, 45, 45, 45], 0, 3, 2)
        make("sth1-chg-psychic", scene, [76, 76, 76, 76], 0, [94, 94, 94, 94], 0, 3, 2)
        # the player's Dig strike after the (faster) foe's locked Thrash / Rollout missed the digger
        make("sth1-dig-thrash", scene, [91, 91, 91, 91], 0, [37, 37, 37, 37], 0, 3, 2, player_speed=0, foe_speed=252)
        make("sth1-dig-rollout", scene, [91, 91, 91, 91], 0, [205, 205, 205, 205], 0, 3, 2, player_speed=0, foe_speed=252)
        make("sth1-dig-tackle", scene, [91, 91, 91, 91], 0, [33, 33, 33, 33], 0, 3, 2, player_speed=0, foe_speed=252)
        make("sth1-psb-psychic", scene, [76, 76, 76, 76], 0, [94, 94, 94, 94], 0, 3, 2, player_speed=0, foe_speed=252)
