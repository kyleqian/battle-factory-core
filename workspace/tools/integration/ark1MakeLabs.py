#!/usr/bin/env python3
"""ark1: held-item heal labs (tools/battle-lab/ark1-*-{on,off}.json): the end-turn Leftovers heal after the FOE's faint-replacement send-in.
From wtl1-rain-player-on.json like etk1bMakeLabs.py. Per scenario: player (species, level, moves, item), foe (same), slot per turn (0 / 1 / 2 = the move cursor).
usage: ark1MakeLabs.py [name ...]"""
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
    # the (slower, level 3) foe's Quick Attack chips the player first, the player's Seismic Toss KOs it, the replacement is sent in, then the player's Leftovers heals
    "foesendleft": (19, 50, [69], 200, 19, 3, [98], 0, [0], 8),
    # Earthquake (hit-all: print EMPTYSTRING3 + waitmessage 1, moveendto) hits the foe, then its Leftovers heals
    "eqleft": (19, 50, [89], 0, 19, 50, [69], 200, [0, 0], 0),
    # the player's own Leftovers after the foe's Earthquake
    "eqleftp": (19, 50, [69], 200, 19, 50, [89], 0, [0, 0], 0),
    # Overheat (SAtkDown2 self-drop after the hit: PLAYSTATCHANGEANIMATION + stat SE 245), then the foe's Seismic Toss; ROM seed 2 (seeds 1 / 3 / 4 miss or roll damage the engine cannot match)
    "ohdrop2": (143, 100, [315], 0, 143, 100, [69], 0, [0, 0], 0, 2),
    # Speed Boost (Ninjask) after the player's own last hit (the foe's Quick Attack goes first)
    "sbhit2": (302, 50, [69], 0, 19, 50, [98], 0, [0, 0], 0),
    # a small hit (the slower foe's Seismic Toss for 8 hp, bar < 27 rows) then the player's end-turn Leftovers: the hit's hp bar had a 28-row floor before the heal
    "hitleft": (19, 50, [39], 200, 19, 8, [69], 0, [0, 0], 0),
    # same with Sitrus-free control: the foe has Leftovers too (the heal after the KO'd foe's replacement belongs to the player only)
    "foesendleft2": (19, 50, [69], 200, 19, 5, [98], 200, [0], 8),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots, tail, *rest = S[name]
    seed = rest[0] if rest else None
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        if seed is not None:
            lab["seed"] = seed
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
        json.dump(lab, open(LAB / f"ark1-{name}-{scene}.json", "w"))
    print("ark1-" + name)
