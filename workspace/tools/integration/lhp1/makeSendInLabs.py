#!/usr/bin/env python3
"""lhp1 task (c): hpb1-k<d><N>-p labs (Double Kick one-hit kill of a Mudkip / Dunsparce, T2T s8651 d4's shape) with a SECOND foe mon and the replay driver's A-mash after the kill's pick,
so the faint SE 16 -> send-in SE 114 span is reached: tools/battle-lab/lhp1-sd-<kn4|kd4>-{on,off}.json.   usage: makeSendInLabs.py KIND..."""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
for kind in sys.argv[1:]:
    for scene in ("on", "off"):
        lab = json.load(open(LAB / f"hpb1-{kind}-p-{scene}.json"))
        foes = lab["overrides"]["parties"]["opponent"]
        second = dict(foes[0], species=19, level=10, evs={**foes[0]["evs"], "hp": 0})
        lab["overrides"]["parties"]["opponent"] = [foes[0], second, second]
        segs = lab["trace"]["segments"][:-1]
        mash = []
        for _ in range(60):
            mash += [{"frames": 1, "buttons": ["A"]}, {"frames": 16, "buttons": []}]
        lab["trace"]["segments"] = segs + mash + [{"frames": 700, "buttons": []}]
        (LAB / f"lhp1-sd-{kind}-{scene}.json").write_text(json.dumps(lab) + "\n")
        print(f"lhp1-sd-{kind}-{scene}")
