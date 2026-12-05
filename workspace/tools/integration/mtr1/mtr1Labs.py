#!/usr/bin/env python3
"""mtr1: Metronome pause labs. Template = mvs1Labs (hpf4m-firespin-on: Lv50 Rattata vs Lv50 Rattata, overrides.parties). The player's three Rattata have METRONOME x4,
the foe's lead is a Lv25 Rattata with Seismic Toss x4 (always slower, so the Metronome turn is the first body). One turn: A, A, 1100 frames. The lab seed picks the called move.
usage: mtr1Labs.py SCENE SEED [SEED...]   -> tools/battle-lab/mtr1-s<seed>-<scene>.json"""
import json, os, sys
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
tpl = json.load(open(os.path.join(root, "battle-lab/hpf4m-firespin-on.json")))
METRONOME, SEISMIC_TOSS = 118, 69
TURN = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
def build(scene, seed):
    sid = f"mtr1-s{seed}-{scene}"
    lab = json.loads(json.dumps(tpl))
    lab["profile"] = "battle-scene-on" if scene == "on" else "battle-scene-off"
    lab["seed"] = seed
    for mon in lab["overrides"]["parties"]["player"]: mon["moves"] = [METRONOME] * 4
    lab["overrides"]["parties"]["opponent"][0]["moves"] = [SEISMIC_TOSS] * 4
    lab["overrides"]["parties"]["opponent"][0]["level"] = 25
    lab["trace"]["segments"] = TURN
    json.dump(lab, open(os.path.join(root, f"battle-lab/{sid}.json"), "w"))
    return sid
if __name__ == "__main__":
    for s in sys.argv[2:]: print(build(sys.argv[1], int(s)))
