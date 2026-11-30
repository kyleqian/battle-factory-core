#!/usr/bin/env python3
"""mix1 (a): the rsx1 Explosion / Self-Destruct labs with the A-tap grid replaced after frame 564 by a 7-frame period (A 2 / idle 5),
so the first accepted party-menu press resolves the switch prompt's start to 7 frames. Scene OFF twins (profile battle-scene-off)."""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parents[2] / "battle-lab"
CUT = 564
TOTAL = 1300
for kind in ("ex", "sd"):
    for side in ("player", "foe"):
        d = json.load(open(LAB / f"rsx1-{kind}-{side}-on.json"))
        segs, t, out = d["trace"]["segments"], 0, []
        for s in segs:
            if t + s["frames"] <= CUT:
                out.append(s); t += s["frames"]
            else:
                keep = CUT - t
                if keep > 0: out.append({**s, "frames": keep}); t += keep
                break
        out.append({"frames": 5, "buttons": []}); t += 5
        while t < TOTAL:
            out.append({"frames": 2, "buttons": ["A"]}); out.append({"frames": 5, "buttons": []}); t += 7
        d["trace"]["segments"] = out
        d["profile"] = "battle-scene-off"
        json.dump(d, open(LAB / f"mix1-{kind}-{side}-t7-off.json", "w"))
        print(f"mix1-{kind}-{side}-t7-off", t)
