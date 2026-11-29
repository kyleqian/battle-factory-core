#!/usr/bin/env python3
"""lhp1 task (b): variants of hpb1-n4-{p,f}-{on,off} (p: the player's Rattata L4 is hit first by a Dunsparce Tackle (mv33, no live body adapter) and left at 2 of 17 HP: the low-HP beep SE 90, then its Seismic Toss;
f: the player's Dunsparce Tackle kills the foe's Rattata L4: faint SE 16 -> print).
  bp<N>        p lab with the player's Rattata at level N (5 / 6 / 7: no beep), the foe's move unchanged (Tackle)
  bp<N>mv<ID>  the same with the foe's move ID (10 Scratch, 1 Pound: no live adapter either; 44 Bite: live adapter)
  bite-n4p / bite-n4f   the hpb1 n4 labs with Bite (44) as the Tackle user's move
writes tools/battle-lab/lhp1-<name>-{on,off}.json.   usage: makeBeepLabs.py   (existing files are replaced)"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"


def write(name, scene, lab):
    (LAB / f"lhp1-{name}-{scene}.json").write_text(json.dumps(lab) + "\n")
    print(f"lhp1-{name}-{scene}")


def with_moves(lab, side, moves):
    lab["overrides"]["parties"][side] = [dict(m, moves=moves) for m in lab["overrides"]["parties"][side]]


for scene in ("on", "off"):
    for n, foe_move in ((5, None), (6, None), (7, None), (6, 10), (6, 1), (6, 44)):
        lab = json.load(open(LAB / f"hpb1-n4-p-{scene}.json"))
        lab["overrides"]["parties"]["player"] = [dict(m, level=n) for m in lab["overrides"]["parties"]["player"]]
        with_moves(lab, "player", [69] * 4)
        if foe_move is not None:
            with_moves(lab, "opponent", [foe_move] * 4)
        write(f"bp{n}" + (f"mv{foe_move}" if foe_move else ""), scene, lab)
    for side, kind in (("opponent", "p"), ("player", "f")):
        lab = json.load(open(LAB / f"hpb1-n4-{kind}-{scene}.json"))
        with_moves(lab, side, [44] * 4)
        write(f"bite-n4{kind}", scene, lab)
