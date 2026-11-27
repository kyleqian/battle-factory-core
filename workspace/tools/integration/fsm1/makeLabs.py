#!/usr/bin/env python3
"""fsm1: faint-after-end-turn-tick labs tools/battle-lab/fsm1-<name>-{on,off}.json (from ark1-eqleft-on.json).
foe*: player L50 Venusaur (Leech Seed / Toxic / Will-O-Wisp) vs a Shedinja foe (1 hp) that faints to the end-turn tick; plyr*: player Shedinja vs a faster foe Venusaur using the status move, player faints to the tick
(then A / A on the party menu); ctl*: a move KO (Seismic Toss on a L12 Rattata, as aud241b-*-faint). usage: makeLabs.py [seeds.json]  ({"<lab>": seed}, default 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "ark1-eqleft-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, item=0, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


SHED, VENU, RAT = 303, 3, 19
LS, TOX, WOW, TACKLE, TOSS = 73, 92, 261, 106, 69  # TACKLE = Harden (106): the filler move of the Shedinja side (Tackle has no ON body adapter; Splash differs)
# name: (player species, moves, level, foe species, foe moves, level, extra A presses after the first turn)
S = {
    "foels": (VENU, [LS], 50, SHED, [TACKLE], 50, 0),
    "foetox": (VENU, [TOX], 50, SHED, [TACKLE], 50, 0),
    "foewow": (VENU, [WOW], 50, SHED, [TACKLE], 50, 0),
    "plyrls": (SHED, [TACKLE], 50, VENU, [LS], 50, 2),
    "plyrtox": (SHED, [TACKLE], 50, VENU, [TOX], 50, 2),
    "plyrwow": (SHED, [TACKLE], 50, VENU, [WOW], 50, 2),
}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for name, (ps, pm, pl, fs, fm, fl, party) in S.items():
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pm, 0, pl)] * 3, "opponent": [mon(fs, fm, 0, fl)] * 3}
        seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        for _ in range(16):  # A press every 90 frames: dismisses the faint message / party menu, the foe's replacement
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 88, "buttons": []}]
        seg += [{"frames": 300, "buttons": []}]
        lab["trace"]["segments"] = seg
        lab["seed"] = seeds.get(f"fsm1-{name}-{scene}", 1)
        json.dump(lab, open(LAB / f"fsm1-{name}-{scene}.json", "w"))
    print("fsm1-" + name)
