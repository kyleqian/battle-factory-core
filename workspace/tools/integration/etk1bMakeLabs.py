#!/usr/bin/env python3
"""etk1b: end-turn tick labs (tools/battle-lab/etk1b-*-{on,off}.json): a poison / burn / Wrap tick that follows an item heal, a Wrap tick, a faint or a multi-hit end.
From wtl1-rain-player-on.json like etp1MakeLabs.py. Per scenario: player (species, level, moves, item), foe (same), slot per turn (0 / 1 / 2 = the move cursor).
usage: etk1bMakeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn, tail presses)
S = {
    # the foe's Leftovers heals (it was hit on turn 1), then its Toxic tick (turns 2, 3)
    "lefttox": (19, 50, [69, 92], 0, 113, 50, [69], 200, [0, 1, 1], 0),
    # a Sitrus berry (MoveEnd ItemHealHP_Ret) after the second Dragon Rage, then the foe's Toxic tick
    "sitrustox": (19, 50, [82, 92], 0, 19, 50, [69], 142, [1, 0, 0], 0),
    # the foe's Wrap ticks on the (faster) player, then the poisoned foe ticks
    "wraptox": (19, 50, [92], 0, 113, 50, [35], 0, [0, 0, 0], 0),
    # the player's Wrap ticks on the foe, then a multi-hit hit (Double Kick) ends: the Wrap tick follows MultiHitEnd
    "wrapmulti": (19, 50, [35, 24], 0, 113, 50, [69], 0, [0, 1, 1], 0),
    # the (faster) player Shedinja is poisoned by the foe's Toxic and dies on the first tick; then the poisoned foe ticks
    "faintpsn": (292, 50, [92], 0, 19, 12, [92], 0, [0, 0], 6),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots, tail = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            if slot and seg:
                seg[-1]["frames"] += 600
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        if tail:
            seg[-1]["frames"] = 650 if scene == "on" else 900
            for _ in range(tail):
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 120, "buttons": []}]
            seg += [{"frames": 1200, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"etk1b-{name}-{scene}.json", "w"))
    print("etk1b-" + name)
