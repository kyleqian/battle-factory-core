#!/usr/bin/env python3
"""ofh1: write tools/battle-lab/ofh1-encore-<kind>-<scene>.json (Scene OFF hit / move-animation head, the Encore press).
enc276-encore-{on,off} (Rattata Splash, u = 2) with the player's move swapped for one whose used print is a later script row: the foe (level-40 Rattata, slower) Encores it on
turn 1, so every later turn is an Encore press (FIGHT confirms, no move menu) whose used print is the ROM `printstring` row at commit + 6 + u.
  kind: harden (106, EffectDefenseUp, no damage roll) | icywind (196, EffectSpeedDownHit, u = 6, the T2O s9106 hit shape; needs --match-damage)
usage: mklab.py KIND SCENE [TAPS=6]   (an A tap every 120 frames after turn 1: each lands on the next action menu)"""
import json, sys
kind, scene = sys.argv[1], sys.argv[2]
taps = int(sys.argv[3]) if len(sys.argv) > 3 else 6
MOVE = {"harden": 106, "icywind": 196}[kind]
lab = json.load(open(f"tools/battle-lab/enc276-encore-{scene}.json"))
for mon in lab["overrides"]["parties"]["player"]:
    mon["moves"] = [MOVE] * 4
segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 24, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 372, "buttons": []}]
for _ in range(taps):
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 118, "buttons": []}]
lab["trace"] = {"segments": segs}
lab["trace"].pop("captureFrames", None)
name = f"ofh1-encore-{kind}-{scene}"
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
